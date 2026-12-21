import { useEffect, useMemo, useState } from 'react'
import { WORLD_FLOWERS, getFlowerData, getWikiUrl, fetchWikiSummary } from '../data/flowersData'
import { useValley } from '../store'

function useWikiData(wikiTitle) {
  const [data, setData] = useState(null)
  useEffect(() => {
    let cancelled = false
    setData(null)
    if (!wikiTitle) return
    fetchWikiSummary(wikiTitle).then((res) => {
      if (!cancelled) setData(res)
    })
    return () => { cancelled = true }
  }, [wikiTitle])
  return data
}

function FlowerCard({ flower, isDiscovered, onSelect }) {
  const wiki = useWikiData(flower.wikiTitle)
  return (
    <button className="ency-card" onClick={onSelect}>
      <div className="ency-thumb" style={{ background: `linear-gradient(135deg, ${flower.colors[0]}33, ${flower.colors[1] || flower.colors[0]}55)` }}>
        {wiki?.thumb && <img src={wiki.thumb} alt={flower.name} loading="lazy" />}
        {flower.inGarden && (
          <span className={`ency-tag ${isDiscovered ? 'found' : ''}`}>
            {isDiscovered ? 'Discovered' : 'In Garden'}
          </span>
        )}
      </div>
      <div className="ency-card-body">
        <div className="ency-swatches">
          {flower.colors.map((c, i) => (
            <span key={i} style={{ background: c }} />
          ))}
        </div>
        <strong>{flower.name}</strong>
        <em>{flower.latin}</em>
        <small>{flower.family} · {flower.continent}</small>
      </div>
    </button>
  )
}

const FILTERS = ['All', 'Discovered', 'Europe', 'Americas', 'Asia']

function makeQuizQuestion(seed) {
  const pool = WORLD_FLOWERS
  const target = pool[(seed * 7 + 3) % pool.length]
  const mode = seed % 4

  const pickDistractors = (key) => {
    const out = []
    let idx = (seed * 13 + 5) % pool.length
    let guard = 0
    while (out.length < 3 && guard++ < pool.length * 2) {
      const cand = pool[idx % pool.length]
      if (cand[key] !== target[key] && !out.some((o) => o === cand[key])) {
        out.push(cand[key])
      }
      idx += 3
    }
    return out
  }

  let prompt, answer, options, explanation
  if (mode === 0) {
    prompt = `What is the botanical (Latin) name of "${target.name}"?`
    answer = target.latin
    options = [answer, ...pickDistractors('latin')]
    explanation = `${target.name} (${target.latin}) belongs to the ${target.family} family.`
  } else if (mode === 1) {
    prompt = `Which plant family does "${target.name}" (${target.latin}) belong to?`
    answer = target.family
    options = [answer, ...pickDistractors('family')]
    explanation = `${target.name} is a member of ${target.family}, native to ${target.region}.`
  } else if (mode === 2) {
    prompt = `Which flower matches this fact: "${target.funFact}"`
    answer = target.name
    options = [answer, ...pickDistractors('name')]
    explanation = `That's ${target.name} (${target.latin})!`
  } else {
    prompt = `Where is "${target.name}" (${target.latin}) primarily native to?`
    answer = target.region
    options = [answer, ...pickDistractors('region')]
    explanation = `${target.name} originates from ${target.region} and blooms in ${target.bloomSeason}.`
  }

  // deterministic shuffle based on seed
  const shuffled = [...options].sort((a, b) => {
    const ha = (a.charCodeAt(0) * 31 + seed * 17) % 97
    const hb = (b.charCodeAt(0) * 31 + seed * 17) % 97
    return ha - hb
  })

  return { prompt, answer, options: shuffled, explanation }
}

export default function EncyclopediaModal() {
  const { encyclopediaOpen, selectedFlowerId, discovered, set } = useValley()
  const [tab, setTab] = useState('browse') // 'browse' | 'quiz'
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [quizSeed, setQuizSeed] = useState(1)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState({ right: 0, total: 0 })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return WORLD_FLOWERS.filter((f) => {
      if (filter === 'Discovered' && !discovered.includes(f.id)) return false
      if (filter !== 'All' && filter !== 'Discovered' && !f.continent.includes(filter)) return false
      if (!q) return true
      return (
        f.name.toLowerCase().includes(q) ||
        f.latin.toLowerCase().includes(q) ||
        f.family.toLowerCase().includes(q) ||
        f.region.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q)
      )
    })
  }, [query, filter, discovered])

  const question = useMemo(() => makeQuizQuestion(quizSeed), [quizSeed])
  const activeFlower = selectedFlowerId ? getFlowerData(selectedFlowerId) : null
  const activeIdx = activeFlower ? WORLD_FLOWERS.findIndex((f) => f.id === activeFlower.id) : -1
  const activeWiki = useWikiData(encyclopediaOpen ? activeFlower?.wikiTitle : null)

  if (!encyclopediaOpen) return null

  const close = () => set({ encyclopediaOpen: false })

  const answerQuiz = (opt) => {
    if (picked !== null) return
    setPicked(opt)
    setScore((s) => ({ right: s.right + (opt === question.answer ? 1 : 0), total: s.total + 1 }))
  }

  const nextQuestion = () => {
    setPicked(null)
    setQuizSeed((s) => s + 1)
  }

  return (
    <div className="ency-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="World Flower Encyclopedia">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Garden Flower Encyclopedia</h2>
            <p>Botanical study guide · {WORLD_FLOWERS.length} flower species growing in this 3D garden</p>
          </div>
          <div className="ency-tabs">
            <button
              className={`pill ${tab === 'browse' ? 'active' : ''}`}
              onClick={() => setTab('browse')}
            >
              Study Library
            </button>
            <button
              className={`pill ${tab === 'quiz' ? 'active' : ''}`}
              onClick={() => setTab('quiz')}
            >
              Study Quiz ({score.right}/{score.total})
            </button>
            <button className="pill" onClick={close} aria-label="Close encyclopedia">Close</button>
          </div>
        </div>

        {tab === 'browse' && !activeFlower && (
          <>
            <div className="ency-controls">
              <input
                type="search"
                className="ency-search"
                placeholder="Search by flower name, Latin name, family, or region..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <div className="ency-filters">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`chip ${filter === f ? 'on' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="ency-grid">
              {filtered.map((f) => (
                <FlowerCard
                  key={f.id}
                  flower={f}
                  isDiscovered={discovered.includes(f.id)}
                  onSelect={() => set({ selectedFlowerId: f.id })}
                />
              ))}
              {filtered.length === 0 && (
                <div className="ency-empty">No flowers matched "{query}". Try searching "Asteraceae", "Asia", or "Lotus".</div>
              )}
            </div>
          </>
        )}

        {tab === 'browse' && activeFlower && (
          <div className="ency-detail">
            <div className="ency-detail-nav">
              <button className="pill" onClick={() => set({ selectedFlowerId: null })}>← All Flowers</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="pill"
                  onClick={() => set({ selectedFlowerId: WORLD_FLOWERS[(activeIdx - 1 + WORLD_FLOWERS.length) % WORLD_FLOWERS.length].id })}
                >
                  Prev
                </button>
                <button
                  className="pill"
                  onClick={() => set({ selectedFlowerId: WORLD_FLOWERS[(activeIdx + 1) % WORLD_FLOWERS.length].id })}
                >
                  Next
                </button>
              </div>
            </div>

            <div className="ency-detail-hero">
              {activeWiki?.image && (
                <div className="ency-detail-photo">
                  <img src={activeWiki.image} alt={activeFlower.name} />
                </div>
              )}
              <div className="ency-detail-title">
                <div className="ency-swatches" style={{ marginBottom: 8 }}>
                  {activeFlower.colors.map((c, i) => <span key={i} style={{ background: c }} />)}
                  {activeFlower.inGarden && <span className="ency-tag found">Grows in 3D Garden</span>}
                </div>
                <h3>{activeFlower.name}</h3>
                <p className="ency-latin">{activeFlower.latin}</p>
                <p className="ency-summary" style={{ marginTop: 10 }}>{activeFlower.summary}</p>
                {activeWiki?.extract && (
                  <p className="ency-wiki-extract">{activeWiki.extract}</p>
                )}
                <div className="ency-links">
                  <a
                    className="pill"
                    href={activeWiki?.url || getWikiUrl(activeFlower)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read on Wikipedia ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="ency-facts">
              <div><span>Family</span><strong>{activeFlower.family}</strong></div>
              <div><span>Native Region</span><strong>{activeFlower.region}</strong></div>
              <div><span>Lifespan</span><strong>{activeFlower.lifespan}</strong></div>
              <div><span>Bloom Season</span><strong>{activeFlower.bloomSeason}</strong></div>
              <div><span>Sunlight</span><strong>{activeFlower.sunlight}</strong></div>
              <div><span>Typical Height</span><strong>{activeFlower.height}</strong></div>
              <div><span>Pollinators</span><strong>{activeFlower.pollinators}</strong></div>
              <div><span>Symbolism</span><strong>{activeFlower.symbolism}</strong></div>
            </div>

            <div className="ency-sections">
              <div>
                <h4>Botanical Morphology</h4>
                <p>{activeFlower.morphology}</p>
              </div>
              <div>
                <h4>Human & Ecological Uses</h4>
                <p>{activeFlower.uses}</p>
              </div>
              <div className="ency-funfact">
                <h4>Student Fun Fact</h4>
                <p>{activeFlower.funFact}</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'quiz' && (
          <div className="ency-quiz">
            <div className="ency-quiz-q">{question.prompt}</div>
            <div className="ency-quiz-opts">
              {question.options.map((opt) => {
                const isCorrect = opt === question.answer
                const isPicked = opt === picked
                let cls = 'quiz-opt'
                if (picked !== null) {
                  if (isCorrect) cls += ' correct'
                  else if (isPicked) cls += ' wrong'
                }
                return (
                  <button key={opt} className={cls} onClick={() => answerQuiz(opt)}>
                    {opt}
                  </button>
                )
              })}
            </div>
            {picked !== null && (
              <div className="ency-quiz-feedback">
                <strong>{picked === question.answer ? 'Correct!' : 'Not quite!'}</strong>
                <p>{question.explanation}</p>
                <button className="pill" onClick={nextQuestion}>Next Question →</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
