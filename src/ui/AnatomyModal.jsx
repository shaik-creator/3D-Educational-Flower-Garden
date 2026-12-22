import { useState } from 'react'
import { PLANT_ANATOMY_PARTS, POLLINATION_STEPS } from '../data/plantAnatomy'
import { useValley } from '../store'

export default function AnatomyModal() {
  const { activePanel, closePanels } = useValley()
  const [selectedId, setSelectedId] = useState('petals')
  const [pollStep, setPollStep] = useState(0) // 0 = off, 1..4 = demo steps

  if (activePanel !== 'anatomy') return null

  const active = PLANT_ANATOMY_PARTS.find((p) => p.id === selectedId) || PLANT_ANATOMY_PARTS[0]
  const isHi = (id) => selectedId === id
  const strokeFor = (id) => (isHi(id) ? '#ffffff' : 'rgba(255,255,255,0.35)')
  const swFor = (id) => (isHi(id) ? 3 : 1.3)

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Interactive Flower Anatomy">
      <div className="ency-modal anatomy-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Interactive Flower Anatomy</h2>
            <p>Click any part on the botanical cross-section or list to explore its structure &amp; role</p>
          </div>
          <div className="ency-tabs">
            <button
              className={`pill ${pollStep > 0 ? 'active' : ''}`}
              onClick={() => setPollStep((s) => (s === 0 ? 1 : (s % 4) + 1))}
            >
              {pollStep === 0 ? '▶ Pollination Demo' : `Step ${pollStep}/4: Next →`}
            </button>
            {pollStep > 0 && (
              <button className="pill" onClick={() => setPollStep(0)}>Reset Demo</button>
            )}
            <button className="pill" onClick={closePanels}>Close</button>
          </div>
        </div>

        <div className="anatomy-layout">
          {/* Interactive Botanical Cross-Section SVG */}
          <div className="anatomy-diagram">
            <svg viewBox="0 0 360 400" role="img" aria-label="Labeled flower cross-section diagram">
              {/* Soil line */}
              <rect x="0" y="340" width="360" height="60" fill="rgba(110, 74, 46, 0.32)" />
              <line x1="0" y1="340" x2="360" y2="340" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />

              {/* Roots */}
              <g className="anat-part" onClick={() => setSelectedId('roots')}>
                <path d="M180,340 C175,360 155,375 135,390 M180,340 C180,365 182,380 176,395 M180,340 C190,360 212,374 232,388 M165,362 L145,368 M198,365 L220,370"
                  fill="none" stroke={isHi('roots') ? '#ffd98a' : '#a98467'} strokeWidth={isHi('roots') ? 5 : 3.5} strokeLinecap="round" />
              </g>

              {/* Stem */}
              <g className="anat-part" onClick={() => setSelectedId('stem')}>
                <rect x="173" y="218" width="14" height="122" rx="6"
                  fill="#40916c" stroke={strokeFor('stem')} strokeWidth={swFor('stem')} />
              </g>

              {/* Leaves */}
              <g className="anat-part" onClick={() => setSelectedId('leaves')}>
                <path d="M174,285 C135,275 110,255 102,235 C128,242 155,256 174,274 Z"
                  fill="#2d6a4f" stroke={strokeFor('leaves')} strokeWidth={swFor('leaves')} />
                <path d="M186,268 C225,258 252,238 260,218 C234,225 206,240 186,257 Z"
                  fill="#2d6a4f" stroke={strokeFor('leaves')} strokeWidth={swFor('leaves')} />
              </g>

              {/* Petals */}
              <g className="anat-part" onClick={() => setSelectedId('petals')}>
                <path d="M170,206 C110,188 76,120 98,64 C132,74 156,122 172,196 Z"
                  fill="#ff7fa8" fillOpacity="0.88" stroke={strokeFor('petals')} strokeWidth={swFor('petals')} />
                <path d="M190,206 C250,188 284,120 262,64 C228,74 204,122 188,196 Z"
                  fill="#ff7fa8" fillOpacity="0.88" stroke={strokeFor('petals')} strokeWidth={swFor('petals')} />
                <path d="M158,200 C130,145 142,74 180,46 C218,74 230,145 202,200 Z"
                  fill="#ff9ebb" fillOpacity="0.55" stroke={strokeFor('petals')} strokeWidth={swFor('petals')} />
              </g>

              {/* Sepals */}
              <g className="anat-part" onClick={() => setSelectedId('sepals')}>
                <path d="M172,214 C142,218 118,206 108,192 C130,192 152,198 172,206 Z"
                  fill="#5fa85a" stroke={strokeFor('sepals')} strokeWidth={swFor('sepals')} />
                <path d="M188,214 C218,218 242,206 252,192 C230,192 208,198 188,206 Z"
                  fill="#5fa85a" stroke={strokeFor('sepals')} strokeWidth={swFor('sepals')} />
              </g>

              {/* Receptacle */}
              <g className="anat-part" onClick={() => setSelectedId('receptacle')}>
                <ellipse cx="180" cy="214" rx="20" ry="10"
                  fill="#95d5b2" stroke={strokeFor('receptacle')} strokeWidth={swFor('receptacle')} />
              </g>

              {/* Stamens (Filament + Anther) */}
              <g className="anat-part" onClick={() => setSelectedId('filament')}>
                <path d="M168,198 C154,158 142,126 135,102" fill="none"
                  stroke={isHi('filament') || isHi('stamen') ? '#ffffff' : '#d4a373'} strokeWidth={isHi('filament') || isHi('stamen') ? 4.5 : 3} strokeLinecap="round" />
                <path d="M192,198 C206,158 218,126 225,102" fill="none"
                  stroke={isHi('filament') || isHi('stamen') ? '#ffffff' : '#d4a373'} strokeWidth={isHi('filament') || isHi('stamen') ? 4.5 : 3} strokeLinecap="round" />
              </g>
              <g className="anat-part" onClick={() => setSelectedId('anther')}>
                <ellipse cx="133" cy="96" rx="10" ry="6" transform="rotate(-22 133 96)"
                  fill="#ffd166" stroke={strokeFor('anther')} strokeWidth={swFor('anther')} />
                <ellipse cx="227" cy="96" rx="10" ry="6" transform="rotate(22 227 96)"
                  fill="#ffd166" stroke={strokeFor('anther')} strokeWidth={swFor('anther')} />
              </g>

              {/* Pistil: Ovary, Ovules, Style, Stigma */}
              <g className="anat-part" onClick={() => setSelectedId('ovary')}>
                <path d="M160,184 C156,162 168,148 180,148 C192,148 204,162 200,184 C198,200 188,206 180,206 C172,206 162,200 160,184 Z"
                  fill="#52b788" stroke={isHi('ovary') || isHi('pistil') ? '#ffffff' : 'rgba(255,255,255,0.45)'} strokeWidth={swFor('ovary')} />
              </g>
              <g className="anat-part" onClick={() => setSelectedId('ovules')}>
                <circle cx="174" cy="174" r="5" fill="#d8f3dc" stroke={strokeFor('ovules')} strokeWidth={swFor('ovules')} />
                <circle cx="186" cy="174" r="5" fill="#d8f3dc" stroke={strokeFor('ovules')} strokeWidth={swFor('ovules')} />
                <circle cx="174" cy="188" r="5" fill="#d8f3dc" stroke={strokeFor('ovules')} strokeWidth={swFor('ovules')} />
                <circle cx="186" cy="188" r="5" fill="#d8f3dc" stroke={strokeFor('ovules')} strokeWidth={swFor('ovules')} />
              </g>
              <g className="anat-part" onClick={() => setSelectedId('style')}>
                <rect x="175" y="84" width="10" height="68" rx="4"
                  fill="#74c69d" stroke={isHi('style') || isHi('pistil') ? '#ffffff' : 'rgba(255,255,255,0.45)'} strokeWidth={swFor('style')} />
              </g>
              <g className="anat-part" onClick={() => setSelectedId('stigma')}>
                <path d="M164,78 C164,68 196,68 196,78 C196,86 188,88 180,88 C172,88 164,86 164,78 Z"
                  fill="#4ade80" stroke={isHi('stigma') || isHi('pistil') ? '#ffffff' : 'rgba(255,255,255,0.5)'} strokeWidth={swFor('stigma')} />
              </g>

              {/* Pollination Animation Overlay */}
              {pollStep >= 1 && (
                <circle cx={pollStep === 1 ? 133 : 180} cy={pollStep === 1 ? 82 : 71} r="4.5" fill="#ffe066" stroke="#fff" strokeWidth="1.5" />
              )}
              {pollStep >= 3 && (
                <path d="M180,74 L180,174 L185,174" fill="none" stroke="#ffe066" strokeWidth="2.5" strokeDasharray="3 2" />
              )}
              {pollStep === 4 && (
                <circle cx="186" cy="174" r="6.5" fill="#ffe066" fillOpacity="0.85" />
              )}

              {/* Callout labels */}
              <g className="anat-labels" fontSize="11" fill="rgba(255,255,255,0.88)">
                <text x="205" y="78" onClick={() => setSelectedId('stigma')}>Stigma</text>
                <text x="195" y="122" onClick={() => setSelectedId('style')}>Style</text>
                <text x="242" y="99" onClick={() => setSelectedId('anther')}>Anther</text>
                <text x="224" y="138" onClick={() => setSelectedId('filament')}>Filament</text>
                <text x="282" y="110" onClick={() => setSelectedId('petals')}>Petal</text>
                <text x="208" y="176" onClick={() => setSelectedId('ovary')}>Ovary</text>
                <text x="208" y="192" onClick={() => setSelectedId('ovules')}>Ovules</text>
                <text x="256" y="200" onClick={() => setSelectedId('sepals')}>Sepal</text>
                <text x="206" y="220" onClick={() => setSelectedId('receptacle')}>Receptacle</text>
                <text x="266" y="230" onClick={() => setSelectedId('leaves')}>Leaf</text>
                <text x="194" y="305" onClick={() => setSelectedId('stem')}>Stem</text>
                <text x="236" y="384" onClick={() => setSelectedId('roots')}>Roots</text>
              </g>
            </svg>
          </div>

          {/* Part Selector + Detailed Explanation */}
          <div className="anatomy-info">
            {pollStep > 0 && (
              <div className="ency-box" style={{ borderColor: 'var(--accent)' }}>
                <h4>Pollination Step {pollStep} of 4: {POLLINATION_STEPS[pollStep - 1].title}</h4>
                <p>{POLLINATION_STEPS[pollStep - 1].desc}</p>
              </div>
            )}

            <div className="anat-chips">
              {PLANT_ANATOMY_PARTS.map((p) => (
                <button
                  key={p.id}
                  className={`chip ${selectedId === p.id ? 'on' : ''}`}
                  onClick={() => setSelectedId(p.id)}
                >
                  {p.name.split(' (')[0]}
                </button>
              ))}
            </div>

            <div className="anat-detail-card">
              <div className="anat-header">
                <span className="anat-swatch" style={{ background: active.color }} />
                <div>
                  <h3>{active.name}</h3>
                  <small>{active.group}</small>
                </div>
              </div>
              <p className="ency-summary">{active.summary}</p>
              <div className="ency-facts">
                <div><span>Primary Function</span><strong>{active.function}</strong></div>
                <div><span>Biological Importance</span><strong>{active.importance}</strong></div>
                <div><span>Garden Example</span><strong>{active.example}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
