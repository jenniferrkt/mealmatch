import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const recipesPath = path.join(__dirname, 'seeds', 'recipes.json')

const normalizeNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? Math.round(num) : null
}

const formatRecipe = (recipe) => ({
  id: recipe.id != null ? String(recipe.id) : undefined,
  title: recipe.title,
  description: recipe.description || null,
  image: recipe.image || null,
  ingredients: recipe.ingredients ?? [],
  steps: recipe.steps ?? [],
  tags: recipe.tags ? JSON.stringify(recipe.tags) : null,
  calories: normalizeNumber(recipe.nutrition?.calories),
  protein: normalizeNumber(recipe.nutrition?.protein),
  carbs: normalizeNumber(recipe.nutrition?.carbs),
  fat: normalizeNumber(recipe.nutrition?.fat),
})

async function main() {
  if (!fs.existsSync(recipesPath)) {
    throw new Error(`Missing seed payload: ${recipesPath}`)
  }
  const raw = JSON.parse(fs.readFileSync(recipesPath, 'utf8'))
  const data = raw.map(formatRecipe)

  console.log(`Seeding ${data.length} recipes...`)
  await prisma.recipe.deleteMany()
  await prisma.recipe.createMany({
    data,
    skipDuplicates: true,
  })
  console.log('Seed completed.')
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
