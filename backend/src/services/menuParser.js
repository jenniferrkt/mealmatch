/**
 * Service to parse and clean menu text using regex and heuristics.
 */

/**
 * Parses raw text from OCR and returns a list of potential dish names.
 * @param {string} rawText - The raw text extracted from the image.
 * @returns {string[]} - A list of cleaned dish names.
 */
export function parseMenuText(rawText) {
  if (!rawText) return [];

  const lines = rawText.split('\n');
  const dishes = [];

  // Regex to identify prices (e.g., 12.50, 12€, $10, etc.)
  const priceRegex = /^\d+([.,]\d{1,2})?\s?[€$£]?\s*$/;
  const priceWithCurrencyRegex = /[€$£]/;

  // Common menu headers to ignore
  const headersToIgnore = [
    'menu', 'carte', 'entrees', 'entrées', 'plats', 'desserts', 'boissons',
    'starters', 'mains', 'main courses', 'drinks', 'beverages', 'vins', 'wines',
    'formules', 'prix', 'price', 'restaurant', 'bistro', 'brasserie', 'menu du jour'
  ];

  for (let line of lines) {
    let cleanLine = line.trim();

    // 1. Skip empty lines
    if (!cleanLine) continue;

    // 2. Skip lines that are just prices
    if (priceRegex.test(cleanLine)) continue;

    // 3. Skip lines that are too short (likely noise or abbreviations)
    if (cleanLine.length < 3) continue;

    // 4. Remove trailing prices from the line (e.g., "Burger 12€" -> "Burger")
    // This regex looks for a price at the end of the line
    cleanLine = cleanLine.replace(/\s+\d+([.,]\d{1,2})?\s?[€$£]?\s*$/, '').trim();
    cleanLine = cleanLine.replace(/\s+[€$£]\d+([.,]\d{1,2})?\s*$/, '').trim();


    // 5. Check against common headers (case insensitive)
    if (headersToIgnore.includes(cleanLine.toLowerCase())) continue;

    // 6. Heuristic: If the line contains mostly numbers or special chars, skip it
    const alphaChars = cleanLine.replace(/[^a-zA-Zà-üÀ-Ü]/g, '').length;
    if (alphaChars < cleanLine.length * 0.5) continue;

    dishes.push(cleanLine);
  }

  return dishes;
}
