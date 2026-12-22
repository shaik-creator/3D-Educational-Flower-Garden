// Database-driven 3D flower placement organized into 6 educational botanical zones along the valley path.
// Single source of truth: only species registered in flowersData.js (FLOWER_BY_ID) are placed.
import { SPECIES, SPECIES_KEYS } from './geometry'
import { FLOWER_BY_ID } from '../data/flowersData'
import { rng, fbm, noise2, heightAt, distToPath, PATH, DETAIL_BAND, NEAR } from '../world/terrain'
import * as THREE from 'three'

// poppies and cosmos are rendered via the high-res photo asset library (garden/PhotoFlowers.jsx)
const PHOTO_SPECIES = new Set(['poppy', 'cosmos'])

// Educational zone species affinities by Z coordinate along the valley
function zoneSpeciesForZ(z) {
  if (z > 20) return ['daisy', 'meadow', 'cornflower'] // Meadow Entrance
  if (z > 4) return ['cornflower', 'daisy', 'meadow'] // Poppy & Cosmos Slope (photo poppies/cosmos lead here)
  if (z > -16) return ['lavender', 'iris', 'cornflower'] // Fragrant & Medicinal Ridge
  if (z > -36) return ['rose', 'tulip', 'iris'] // Rose & Ornamental Terrace
  if (z > -60) return ['sunflower', 'marigold', 'daisy'] // Pollinator & Sun Glade
  return ['rose', 'lavender', 'sunflower', 'iris', 'tulip'] // Starlight Botanical Overlook
}

export function layoutFlowers(density = 1) {
  const R = rng(7)
  const out = Object.fromEntries(SPECIES_KEYS.map((k) => [k, []]))
  const heads = []
  const step = 0.42 / Math.sqrt(density)
  const offs = SPECIES_KEYS.map((_, i) => [i * 37.1, i * 91.7])
  const xs = PATH.getSpacedPoints(60).map((p) => p.x)
  const x0 = Math.min(...xs) - DETAIL_BAND - 1
  const x1 = Math.max(...xs) + DETAIL_BAND + 1

  for (let z = NEAR.z0; z < NEAR.z1; z += step) {
    const zonePreferred = zoneSpeciesForZ(z)
    for (let x = x0; x < x1; x += step) {
      const px = x + (R() - 0.5) * step * 1.25
      const pz = z + (R() - 0.5) * step * 1.25
      const dp = distToPath(px, pz)
      if (dp > DETAIL_BAND || dp < 0.45) continue

      const dens = (0.64 + 0.28 * THREE.MathUtils.smoothstep(fbm(px * 0.08 + 3, pz * 0.08), 0.3, 0.6)) * (dp < 0.8 ? 0.55 : dp < 1.5 ? 0.78 : 1)
      if (R() > dens) continue

      let best = null
      let bw = -1
      SPECIES_KEYS.forEach((k, i) => {
        if (PHOTO_SPECIES.has(k)) return
        if (!FLOWER_BY_ID[k]) return // enforce single source of truth from flowersData.js
        const n = noise2(px * 0.13 + offs[i][0], pz * 0.13 + offs[i][1])
        const zoneBoost = zonePreferred.includes(k) ? 2.4 : 0.35
        const w = SPECIES[k].weight * zoneBoost * Math.pow(n, 2.4) * (0.7 + R() * 0.6)
        if (w > bw) {
          bw = w
          best = k
        }
      })

      if (!best) continue
      if ((best === 'sunflower' || best === 'cosmos') && dp < 2.2) best = 'meadow'
      if (dp < 0.75 && best !== 'meadow' && best !== 'daisy') continue

      const sp = SPECIES[best]
      const s = sp.scale[0] + R() * (sp.scale[1] - sp.scale[0])
      const y = heightAt(px, pz)
      const tint = new THREE.Color(sp.tints[Math.floor(R() * sp.tints.length)]).multiplyScalar(0.9 + R() * 0.18)
      out[best].push({ x: px, y, z: pz, rot: R() * Math.PI * 2, s, tilt: (R() - 0.5) * 0.2, tint })
      heads.push({ x: px, y: y + headHeight(best) * s, z: pz, type: best, s })
    }
  }
  return { bySpecies: out, heads }
}

const HEAD_H = { poppy: 0.95, rose: 0.85, lavender: 1.0, daisy: 0.62, cosmos: 1.1, cornflower: 0.78, tulip: 0.8, marigold: 0.58, meadow: 0.4, sunflower: 1.45, iris: 0.95 }
export const headHeight = (k) => HEAD_H[k]
