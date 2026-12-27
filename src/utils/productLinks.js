function tokenizeSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|and|set|by|of|luminous|tides|tiered|layered)\b/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !/^\d+$/.test(token))
}

const MANUAL_ALIASES = {
  'luminous-jellyfish-saree': ['jellyfish radium saree', 'jellyfish saree'],
  'luminous-turtle-coord': ['sea turtle glow coord', 'sea turtle', 'turtle'],
  'luminous-jellyfish-coord': ['jellyfish glowcoord', 'jellyfish glow coord', 'jelly fish coord'],
  'luminous-kids-frock': ['jellyfish layered frock', 'jellyfish tiered frock', 'frock'],
  'luminous-kids-kurta': ['jellyfish boys kurta', 'boy s kurta', 'kurta'],
  'kala-bright-hush-scarf': ['bright hush silk scarf', 'bright hush'],
  'parnika-floral-saree': ['parnika floral saree', 'parnika'],
  'azure-wave-set': ['azure wave set', 'azure wave'],
  'mulberry-stream-dress': ['mulberry stream dress', 'mulberry stream'],
  'mosaic-silk-dress': ['mosaic silk dress', 'mosaic silk'],
  'curve-line-menswear': ['curve line menswear', 'curve line'],
  'teal-line-coord': ['teal line coord', 'teal line'],
  'aqua-cargo-coord': ['aqua cargo coord', 'aqua cargo'],
}

/**
 * Finds the best matching live product document from Firestore/catalog
 * even if the document was re-uploaded with a timestamped ID (e.g. `azure-wave-set-3701`).
 */
export function findProductByIdOrAlias(productId, catalog = []) {
  if (!productId || !Array.isArray(catalog) || catalog.length === 0) return null

  const normalizedId = String(productId).trim().toLowerCase()

  // 1. Exact ID match
  const exact = catalog.find((item) => item.id?.toLowerCase() === normalizedId)
  if (exact) return exact

  // 2. Prefix match (handles `azure-wave-set` -> `azure-wave-set-3701`)
  const prefix = catalog.find(
    (item) =>
      item.id?.toLowerCase().startsWith(`${normalizedId}-`) ||
      normalizedId.startsWith(`${item.id?.toLowerCase()}-`),
  )
  if (prefix) return prefix

  // 3. Explicit alias match against product title
  const aliases = MANUAL_ALIASES[normalizedId] || []
  for (const alias of aliases) {
    const match = catalog.find((item) => {
      const titleNorm = (item.title || '')
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
      return titleNorm.includes(alias)
    })
    if (match) return match
  }

  // 4. Token overlap fallback between requested slug and product title/id
  const targetTokens = tokenizeSlug(normalizedId)
  if (targetTokens.length === 0) return null

  let best = null
  let bestScore = 0
  catalog.forEach((item) => {
    const itemTokens = new Set([
      ...tokenizeSlug(item.title),
      ...tokenizeSlug(item.id),
    ])
    const score = targetTokens.reduce(
      (sum, token) => sum + (itemTokens.has(token) ? 1 : 0),
      0,
    )
    if (score > bestScore) {
      bestScore = score
      best = item
    }
  })

  return bestScore >= Math.min(2, targetTokens.length) ? best : null
}

/**
 * Resolves any `/products/<slug>` link to its live Firestore document ID.
 */
export function resolveProductHref(href, catalog = []) {
  if (!href || !href.startsWith('/products/')) return href || '/products'
  const rawSlug = href.replace('/products/', '').split('/')[0].split('?')[0]
  const match = findProductByIdOrAlias(rawSlug, catalog)
  return match ? `/products/${match.id}` : href
}
