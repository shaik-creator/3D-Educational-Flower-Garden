import { useEffect, useState } from 'react'
import { LIFE_CYCLE_STAGES, LIFESPAN_STRATEGIES } from '../data/lifeCycleData'
import { useValley } from '../store'

export default function LifeCycleModal() {
  const { activePanel, closePanels } = useValley()
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [tab, setTab] = useState('stages') // 'stages' | 'lifespans'

  useEffect(() => {
    if (activePanel !== 'lifecycle' || !playing || tab !== 'stages') return
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % LIFE_CYCLE_STAGES.length)
    }, 2600)
    return () => clearInterval(t)
  }, [activePanel, playing, tab])

  if (activePanel !== 'lifecycle') return null

  const cur = LIFE_CYCLE_STAGES[idx]
  const stageNum = cur.stage

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Plant Life Cycle">
      <div className="ency-modal lifecycle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Plant Life Cycle Explorer</h2>
            <p>From dormant seed to dispersal across 11 biological stages</p>
          </div>
          <div className="ency-tabs">
            <button className={`pill ${tab === 'stages' ? 'active' : ''}`} onClick={() => setTab('stages')}>
              11 Life Stages
            </button>
            <button className={`pill ${tab === 'lifespans' ? 'active' : ''}`} onClick={() => setTab('lifespans')}>
              Annual vs Biennial vs Perennial
            </button>
            <button className="pill" onClick={closePanels}>Close</button>
          </div>
        </div>

        {tab === 'stages' && (
          <div className="lifecycle-body">
            <div className="lifecycle-visual">
              <svg viewBox="0 0 260 220" role="img" aria-label={`Stage ${stageNum}: ${cur.title}`}>
                {/* Sky / Sun */}
                <circle cx="215" cy="40" r="20" fill="#ffd166" fillOpacity="0.85" />
                {/* Soil */}
                <rect x="0" y="165" width="260" height="55" fill="rgba(110, 74, 46, 0.36)" />
                <line x1="0" y1="165" x2="260" y2="165" stroke="rgba(255,255,255,0.22)" />

                {/* Seed */}
                {stageNum <= 3 && (
                  <ellipse cx="130" cy={stageNum === 1 ? 182 : 178} rx="10" ry="7" fill="#d4a373" stroke="#fff" strokeWidth="1.2" />
                )}
                {/* Roots */}
                {stageNum >= 2 && stageNum <= 10 && (
                  <path
                    d={stageNum === 2
                      ? 'M130,184 Q128,195 122,202'
                      : 'M130,165 C128,185 112,198 98,210 M130,165 C132,188 136,200 132,214 M130,165 C138,185 154,196 168,208'}
                    fill="none" stroke="#a98467" strokeWidth="3" strokeLinecap="round"
                  />
                )}
                {/* Stem & Leaves */}
                {stageNum >= 4 && stageNum <= 10 && (
                  <>
                    <rect x="126" y={stageNum === 4 ? 132 : 95} width="8" height={stageNum === 4 ? 33 : 70} rx="4" fill="#40916c" />
                    <path d="M127,145 C102,138 92,126 88,116 C106,120 118,130 127,140 Z" fill="#2d6a4f" />
                    {stageNum >= 5 && (
                      <path d="M133,132 C158,125 168,113 172,103 C154,107 142,117 133,127 Z" fill="#2d6a4f" />
                    )}
                  </>
                )}
                {/* Bud */}
                {stageNum === 6 && (
                  <ellipse cx="130" cy="86" rx="10" ry="14" fill="#52b788" stroke="#ff9ebb" strokeWidth="2" />
                )}
                {/* Flower */}
                {stageNum >= 7 && stageNum <= 9 && (
                  <g>
                    <circle cx="114" cy="82" r="14" fill="#ff7fa8" />
                    <circle cx="146" cy="82" r="14" fill="#ff7fa8" />
                    <circle cx="130" cy="68" r="14" fill="#ff9ebb" />
                    <circle cx="130" cy="94" r="13" fill="#ff9ebb" />
                    <circle cx="130" cy="82" r="10" fill={stageNum === 9 ? '#4ade80' : '#ffd166'} />
                  </g>
                )}
                {/* Pollinator bee */}
                {stageNum === 8 && (
                  <g transform="translate(158, 56)">
                    <ellipse cx="0" cy="0" rx="8" ry="5" fill="#ffd166" stroke="#222" strokeWidth="1.5" />
                    <ellipse cx="-2" cy="-6" rx="5" ry="3" fill="rgba(255,255,255,0.8)" />
                  </g>
                )}
                {/* Fruit / Seed Pod */}
                {stageNum === 10 && (
                  <g>
                    <ellipse cx="130" cy="84" rx="16" ry="12" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
                    <circle cx="124" cy="84" r="2.5" fill="#fff" />
                    <circle cx="132" cy="81" r="2.5" fill="#fff" />
                    <circle cx="135" cy="88" r="2.5" fill="#fff" />
                  </g>
                )}
                {/* Seed Dispersal */}
                {stageNum === 11 && (
                  <g>
                    <circle cx="95" cy="70" r="4" fill="#d4a373" />
                    <path d="M95,66 L95,55 M89,55 L101,55" stroke="#fff" strokeWidth="1.4" />
                    <circle cx="145" cy="54" r="4" fill="#d4a373" />
                    <path d="M145,50 L145,39 M139,39 L151,39" stroke="#fff" strokeWidth="1.4" />
                    <circle cx="190" cy="82" r="4" fill="#d4a373" />
                    <path d="M190,78 L190,67 M184,67 L196,67" stroke="#fff" strokeWidth="1.4" />
                  </g>
                )}
              </svg>

              <div className="lifecycle-controls">
                <button className="pill" onClick={() => setIdx((i) => (i - 1 + LIFE_CYCLE_STAGES.length) % LIFE_CYCLE_STAGES.length)}>
                  ← Prev
                </button>
                <button className={`pill ${playing ? 'active' : 'primary'}`} onClick={() => setPlaying((p) => !p)}>
                  {playing ? '⏸ Pause' : '▶ Auto-Play'}
                </button>
                <button className="pill" onClick={() => setIdx((i) => (i + 1) % LIFE_CYCLE_STAGES.length)}>
                  Next →
                </button>
              </div>
            </div>

            <div className="lifecycle-info">
              <div className="stage-pills">
                {LIFE_CYCLE_STAGES.map((st, i) => (
                  <button
                    key={st.id}
                    className={`chip ${i === idx ? 'on' : ''}`}
                    onClick={() => { setPlaying(false); setIdx(i) }}
                  >
                    {st.stage}. {st.short}
                  </button>
                ))}
              </div>

              <div className="anat-detail-card">
                <div className="anat-header">
                  <span className="anat-swatch" style={{ background: cur.color }} />
                  <div>
                    <h3>Stage {cur.stage}: {cur.title}</h3>
                    <small>11-Step Flowering Plant Life Cycle</small>
                  </div>
                </div>
                <p className="ency-summary">{cur.summary}</p>
                <div className="ency-facts">
                  <div><span>Biological Process</span><strong>{cur.process}</strong></div>
                  <div><span>Did You Know?</span><strong>{cur.fact}</strong></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'lifespans' && (
          <div className="ency-detail">
            <div className="lifespan-grid">
              {LIFESPAN_STRATEGIES.map((item) => (
                <div key={item.type} className="ency-box">
                  <span className="eyebrow">{item.duration}</span>
                  <h3 style={{ marginTop: 4 }}>{item.type} Plants</h3>
                  <p style={{ marginTop: 6 }}>{item.desc}</p>
                  <p style={{ marginTop: 10, color: 'var(--soft)', fontSize: 12.5 }}>
                    <b>Examples:</b> {item.examples}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
