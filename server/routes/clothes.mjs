import express from 'express'
import multer from 'multer'
import { pool } from '../db.mjs'

const upload = multer({ storage: multer.memoryStorage() })

export const clothesRouter = express.Router()

const VALID_TYPES = ['top', 'bottom', 'shoes']

const LIST_COLUMNS = `id, type, color, is_dirty, created_at, (image is not null) as has_photo`

clothesRouter.get('/', (req, res) => {
  pool.query(`select ${LIST_COLUMNS} from clothes order by created_at asc`, (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).send('error')
    } else {
      res.send(result.rows)
    }
  })
})

clothesRouter.post('/', (req, res) => {
  const { type, color } = req.body

  if (!VALID_TYPES.includes(type)) {
    res.status(400).send('type must be one of: top, bottom, shoes')
    return
  }

  const id = `g-${Math.random().toString(36).slice(2, 10)}`

  pool.query(
    `insert into clothes (id, type, color) values ($1, $2, $3) returning ${LIST_COLUMNS}`,
    [id, type, color ?? null],
    (err, result) => {
      if (err) {
        console.log(err)
        res.status(500).send('error')
      } else {
        res.send(result.rows[0])
      }
    }
  )
})

// PUT parcial: mandas solo lo que cambia (ej. { isDirty: true }), lo demás se conserva.
clothesRouter.put('/:id', (req, res) => {
  const { id } = req.params
  const { type, color, isDirty } = req.body

  pool.query('select * from clothes where id = $1', [id], (err, existing) => {
    if (err) {
      console.log(err)
      res.status(500).send('error')
      return
    }
    if (existing.rows.length === 0) {
      res.status(404).send('not found')
      return
    }

    const current = existing.rows[0]
    const nextType = type ?? current.type

    if (!VALID_TYPES.includes(nextType)) {
      res.status(400).send('type must be one of: top, bottom, shoes')
      return
    }

    pool.query(
      `update clothes
       set type = $1, color = $2, is_dirty = $3
       where id = $4
       returning ${LIST_COLUMNS}`,
      [nextType, color ?? current.color, isDirty ?? current.is_dirty, id],
      (err2, result) => {
        if (err2) {
          console.log(err2)
          res.status(500).send('error')
        } else {
          res.send(result.rows[0])
        }
      }
    )
  })
})

clothesRouter.delete('/:id', (req, res) => {
  const { id } = req.params

  pool.query(`delete from clothes where id = $1 returning ${LIST_COLUMNS}`, [id], (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).send('error')
    } else if (result.rows.length === 0) {
      res.status(404).send('not found')
    } else {
      res.send(result.rows[0])
    }
  })
})

// Subir foto
clothesRouter.put('/:id/photo', upload.single('photo'), (req, res) => {
  const { id } = req.params

  if (!req.file) {
    res.status(400).send('no photo uploaded')
    return
  }

  pool.query(
    'update clothes set image = $1, image_type = $2 where id = $3 returning id',
    [req.file.buffer, req.file.mimetype, id],
    (err, result) => {
      if (err) {
        console.log(err)
        res.status(500).send('error')
      } else if (result.rows.length === 0) {
        res.status(404).send('not found')
      } else {
        res.send('ok')
      }
    }
  )
})

// Ver foto
clothesRouter.get('/:id/photo', (req, res) => {
  const { id } = req.params

  pool.query('select image, image_type from clothes where id = $1', [id], (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).send('error')
    } else if (result.rows.length === 0 || !result.rows[0].image) {
      res.status(404).send('no photo')
    } else {
      res.type(result.rows[0].image_type)
      res.send(result.rows[0].image)
    }
  })
})
