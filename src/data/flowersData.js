import { GARDEN_SPECIES } from './species/gardenSpecies.js'
import { WORLD_BATCH_1 } from './species/worldBatch1.js'
import { WORLD_BATCH_2 } from './species/worldBatch2.js'

export const WORLD_FLOWERS = [...GARDEN_SPECIES, ...WORLD_BATCH_1, ...WORLD_BATCH_2]

export const FLOWER_BY_ID = Object.fromEntries(WORLD_FLOWERS.map((f) => [f.id, f]))

export function getFlowerData(id) {
  return FLOWER_BY_ID[id] || null
}

/**
 * Recommends related species sharing the same botanical family or pollinators/continent.
 */
export function getRelatedFlowers(flower, limit = 4) {
  if (!flower) return []
  return WORLD_FLOWERS
    .filter((f) => f.id !== flower.id)
    .map((f) => {
      let score = 0
      if (f.family === flower.family) score += 4
      if (f.continent === flower.continent) score += 2
      if (f.care?.sunlight === flower.care?.sunlight) score += 1
      const sharedPoll = (f.ecology?.pollinators || []).filter((p) => (flower.ecology?.pollinators || []).includes(p)).length
      score += sharedPoll
      return { flower: f, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.flower)
}

export function getWikiUrl(flower) {
  if (!flower?.wikiTitle) return 'https://en.wikipedia.org/wiki/Flower'
  return `https://en.wikipedia.org/wiki/${flower.wikiTitle}`
}

const wikiCache = new Map()

/**
 * Fetches the official Wikipedia REST summary (thumbnail, original photo, extract, URL)
 * with in-memory caching so students can view real photographs of each flower.
 */
export async function fetchWikiSummary(wikiTitle) {
  if (!wikiTitle) return null
  if (wikiCache.has(wikiTitle)) return wikiCache.get(wikiTitle)
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const entry = {
      image: data.originalimage?.source || data.thumbnail?.source || null,
      thumb: data.thumbnail?.source || data.originalimage?.source || null,
      extract: data.extract || null,
      url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${wikiTitle}`,
    }
    wikiCache.set(wikiTitle, entry)
    return entry
  } catch {
    return null
  }
}
