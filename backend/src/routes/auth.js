import { Router } from 'express'
import { z } from 'zod'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const router = Router()

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  dob: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: '7d',
  })
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // set true behind HTTPS in prod
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

function getUserIdFromReq(req) {
  const raw = req.cookies?.token
  if (!raw) return null
  try {
    const decoded = jwt.verify(raw, process.env.JWT_SECRET || 'dev-secret')
    return Number(decoded.sub)
  } catch {
    return null
  }
}

router.post('/register', async (req, res) => {
  const parse = registerSchema.safeParse(req.body)
  if (!parse.success) {
    return res.status(422).json({ error: { code: 'INVALID', message: 'Invalid input' } })
  }
  const { name, email, password, dob } = parse.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return res.status(409).json({ error: { code: 'EMAIL_EXISTS', message: 'Email already in use' } })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      dob: dob ? new Date(dob) : null,
    },
    select: { id: true, email: true, name: true },
  })

  setAuthCookie(res, created.id)
  return res.status(201).json(created)
})

router.post('/login', async (req, res) => {
  const parse = loginSchema.safeParse(req.body)
  if (!parse.success) {
    return res.status(422).json({ error: { code: 'INVALID', message: 'Invalid input' } })
  }
  const { email, password } = parse.data
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } })
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } })

  setAuthCookie(res, user.id)
  return res.json({ id: user.id, email: user.email, name: user.name })
})

router.get('/me', async (req, res) => {
  const userId = getUserIdFromReq(req)
  if (!userId) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Not authenticated' } })
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true } })
  if (!user) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Not authenticated' } })
  return res.json(user)
})

router.post('/logout', async (_req, res) => {
  res.cookie('token', '', { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 0 })
  return res.status(204).end()
})

export default router

