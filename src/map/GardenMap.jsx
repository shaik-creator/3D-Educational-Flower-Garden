import { useEffect, useState } from 'react'
import { PATH_POINTS } from '../world/terrain'
import { live, useValley } from '../store'

export const GARDEN_ZONES = [
  { id: 'entrance', name: 'Meadow Entrance', x: 0, z: 34, speciesHint: 'Daisy · Poppy · Meadow', speciesIds: ['daisy', 'poppy', 'meadow'], desc: 'Starting clearing with English daisies, poppies & wild meadow blooms.' },
  { id: 'poppy_slope', name: 'Poppy & Cosmos Slope', x: -3.5, z: 16, speciesHint: 'Poppy · Cosmos · Cornflower', speciesIds: ['poppy', 'cosmos', 'cornflower'], desc: 'Vibrant coral poppies and swaying Mexican cosmos.' },
  { id: 'lavender_ridge', name: 'Fragrant & Medicinal Ridge', x: 2.5, z: -7, speciesHint: 'Lavender · Iris · Cornflower', speciesIds: ['lavender', 'iris', 'cornflower'], desc: 'Fragrant violet lavender spikes and bearded irises.' },
  { id: 'rose_terrace', name: 'Rose & Ornamental Terrace', x: 3.5, z: -20, speciesHint: 'Rose · Tulip · Iris', speciesIds: ['rose', 'tulip', 'iris'], desc: 'Layered garden roses, spring tulips, and bearded irises.' },
  { id: 'sunflower_glade', name: 'Pollinator & Sun Glade', x: -3.5, z: -42, speciesHint: 'Sunflower · Marigold · Daisy', speciesIds: ['sunflower', 'marigold', 'daisy'], desc: 'Towering golden sunflowers and bright marigolds.' },
  { id: 'valley_end', name: 'Starlight Overlook', x: 2, z: -80, speciesHint: 'Rose · Lavender · Sunflower', speciesIds: ['rose', 'lavender', 'sunflower', 'iris', 'tulip'], desc: 'Deep valley vista ideal for sunset and night fireflies.' },
]

// Map world (x: -45..45, z: -95..45) -> SVG (0..220, 0..320)
function toMap(x, z, w = 220, h = 320) {
  const nx = (x + 42) / 84
  const nz = (z + 92) / 136
  return [nx * w, (1 - nz) * h]
}

const PATH_D = PATH_POINTS.map((p, i) => {
  const [mx, my] = toMap(p.x, p.z)
  return `${i === 0 ? 'M' : 'L'}${mx.toFixed(1)},${my.toFixed(1)}`
}).join(' ')

export function Minimap() {
  const openPanel = useValley((s) => s.openPanel)
  const [pos, setPos] = useState([110, 20])

  useEffect(() => {
    const id = setInterval(() => {
      setPos(toMap(live.player.x, live.player.z))
    }, 140)
    return () => clearInterval(id)
  }, [])

  return (
    <button
      className="minimap-btn"
      onClick={() => openPanel('map')}
      title="Open Garden Map & Fast Travel (M)"
      aria-label="Open Garden Map"
    >
      <svg viewBox="0 0 220 320" aria-hidden="true">
        <path d={PATH_D} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="6" strokeLinecap="round" />
        {GARDEN_ZONES.map((z) => {
          const [zx, zy] = toMap(z.x, z.z)
          return <circle key={z.id} cx={zx} cy={zy} r="5" fill="rgba(255,217,138,0.85)" />
        })}
        <circle cx={pos[0]} cy={pos[1]} r="8" fill="#8be2a6" stroke="#102418" strokeWidth="2.5" />
      </svg>
      <span>Map (M)</span>
    </button>
  )
}

export function GardenMapModal() {
  const { activePanel, discovered, closePanels, openPanel, addToast } = useValley()
  const [pos, setPos] = useState([110, 20])

  useEffect(() => {
    if (activePanel !== 'map') return
    setPos(toMap(live.player.x, live.player.z))
  }, [activePanel])

  if (activePanel !== 'map') return null

  const teleportTo = (zone) => {
    live.teleport = { x: zone.x, z: zone.z }
    closePanels()
    addToast(`Fast Traveled: ${zone.name}`, zone.desc, 'info')
  }

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Interactive Garden Map">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Interactive Garden Map</h2>
            <p>Click any botanical zone to fast-travel · {discovered.length} / 11 species discovered</p>
          </div>
          <button className="pill" onClick={closePanels}>Close</button>
        </div>

        <div className="map-layout">
          <div className="map-canvas">
            <svg viewBox="0 0 220 320" role="img" aria-label="Valley path and garden zones">
              <path d={PATH_D} fill="none" stroke="rgba(139, 226, 166, 0.45)" strokeWidth="8" strokeLinecap="round" />
              {GARDEN_ZONES.map((z) => {
                const [zx, zy] = toMap(z.x, z.z)
                return (
                  <g key={z.id} className="map-marker" onClick={() => teleportTo(z)}>
                    <circle cx={zx} cy={zy} r="8" fill="#ffd98a" stroke="#102418" strokeWidth="2" />
                    <text x={zx + 12} y={zy + 4} fontSize="10" fill="#fff">{z.name}</text>
                  </g>
                )
              })}
              <circle cx={pos[0]} cy={pos[1]} r="9" fill="#4ade80" stroke="#fff" strokeWidth="2.5" />
            </svg>
          </div>

          <div className="map-zones">
            {GARDEN_ZONES.map((z) => (
              <div key={z.id} className="zone-card">
                <strong>{z.name}</strong>
                <span>{z.desc}</span>
                {z.speciesIds && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    {z.speciesIds.map((sid) => (
                      <button
                        key={sid}
                        className={`chip ${discovered.includes(sid) ? 'on' : ''}`}
                        onClick={() => openPanel('encyclopedia', { selectedFlowerId: sid })}
                        title="Open species in Encyclopedia"
                      >
                        {discovered.includes(sid) ? '✓ ' : ''}{sid}
                      </button>
                    ))}
                  </div>
                )}
                <button className="pill" style={{ marginTop: 8, alignSelf: 'flex-start' }} onClick={() => teleportTo(z)}>
                  Fast Travel →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
