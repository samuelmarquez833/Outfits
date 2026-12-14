import express from 'express'

export const authRouter = express.Router()

authRouter.post('/login', (req, res) => {
  const { password } = req.body

  if (password !== process.env.SHARED_PASSWORD) {
    res.status(401).send('wrong password')
    return
  }

  res.cookie('session', process.env.SESSION_SECRET, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS obligatorio en Render
    maxAge: 1000 * 60 * 60 * 24 * 30, // 30 días
  })
  res.send('ok')
})


authRouter.post('/logout', (req, res) => {
  res.clearCookie('session')
  res.send('ok')
})

export function requireAuth(req, res, next) {
  if (req.cookies.session !== process.env.SESSION_SECRET) {
    res.status(401).send('unauthorized')
    return
  }
  next()
}
