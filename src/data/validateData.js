// Dataset integrity validator to catch duplicate species, missing fields, and broken references.

export function validateFlowerDataset(flowers) {
  const errors = []
  const seenIds = new Set()
  const seenSci = new Set()

  const requiredTop = [
    'id', 'name', 'scientificName', 'latin', 'family', 'genus', 'species',
    'continent', 'region', 'plantType', 'classification', 'colors', 'colorNames',
    'botany', 'care', 'ecology', 'usesAndSafety', 'knowledge', 'references',
  ]

  for (const f of flowers) {
    if (seenIds.has(f.id)) errors.push(`Duplicate flower id: ${f.id}`)
    seenIds.add(f.id)

    const sciKey = (f.scientificName || '').toLowerCase().trim()
    if (sciKey && sciKey !== 'mixed wildflowers') {
      if (seenSci.has(sciKey)) errors.push(`Duplicate scientificName: ${f.scientificName} (${f.id})`)
      seenSci.add(sciKey)
    }

    for (const field of requiredTop) {
      if (f[field] === undefined || f[field] === null || f[field] === '') {
        errors.push(`Missing required field "${field}" in flower "${f.id}"`)
      }
    }

    if (!Array.isArray(f.knowledge?.facts) || f.knowledge.facts.length < 5) {
      errors.push(`Flower "${f.id}" should have at least 5 interesting facts`)
    }

    if (!Array.isArray(f.references) || f.references.length === 0) {
      errors.push(`Flower "${f.id}" has no references`)
    } else {
      for (const ref of f.references) {
        if (!ref.name || !ref.url || !ref.url.startsWith('https://')) {
          errors.push(`Invalid reference in "${f.id}": ${JSON.stringify(ref)}`)
        }
      }
    }
  }

  return { valid: errors.length === 0, count: flowers.length, errors }
}
