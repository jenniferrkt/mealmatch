#!/usr/bin/env node
/**
 * Convert a CSV dataset of recipes into the JSON shape expected by Prisma seeds.
 *
 * Usage:
 *   node prisma/seeds/convert-recipes.js ./raw/recipes.csv [./recipes.json]
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Papa from 'papaparse'
import JSON5 from 'json5'

const specialCharMap = {
  '\u00a1': '°', // 425�F -> 425°F
  '\u00d0': '–', // ranges like 50�60 -> 50–60
  '\u00d1': '—', // em dash replacements
  '\u00d2': '“',
  '\u00d3': '”',
  '\u00d5': '’',
  '\u00da': '/', // fractions (1�4 -> 1/4)
  '\u017d': 'é', // saut� -> sauté
  '\u2021': 'á', // pl�tanos -> plátanos
  '\u008f': 'ó', // Padr�n -> Padrón
}

const swapSpecialChars = (text) =>
  Array.from(text, (char) => specialCharMap[char] ?? char).join('')

const manualReplacements = [
  { pattern: /Pla\?tanos/gi, replacement: 'Plátanos' },
  { pattern: /cre\?me/gi, replacement: 'crème' },
  { pattern: /frai\?che/gi, replacement: 'fraîche' },
  {
    pattern: /\(\?\?\?\? \/ Fermented-Soybean Stew\)/g,
    replacement: '(된장찌개 / Fermented-Soybean Stew)',
  },
  {
    pattern: /\(\?\?\? \/ Korean Sweet, Crunchy Fried Chicken\)/g,
    replacement: '(닭강정 / Korean Sweet, Crunchy Fried Chicken)',
  },
]

const applyManualReplacements = (text) =>
  manualReplacements.reduce((acc, { pattern, replacement }) => acc.replace(pattern, replacement), text)

const normalizeHalf = (text) =>
  text.replace(/\?/g, (match, offset, full) => {
    const prev = full[offset - 1]
    const next = full[offset + 1]
    const prevOk = !prev || /[\s\d([{\-–—/'+]/.test(prev)
    const nextOk = !next || /[\s\d)\]}a-zA-Z.,;:%\-–—/\"']/.test(next)
    return prevOk && nextOk ? '½' : '?'
  })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const args = process.argv.slice(2)
if (!args.length) {
  console.error('Usage: node prisma/seeds/convert-recipes.js <input.csv> [output.json]')
  process.exit(1)
}

const inputFile = path.resolve(process.cwd(), args[0])
const outputFile = path.resolve(
  process.cwd(),
  args[1] || path.join(__dirname, 'recipes.json'),
)

if (!fs.existsSync(inputFile)) {
  console.error(`Cannot find input file: ${inputFile}`)
  process.exit(1)
}

const raw = fs.readFileSync(inputFile, 'utf8')
const parsed = Papa.parse(raw, {
  header: true,
  skipEmptyLines: true,
})

if (parsed.errors.length) {
  console.warn('CSV parse warnings:')
  parsed.errors.forEach((err) => {
    console.warn(`  Line ${err.row + 1}: ${err.message}`)
  })
}

const cleanText = (value) => {
  const base = String(value ?? '')
    .replace(/\uFEFF/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/Â/g, '')
    .replace(/Ã‘/g, 'Ñ')
    .replace(/Ã“/g, 'Ó')
    .replace(/Ã’/g, 'Ò')
    .replace(/Ã‰/g, 'É')
    .replace(/Ã©/g, 'é')
    .replace(/Ã¨/g, 'è')
    .replace(/Ãº/g, 'ú')
    .replace(/Ã¢/g, 'â')
    .replace(/Ãª/g, 'ê')
    .replace(/Ã·/g, '/')
    .replace(/Ã/g, '-')
    .replace(/Ã/g, '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .trim()

  return applyManualReplacements(normalizeHalf(swapSpecialChars(base)))
}

const stripWrapper = (value) => {
  let result = value.trim()
  const pairs = [
    ['"', '"'],
    ["'", "'"],
    ['`', '`'],
  ]
  for (const [start, end] of pairs) {
    if (result.startsWith(start) && result.endsWith(end)) {
      result = result.slice(start.length, result.length - end.length)
    }
  }
  return result
}

const tryParseArray = (value) => {
  if (!value) return []
  const candidates = []
  const trimmed = cleanText(value)
  if (!trimmed) return []
  const withoutOuterQuotes = stripWrapper(trimmed)
  candidates.push(trimmed, withoutOuterQuotes)
  if (!withoutOuterQuotes.startsWith('[') && !withoutOuterQuotes.endsWith(']')) {
    candidates.push(`[${withoutOuterQuotes}]`)
  }
  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      const asJson = JSON.parse(candidate)
      if (Array.isArray(asJson)) return asJson.map((item) => cleanText(item))
    } catch {}
    try {
      const asJson5 = JSON5.parse(candidate)
      if (Array.isArray(asJson5)) return asJson5.map((item) => cleanText(item))
    } catch {}
    // Attempt again after escaping bare newlines inside quotes.
    const safe = candidate.replace(/(?<!\\)\n/g, '\\n')
    try {
      const asJsonSafe = JSON.parse(safe)
      if (Array.isArray(asJsonSafe)) return asJsonSafe.map((item) => cleanText(item))
    } catch {}
  }

  const stripped = withoutOuterQuotes
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .trim()

  if (!stripped) return []

  // If there are line breaks, assume multiline instructions.
  const hasLineBreak = stripped.includes('\n')
  if (hasLineBreak) {
    return stripped
      .split(/\n+/)
      .map((item) => cleanText(item))
      .filter(Boolean)
  }

  // Fallback: split on commas.
  return stripped
    .split(/,(?![^[]*\])/g)
    .map((item) => cleanText(item.replace(/^['"]|['"]$/g, '')))
    .filter(Boolean)
}

const parseTags = (value) => {
  if (!value) return []
  const cleaned = cleanText(value)
  if (!cleaned) return []
  if (cleaned.startsWith('[')) {
    return tryParseArray(cleaned)
  }
  return cleaned
    .split(',')
    .map((tag) => cleanText(tag).toLowerCase())
    .filter(Boolean)
}

const parseNumber = (value) => {
  if (value === null || value === undefined) return null
  const cleaned = cleanText(value).replace(/[^0-9.\-]/g, '')
  if (!cleaned) return null
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

const normalizeRecipe = (row, index) => {
  const warnings = []
  const pick = (key) => cleanText(row[key])
  const ingredients = tryParseArray(row.ingredients)
  if (!ingredients.length) {
    warnings.push('ingredients empty')
  }
  const steps = tryParseArray(row.steps)
  if (!steps.length && row.steps) {
    warnings.push('steps empty')
  }

  return {
    id: Number(row.id) || undefined,
    title: pick('title'),
    description: pick('description'),
    image: pick('image') || null,
    ingredients,
    steps: steps.length ? steps : [cleanText(row.steps)].filter(Boolean),
    tags: parseTags(row.tags),
    nutrition: {
      calories: parseNumber(row.calories),
      protein: parseNumber(row.protein),
      carbs: parseNumber(row.carbs),
      fat: parseNumber(row.fat),
    },
    __warnings: warnings.length ? warnings : undefined,
    __sourceLine: index + 2,
  }
}

const normalized = parsed.data
  .map((row, index) => normalizeRecipe(row, index))
  .map((recipe) => {
    const { __warnings, __sourceLine, ...rest } = recipe
    if (__warnings) {
      console.warn(
        `Line ${__sourceLine}: ${rest.title || 'Untitled'} -> ${__warnings.join(', ')}`,
      )
    }
    return rest
  })

fs.mkdirSync(path.dirname(outputFile), { recursive: true })
fs.writeFileSync(outputFile, JSON.stringify(normalized, null, 2), 'utf8')

console.log(`Converted ${normalized.length} recipes -> ${outputFile}`)
