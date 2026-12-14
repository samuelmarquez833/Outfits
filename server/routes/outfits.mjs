import express from 'express'
import { pool } from '../db.mjs'

export const outfitsRouter = express.Router()

outfitsRouter.get('/', (req, res) => {
  pool.query('select * from outfits order by created_at asc', (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).send('error')
    } else {
      res.send(result.rows)
    }
  })
})

outfitsRouter.post('/', (req, res) => {
  const { clothesIds, name } = req.body

  if (!Array.isArray(clothesIds) || clothesIds.length < 2) {
    res.status(400).send('clothesIds must have at least 2 items')
    return
  }

  const id = `o-${Math.random().toString(36).slice(2, 10)}`

  pool.query(
    'insert into outfits (id, clothes_ids, name) values ($1, $2, $3) returning *',
    [id, clothesIds, name ?? ''],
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

outfitsRouter.delete('/:id', (req, res) => {
  const { id } = req.params

  pool.query('delete from outfits where id = $1 returning *', [id], (err, result) => {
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