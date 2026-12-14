import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { pool } from './db.mjs'
import { clothesRouter } from './routes/clothes.mjs'
import { outfitsRouter } from './routes/outfits.mjs'
import { authRouter, requireAuth } from './routes/auth.mjs'

// Equivalente a __dirname, que no existe por default en módulos .mjs.
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const isProd = process.env.NODE_ENV === 'production'

// En desarrollo, front (3000) y back (4000) son orígenes distintos:
// sin esto, el navegador bloquea el fetch() del front hacia acá.
// En producción los sirve el mismo Express, mismo origen, no hace falta.
if (!isProd) {
  app.use(cors({ origin: 'http://localhost:3000', credentials: true }))
}

app.use(express.json())
app.use(cookieParser())
// Toda la API vive bajo /api/..., para no chocar con páginas del front
// que se llaman igual (ej: la página /outfits vs el endpoint /outfits).
app.use('/api', authRouter)

app.use('/api/clothes', requireAuth, clothesRouter)
app.use('/api/outfits', requireAuth, outfitsRouter)

app.get('/api/health', (req, res) => {
  pool.query('select 1', (err, result) => {
    if (err) {
      res.status(500).send('error')
    } else {
      res.send(result.rows)
    }
  })
})

// Sirve el front ya compilado (carpeta out/, generada por `npm run build`).
// Solo existe en producción: en local sigues usando `npm run dev` aparte.
const outDir = path.join(__dirname, '..', 'out')

// Next exporta cada ruta como "closet.html" (no "closet/index.html"),
// así que primero mapeamos la URL bonita a ese archivo.
app.use((req, res, next) => {
  if (req.method !== 'GET') return next()
  const file = req.path === '/' ? 'index.html' : `${req.path}.html`
  const filePath = path.join(outDir, file)
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath)
  } else {
    next()
  }
})

// Lo que no es una ruta "bonita" (JS, CSS, imágenes) se sirve tal cual.
app.use(express.static(outDir))

// Nada coincidió: 404 real.
app.use((req, res) => {
  res.status(404).sendFile(path.join(outDir, '404.html'))
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}/api/health`)
})
