import { useEffect, useMemo, useRef, useState } from 'react'
import { WORLD_FLOWERS, getFlowerData, getRelatedFlowers, getWikiUrl, fetchWikiSummary } from '../data/flowersData'
import { BOTANICAL_FAMILIES } from '../data/botanicalFamilies'
import { useValley } from '../store'

const COLLECTION_FILTERS = ['All', '3D Garden', 'Encyclopedia Only', 'Favorites', 'Recently Viewed']
const DETAIL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'botany', label: 'Botany' },
  { id: 'care', label: 'Plant Care' },
  { id: 'ecology', label: 'Ecology' },
  { id: 'uses', label: 'Human Uses' },
  { id: 'facts', label: 'Interesting Facts' },
  { id: 'safety', label: 'Safety' },
  { id: 'refs', label: 'References' },
]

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

function FlowerCard({ flower, isDiscovered, isFav, isCompare, onSelect, onToggleFav, onToggleCompare }) {
  const wiki = useWikiData(flower.wikiTitle)
  return (
    <div className="ency-card-wrap">
      <button className="ency-card" onClick={onSelect}>
        <div className="ency-thumb" style={{ background: `linear-gradient(135deg, ${flower.colors[0]}33, ${flower.colors[1] || flower.colors[0]}55)` }}>
          {wiki?.thumb && <img src={wiki.thumb} alt={flower.name} loading="lazy" />}
          <span className={`ency-tag ${flower.inGarden ? (isDiscovered ? 'found' : 'garden') : 'ency-only'}`}>
            {flower.inGarden ? (isDiscovered ? 'Discovered 3D' : '3D Garden') : 'Encyclopedia'}
          </span>
        </div>
        <div className="ency-card-body">
          <div className="ency-swatches">
            {flower.colors.map((c, i) => (
              <span key={i} style={{ background: c }} />
            ))}
          </div>
          <strong>{flower.name}</strong>
          <em>{flower.scientificName}</em>
          <small>{flower.family} · {flower.continent}</small>
        </div>
      </button>
      <div className="ency-card-actions">
        <button
          className={`mini-btn ${isFav ? 'on' : ''}`}
          onClick={(e) => { e.stopPropagation(); onToggleFav() }}
          title={isFav ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFav ? '♥ Saved' : '♡ Save'}
        </button>
        <button
          className={`mini-btn ${isCompare ? 'on' : ''}`}
          onClick={(e) => { e.stopPropagation(); onToggleCompare() }}
          title="Compare side-by-side"
        >
          {isCompare ? '✓ Compare' : '+ Compare'}
        </button>
      </div>
    </div>
  )
}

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
      if (cand[key] !== target[key] && !out.includes(cand[key])) {
        out.push(cand[key])
      }
      idx += 3
    }
    return out
  }

  let prompt, answer, options, explanation
  if (mode === 0) {
    prompt = `What is the scientific name of "${target.name}"?`
    answer = target.scientificName
    options = [answer, ...pickDistractors('scientificName')]
    explanation = `${target.name} (${target.scientificName}) belongs to the ${target.family} family.`
  } else if (mode === 1) {
    prompt = `Which botanical family does "${target.name}" (${target.scientificName}) belong to?`
    answer = target.family
    options = [answer, ...pickDistractors('family')]
    explanation = `${target.name} is a member of ${target.family}, native to ${target.region}.`
  } else if (mode === 2) {
    const fact = target.knowledge?.facts?.[0] || target.summary
    prompt = `Which flower matches this botanical fact: "${fact}"`
    answer = target.name
    options = [answer, ...pickDistractors('name')]
    explanation = `That's ${target.name} (${target.scientificName})!`
  } else {
    prompt = `Where is "${target.name}" (${target.scientificName}) primarily native to?`
    answer = target.region
    options = [answer, ...pickDistractors('region')]
    explanation = `${target.name} originates from ${target.region} and blooms in ${target.botany.bloomSeason}.`
  }

  const shuffled = [...options].sort((a, b) => {
    const ha = (a.charCodeAt(0) * 31 + seed * 17) % 97
    const hb = (b.charCodeAt(0) * 31 + seed * 17) % 97
    return ha - hb
  })

  return { prompt, answer, options: shuffled, explanation }
}

export default function EncyclopediaModal() {
  const {
    encyclopediaOpen, selectedFlowerId, discovered, favorites, recentlyViewed, compareIds,
    set, closePanels, toggleFavorite, recordViewed, toggleCompare, recordQuizResult,
  } = useValley()

  const [mode, setMode] = useState('browse') // 'browse' | 'compare' | 'quiz'
  const [detailTab, setDetailTab] = useState('overview')
  const [query, setQuery] = useState('')
  const [collection, setCollection] = useState('All')
  const [continent, setContinent] = useState('All')
  const [familyFilter, setFamilyFilter] = useState('All')
  const [colorFilter, setColorFilter] = useState('All')
  const [sunFilter, setSunFilter] = useState('All')
  const [diffFilter, setDiffFilter] = useState('All')
  const [sortBy, setSortBy] = useState('garden') // 'garden' | 'az' | 'za' | 'fav'
  const [quizSeed, setQuizSeed] = useState(1)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const [showTop, setShowTop] = useState(false)
  const gridRef = useRef(null)
  const detailRef = useRef(null)

  const families = useMemo(() => ['All', ...Array.from(new Set(WORLD_FLOWERS.map((f) => f.family))).sort()], [])
  const colors = useMemo(() => ['All', ...Array.from(new Set(WORLD_FLOWERS.flatMap((f) => f.colorNames))).sort()], [])
  const continents = useMemo(() => ['All', ...Array.from(new Set(WORLD_FLOWERS.map((f) => f.continent))).sort()], [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = WORLD_FLOWERS.filter((f) => {
      if (collection === '3D Garden' && !f.inGarden) return false
      if (collection === 'Encyclopedia Only' && f.inGarden) return false
      if (collection === 'Favorites' && !favorites.includes(f.id)) return false
      if (collection === 'Recently Viewed' && !recentlyViewed.includes(f.id)) return false
      if (continent !== 'All' && f.continent !== continent) return false
      if (familyFilter !== 'All' && f.family !== familyFilter) return false
      if (colorFilter !== 'All' && !f.colorNames.includes(colorFilter)) return false
      if (sunFilter !== 'All' && !f.care.sunlight.toLowerCase().includes(sunFilter.toLowerCase())) return false
      if (diffFilter !== 'All' && !f.care.difficulty.toLowerCase().includes(diffFilter.toLowerCase())) return false
      if (!q) return true
      const hay = [
        f.name, f.scientificName, f.family, f.region, f.summary,
        ...(f.alternativeNames || []),
        f.localNames?.hindi || '',
        f.localNames?.telugu || '',
      ].join(' ').toLowerCase()
      return hay.includes(q)
    })

    if (sortBy === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'za') return [...list].sort((a, b) => b.name.localeCompare(a.name))
    if (sortBy === 'fav') {
      return [...list].sort((a, b) => (favorites.includes(b.id) ? 1 : 0) - (favorites.includes(a.id) ? 1 : 0) || a.name.localeCompare(b.name))
    }
    return [...list].sort((a, b) => (b.inGarden ? 1 : 0) - (a.inGarden ? 1 : 0) || a.name.localeCompare(b.name))
  }, [query, collection, continent, familyFilter, colorFilter, sunFilter, diffFilter, sortBy, favorites, recentlyViewed])

  const question = useMemo(() => makeQuizQuestion(quizSeed), [quizSeed])
  const activeFlower = selectedFlowerId ? getFlowerData(selectedFlowerId) : null
  const activeIdx = activeFlower ? WORLD_FLOWERS.findIndex((f) => f.id === activeFlower.id) : -1
  const activeWiki = useWikiData(encyclopediaOpen ? activeFlower?.wikiTitle : null)
  const relatedFlowers = useMemo(() => getRelatedFlowers(activeFlower, 4), [activeFlower])

  useEffect(() => {
    if (encyclopediaOpen && activeFlower) {
      recordViewed(activeFlower.id)
      setDetailTab('overview')
      detailRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [encyclopediaOpen, activeFlower?.id])

  const handleScroll = (e) => {
    setShowTop(e.currentTarget.scrollTop > 180)
  }

  const scrollToTop = () => {
    gridRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    detailRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!encyclopediaOpen) return null

  const selectFlower = (id) => {
    setMode('browse')
    set({ selectedFlowerId: id })
  }

  const pickRandom = () => {
    const pick = WORLD_FLOWERS[Math.floor(Math.random() * WORLD_FLOWERS.length)]
    selectFlower(pick.id)
  }

  const clearFilters = () => {
    setQuery('')
    setCollection('All')
    setContinent('All')
    setFamilyFilter('All')
    setColorFilter('All')
    setSunFilter('All')
    setDiffFilter('All')
  }

  const answerQuiz = (opt) => {
    if (picked !== null) return
    const right = opt === question.answer
    setPicked(opt)
    setScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 }))
    recordQuizResult(right)
  }

  const nextQuestion = () => {
    setPicked(null)
    setQuizSeed((s) => s + 1)
  }

  const compareFlowers = compareIds.map((id) => getFlowerData(id)).filter(Boolean)
  const familyInfo = activeFlower ? BOTANICAL_FAMILIES[activeFlower.family] : null

  return (
    <div className="ency-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Botanical Flower Encyclopedia">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Botanical Encyclopedia</h2>
            <p>
              {WORLD_FLOWERS.length} verified species · {WORLD_FLOWERS.filter((f) => f.inGarden).length} in 3D Garden ·{' '}
              {WORLD_FLOWERS.filter((f) => !f.inGarden).length} Encyclopedia-only
            </p>
          </div>
          <div className="ency-tabs">
            <button className={`pill ${mode === 'browse' ? 'active' : ''}`} onClick={() => setMode('browse')}>
              Library
            </button>
            <button className={`pill ${mode === 'compare' ? 'active' : ''}`} onClick={() => setMode('compare')}>
              Compare ({compareFlowers.length}/2)
            </button>
            <button className={`pill ${mode === 'quiz' ? 'active' : ''}`} onClick={() => setMode('quiz')}>
              Quiz ({score.right}/{score.total})
            </button>
            <button className="pill" onClick={pickRandom} title="Open a random flower">
              Surprise Me
            </button>
            <button className="pill" onClick={closePanels} aria-label="Close encyclopedia">Close</button>
          </div>
        </div>

        {mode === 'browse' && !activeFlower && (
          <>
            <div className="ency-controls">
              <input
                type="search"
                className="ency-search"
                placeholder="Search common name, scientific name, Hindi/Telugu name, family, or region..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <div className="ency-filters">
                {COLLECTION_FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`chip ${collection === f ? 'on' : ''}`}
                    onClick={() => setCollection(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="ency-selects">
                <select value={continent} onChange={(e) => setContinent(e.target.value)} aria-label="Filter by continent">
                  {continents.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Continents' : c}</option>)}
                </select>
                <select value={familyFilter} onChange={(e) => setFamilyFilter(e.target.value)} aria-label="Filter by family">
                  {families.map((fam) => <option key={fam} value={fam}>{fam === 'All' ? 'All Families' : fam}</option>)}
                </select>
                <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value)} aria-label="Filter by color">
                  {colors.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Colors' : c}</option>)}
                </select>
                <select value={sunFilter} onChange={(e) => setSunFilter(e.target.value)} aria-label="Filter by sunlight">
                  <option value="All">All Sunlight</option>
                  <option value="Full Sun">Full Sun</option>
                  <option value="Partial Shade">Partial Shade</option>
                  <option value="Indirect">Indirect Light</option>
                </select>
                <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)} aria-label="Filter by difficulty">
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Challenging">Challenging</option>
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort flowers">
                  <option value="garden">Sort: 3D Garden First</option>
                  <option value="az">Sort: A – Z</option>
                  <option value="za">Sort: Z – A</option>
                  <option value="fav">Sort: Favorites First</option>
                </select>
                {(query || collection !== 'All' || continent !== 'All' || familyFilter !== 'All' || colorFilter !== 'All' || sunFilter !== 'All' || diffFilter !== 'All') && (
                  <button className="chip" onClick={clearFilters}>Clear</button>
                )}
              </div>
            </div>

            <div className="ency-grid" ref={gridRef} onScroll={handleScroll}>
              {filtered.map((f) => (
                <FlowerCard
                  key={f.id}
                  flower={f}
                  isDiscovered={discovered.includes(f.id)}
                  isFav={favorites.includes(f.id)}
                  isCompare={compareIds.includes(f.id)}
                  onSelect={() => selectFlower(f.id)}
                  onToggleFav={() => toggleFavorite(f.id)}
                  onToggleCompare={() => toggleCompare(f.id)}
                />
              ))}
              {filtered.length === 0 && (
                <div className="ency-empty">
                  No flowers matched your filters. <button className="chip" onClick={clearFilters}>Reset filters</button>
                </div>
              )}
            </div>
          </>
        )}

        {mode === 'browse' && activeFlower && (
          <div className="ency-detail" ref={detailRef} onScroll={handleScroll}>
            <div className="ency-detail-nav">
              <button className="pill" onClick={() => set({ selectedFlowerId: null })}>← All Species</button>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  className={`pill ${favorites.includes(activeFlower.id) ? 'active' : ''}`}
                  onClick={() => toggleFavorite(activeFlower.id)}
                >
                  {favorites.includes(activeFlower.id) ? '♥ Favorited' : '♡ Favorite'}
                </button>
                <button
                  className={`pill ${compareIds.includes(activeFlower.id) ? 'active' : ''}`}
                  onClick={() => toggleCompare(activeFlower.id)}
                >
                  {compareIds.includes(activeFlower.id) ? '✓ In Compare' : '+ Compare'}
                </button>
                <button
                  className="pill"
                  onClick={() => selectFlower(WORLD_FLOWERS[(activeIdx - 1 + WORLD_FLOWERS.length) % WORLD_FLOWERS.length].id)}
                >
                  Prev
                </button>
                <button
                  className="pill"
                  onClick={() => selectFlower(WORLD_FLOWERS[(activeIdx + 1) % WORLD_FLOWERS.length].id)}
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
                  <span className={`ency-tag ${activeFlower.inGarden ? 'found' : 'ency-only'}`}>
                    {activeFlower.inGarden ? '3D Garden Species' : 'Encyclopedia Species (No 3D Model Yet)'}
                  </span>
                </div>
                <h3>{activeFlower.name}</h3>
                <p className="ency-latin">{activeFlower.scientificName}</p>
                <div className="ency-local-names">
                  {activeFlower.localNames?.hindi && <span><b>Hindi:</b> {activeFlower.localNames.hindi}</span>}
                  {activeFlower.localNames?.telugu && <span><b>Telugu:</b> {activeFlower.localNames.telugu}</span>}
                </div>
                <p className="ency-summary" style={{ marginTop: 8 }}>{activeFlower.summary}</p>
              </div>
            </div>

            <div className="detail-tabs" role="tablist">
              {DETAIL_TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={detailTab === t.id}
                  className={`chip ${detailTab === t.id ? 'on' : ''}`}
                  onClick={() => setDetailTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <div className="tab-panel">
                <div className="ency-facts">
                  <div><span>Botanical Family</span><strong>{activeFlower.family}{familyInfo ? ` (${familyInfo.commonName})` : ''}</strong></div>
                  <div><span>Genus &amp; Species</span><strong>{activeFlower.genus} · {activeFlower.species}</strong></div>
                  <div><span>Native Region</span><strong>{activeFlower.region}</strong></div>
                  <div><span>Continent</span><strong>{activeFlower.continent}</strong></div>
                  <div><span>Countries</span><strong>{activeFlower.countries.join(', ')}</strong></div>
                  <div><span>Plant Type</span><strong>{activeFlower.plantType}</strong></div>
                  <div><span>Classification</span><strong>{activeFlower.classification}</strong></div>
                  <div><span>Average Height</span><strong>{activeFlower.height}</strong></div>
                  <div><span>Lifespan</span><strong>{activeFlower.lifespan}</strong></div>
                  <div><span>Natural Habitat</span><strong>{activeFlower.habitat}</strong></div>
                  <div><span>Flower Colors</span><strong>{activeFlower.colorNames.join(', ')}</strong></div>
                  <div><span>Also Known As</span><strong>{activeFlower.alternativeNames.join(', ')}</strong></div>
                </div>
                {activeWiki?.extract && (
                  <div className="ency-box">
                    <h4>Encyclopedia Summary</h4>
                    <p>{activeWiki.extract}</p>
                  </div>
                )}
                <div className="ency-related">
                  <h4>Related Flowers</h4>
                  <div className="related-row">
                    {relatedFlowers.map((rf) => (
                      <button key={rf.id} className="related-chip" onClick={() => selectFlower(rf.id)}>
                        <strong>{rf.name}</strong>
                        <small>{rf.family}</small>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {detailTab === 'botany' && (
              <div className="ency-facts">
                <div><span>Flower Structure</span><strong>{activeFlower.botany.structure}</strong></div>
                <div><span>Petal Arrangement</span><strong>{activeFlower.botany.petalArrangement}</strong></div>
                <div><span>Petal Count</span><strong>{activeFlower.botany.petalCount}</strong></div>
                <div><span>Leaf Structure</span><strong>{activeFlower.botany.leafStructure}</strong></div>
                <div><span>Stem Characteristics</span><strong>{activeFlower.botany.stem}</strong></div>
                <div><span>Root System</span><strong>{activeFlower.botany.rootSystem}</strong></div>
                <div><span>Flower Symmetry</span><strong>{activeFlower.botany.symmetry}</strong></div>
                <div><span>Fragrance</span><strong>{activeFlower.botany.fragrance}</strong></div>
                <div><span>Identifying Traits</span><strong>{activeFlower.botany.identifyingTraits}</strong></div>
                <div><span>Seeds &amp; Fruit</span><strong>{activeFlower.botany.seedsAndFruit}</strong></div>
                <div><span>Reproduction</span><strong>{activeFlower.botany.reproduction}</strong></div>
                <div><span>Pollination</span><strong>{activeFlower.botany.pollination}</strong></div>
                <div><span>Flowering Season</span><strong>{activeFlower.botany.bloomSeason}</strong></div>
              </div>
            )}

            {detailTab === 'care' && (
              <div className="ency-facts">
                <div><span>Sunlight</span><strong>{activeFlower.care.sunlight}</strong></div>
                <div><span>Water Needs</span><strong>{activeFlower.care.water}</strong></div>
                <div><span>Suitable Soil</span><strong>{activeFlower.care.soil}</strong></div>
                <div><span>Ideal Temperature</span><strong>{activeFlower.care.temperature}</strong></div>
                <div><span>Humidity</span><strong>{activeFlower.care.humidity}</strong></div>
                <div><span>Soil pH</span><strong>{activeFlower.care.soilPh}</strong></div>
                <div><span>Fertilizer</span><strong>{activeFlower.care.fertilizer}</strong></div>
                <div><span>Propagation</span><strong>{activeFlower.care.propagation}</strong></div>
                <div><span>Growing Difficulty</span><strong>{activeFlower.care.difficulty}</strong></div>
                <div><span>Indoor / Outdoor</span><strong>{activeFlower.care.indoorOutdoor}</strong></div>
                <div><span>Pests &amp; Diseases</span><strong>{activeFlower.care.pestsAndDiseases}</strong></div>
                <div><span>Common Mistakes</span><strong>{activeFlower.care.commonMistakes}</strong></div>
                <div><span>Seasonal Care</span><strong>{activeFlower.care.seasonalCare}</strong></div>
              </div>
            )}

            {detailTab === 'ecology' && (
              <div className="ency-facts">
                <div><span>Ecosystem Role</span><strong>{activeFlower.ecology.ecosystemRole}</strong></div>
                <div><span>Pollinators Attracted</span><strong>{activeFlower.ecology.pollinators.join(', ')}</strong></div>
                <div><span>Bees &amp; Butterflies</span><strong>{activeFlower.ecology.beesAndButterflies}</strong></div>
                <div><span>Birds &amp; Insects</span><strong>{activeFlower.ecology.birdsAndInsects}</strong></div>
                <div><span>Biodiversity Contribution</span><strong>{activeFlower.ecology.biodiversity}</strong></div>
                <div><span>Habitat Info</span><strong>{activeFlower.ecology.habitatInfo}</strong></div>
                <div><span>Environmental Benefits</span><strong>{activeFlower.ecology.environmentalBenefits}</strong></div>
                <div><span>Conservation Status</span><strong>{activeFlower.ecology.conservationStatus}</strong></div>
                <div><span>Invasive Status</span><strong>{activeFlower.ecology.invasiveStatus}</strong></div>
              </div>
            )}

            {detailTab === 'uses' && (
              <div className="ency-facts">
                <div><span>Cultural Significance</span><strong>{activeFlower.usesAndSafety.culturalSignificance}</strong></div>
                <div><span>Historical Importance</span><strong>{activeFlower.usesAndSafety.historicalImportance}</strong></div>
                <div><span>Traditional Uses</span><strong>{activeFlower.usesAndSafety.traditionalUses}</strong></div>
                <div><span>Ornamental Uses</span><strong>{activeFlower.usesAndSafety.ornamentalUses}</strong></div>
                <div><span>Agricultural Uses</span><strong>{activeFlower.usesAndSafety.agriculturalUses}</strong></div>
                <div><span>Industrial Uses</span><strong>{activeFlower.usesAndSafety.industrialUses}</strong></div>
                <div><span>Perfume &amp; Fragrance</span><strong>{activeFlower.usesAndSafety.perfumeUses}</strong></div>
                <div><span>Traditional Medicine</span><strong>{activeFlower.usesAndSafety.traditionalMedicine}</strong></div>
                <div><span>Scientific Medical Evidence</span><strong>{activeFlower.usesAndSafety.scientificMedicalEvidence}</strong></div>
              </div>
            )}

            {detailTab === 'facts' && (
              <div className="tab-panel">
                <div className="ency-box">
                  <h4>5 Interesting Botanical Facts</h4>
                  <ul className="facts-list">
                    {activeFlower.knowledge.facts.map((fact, idx) => <li key={idx}>{fact}</li>)}
                  </ul>
                </div>
                <div className="ency-facts">
                  <div><span>Biological Adaptations</span><strong>{activeFlower.knowledge.adaptations}</strong></div>
                  <div><span>Scientific Discoveries</span><strong>{activeFlower.knowledge.scientificDiscoveries}</strong></div>
                  <div><span>Cultural Stories</span><strong>{activeFlower.knowledge.culturalStories}</strong></div>
                  <div><span>Common Misconceptions</span><strong>{activeFlower.knowledge.misconceptions}</strong></div>
                </div>
              </div>
            )}

            {detailTab === 'safety' && (
              <div className="tab-panel">
                <div className="ency-box safety-box">
                  <h4>Toxicity &amp; Safety Warning</h4>
                  <p>{activeFlower.usesAndSafety.toxicityWarning}</p>
                </div>
                <div className="ency-facts">
                  <div><span>Traditional Medicinal Context</span><strong>{activeFlower.usesAndSafety.traditionalMedicine}</strong></div>
                  <div><span>Scientifically Established Evidence</span><strong>{activeFlower.usesAndSafety.scientificMedicalEvidence}</strong></div>
                </div>
                <p className="safety-note">
                  Educational Disclaimer: Never consume or apply any wild or ornamental plant based on folklore. Always verify botanical identity and consult qualified professionals.
                </p>
              </div>
            )}

            {detailTab === 'refs' && (
              <div className="tab-panel">
                <div className="ency-links" style={{ marginTop: 0 }}>
                  {activeFlower.references.map((ref) => (
                    <a key={ref.name} className="pill" href={ref.url} target="_blank" rel="noopener noreferrer">
                      {ref.name} ↗
                    </a>
                  ))}
                  {activeWiki?.url && (
                    <a className="pill primary" href={activeWiki.url} target="_blank" rel="noopener noreferrer">
                      Open Full Wikipedia Article ↗
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'compare' && (
          <div className="ency-detail">
            {compareFlowers.length < 2 ? (
              <div className="ency-empty">
                Select 2 flowers using <strong>+ Compare</strong> in the Library to compare their botany, care, and ecology side-by-side.
                {compareFlowers.length === 1 && <p style={{ marginTop: 8 }}>Currently selected: <b>{compareFlowers[0].name}</b> (pick 1 more).</p>}
              </div>
            ) : (
              <div className="compare-table">
                <div className="compare-row compare-head">
                  <div>Attribute</div>
                  <div>{compareFlowers[0].name}</div>
                  <div>{compareFlowers[1].name}</div>
                </div>
                {[
                  ['Scientific Name', (f) => f.scientificName],
                  ['Botanical Family', (f) => f.family],
                  ['Native Region', (f) => f.region],
                  ['Classification', (f) => f.classification],
                  ['Height', (f) => f.height],
                  ['Sunlight', (f) => f.care.sunlight],
                  ['Water Needs', (f) => f.care.water],
                  ['Soil pH', (f) => f.care.soilPh],
                  ['Difficulty', (f) => f.care.difficulty],
                  ['Flowering Season', (f) => f.botany.bloomSeason],
                  ['Pollinators', (f) => f.ecology.pollinators.join(', ')],
                  ['Safety', (f) => f.usesAndSafety.toxicityWarning],
                ].map(([label, getter]) => (
                  <div key={label} className="compare-row">
                    <div><span>{label}</span></div>
                    <div>{getter(compareFlowers[0])}</div>
                    <div>{getter(compareFlowers[1])}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'quiz' && (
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

        {showTop && (
          <button className="pill primary scroll-top-btn" onClick={scrollToTop} aria-label="Scroll to top">
            ↑ Top
          </button>
        )}
      </div>
    </div>
  )
}
