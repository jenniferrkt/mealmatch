import { Router } from 'express'
import prisma from '../lib/prisma.js'

const router = Router()
const DEFAULT_LIMIT = 12
const MAX_LIMIT = 50

const parseTags = (raw) => {
  if (!raw) return []
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const toRecipeSummary = (recipe) => ({
  id: recipe.id,
  title: recipe.title,
  description: recipe.description,
  image: recipe.image,
  tags: parseTags(recipe.tags),
  calories: recipe.calories,
  protein: recipe.protein,
  carbs: recipe.carbs,
  fat: recipe.fat,
})

const toRecipeDetail = (recipe) => ({
  ...toRecipeSummary(recipe),
  ingredients: recipe.ingredients ?? [],
  steps: recipe.steps ?? [],
  createdAt: recipe.createdAt,
})

router.get('/', async (req, res, next) => {
  const { search, maxCalories, tag, page = '1', limit = String(DEFAULT_LIMIT), ids } = req.query

  const pageNumber = Math.max(parseInt(page, 10) || 1, 1)
  let take = Math.min(Math.max(parseInt(limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT)
  let skip = (pageNumber - 1) * take

  let idList = null
  if (ids) {
    idList = String(ids)
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
    if (idList.length) {
      idList = [...new Set(idList)]
      skip = 0
      take = idList.length
    } else {
      idList = null
    }
  }

  const where = {}
  if (idList) {
    where.id = { in: idList }
  }
  if (search) {
    const term = String(search)
    where.OR = [
      { title: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { tags: { contains: term, mode: 'insensitive' } },
    ]
  }
  if (tag) {
    where.tags = { contains: String(tag), mode: 'insensitive' }
  }
  if (maxCalories) {
    const kcal = parseInt(maxCalories, 10)
    if (Number.isFinite(kcal)) {
      where.calories = { lte: kcal }
    }
  }

  try {
    const [items, total] = await Promise.all([
      prisma.recipe.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.recipe.count({ where }),
    ])

    res.json({
      items: items.map(toRecipeSummary),
      total,
      page: pageNumber,
      limit: take,
    })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    })
    if (!recipe) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Recipe not found' } })
    }
    res.json(toRecipeDetail(recipe))
  } catch (err) {
    next(err)
  }
})

export default router
