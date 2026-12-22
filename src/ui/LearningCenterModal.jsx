import { useMemo, useState } from 'react'
import { NATURE_TOPICS } from '../data/natureTopics'
import { POLLINATORS, POLLINATION_BASICS } from '../data/pollinatorsData'
import { LEARNING_PATHS } from '../data/learningPaths'
import { getDailyNatureBundle } from '../data/dailyFacts'
import { getFlowerData } from '../data/flowersData'
import { useValley } from '../store'

export default function LearningCenterModal() {
  const {
    activePanel, completedTopics, completedLessons, dailyDoneDay,
    closePanels, openPanel, completeTopic, completeLesson, completeDailyChallenge, addToast,
  } = useValley()

  const [tab, setTab] = useState('topics') // 'topics' | 'pollinators' | 'paths' | 'daily'
  const [catFilter, setCatFilter] = useState('All')
  const [selectedTopicId, setSelectedTopicId] = useState(NATURE_TOPICS[0].id)
  const [topicAnswer, setTopicAnswer] = useState(null)

  const daily = useMemo(() => getDailyNatureBundle(), [])

  if (activePanel !== 'learning') return null

  const filteredTopics = NATURE_TOPICS.filter((t) => catFilter === 'All' || t.category === catFilter)
  const activeTopic = NATURE_TOPICS.find((t) => t.id === selectedTopicId) || NATURE_TOPICS[0]
  const dailyDone = dailyDoneDay === daily.dayKey

  const answerTopicQ = (opt) => {
    if (topicAnswer !== null) return
    setTopicAnswer(opt)
    if (opt === activeTopic.question.answer && !completedTopics.includes(activeTopic.id)) {
      completeTopic(activeTopic.id)
      addToast(`Completed: ${activeTopic.title}`, '+25 XP earned!', 'success')
    }
  }

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Nature Learning Center">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Nature &amp; Ecosystem Learning Center</h2>
            <p>Botany science, pollinators, structured courses, and daily nature knowledge</p>
          </div>
          <div className="ency-tabs">
            <button className={`pill ${tab === 'topics' ? 'active' : ''}`} onClick={() => setTab('topics')}>
              Nature Topics ({completedTopics.length}/{NATURE_TOPICS.length})
            </button>
            <button className={`pill ${tab === 'pollinators' ? 'active' : ''}`} onClick={() => setTab('pollinators')}>
              Pollinators ({POLLINATORS.length})
            </button>
            <button className={`pill ${tab === 'paths' ? 'active' : ''}`} onClick={() => setTab('paths')}>
              Learning Paths
            </button>
            <button className={`pill ${tab === 'daily' ? 'active' : ''}`} onClick={() => setTab('daily')}>
              Daily Nature
            </button>
            <button className="pill" onClick={closePanels}>Close</button>
          </div>
        </div>

        {tab === 'topics' && (
          <div className="learning-split">
            <div className="learning-sidebar">
              <div className="ency-filters">
                {['All', 'Plant Biology', 'Ecology & Cycles', 'Conservation & Biomes'].map((c) => (
                  <button key={c} className={`chip ${catFilter === c ? 'on' : ''}`} onClick={() => setCatFilter(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="topic-list">
                {filteredTopics.map((t) => {
                  const done = completedTopics.includes(t.id)
                  return (
                    <button
                      key={t.id}
                      className={`topic-btn ${t.id === activeTopic.id ? 'on' : ''}`}
                      onClick={() => { setSelectedTopicId(t.id); setTopicAnswer(null) }}
                    >
                      <span>{t.title}</span>
                      <small>{done ? '✓ Completed' : t.category}</small>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="learning-content">
              <span className="eyebrow">{activeTopic.category}</span>
              <h3 style={{ margin: '4px 0 8px', font: '600 italic 30px/1.1 var(--serif)' }}>{activeTopic.title}</h3>
              <p className="ency-summary">{activeTopic.intro}</p>

              <div className="ency-box">
                <h4>Scientific Explanation</h4>
                <p>{activeTopic.science}</p>
              </div>
              <div className="ency-facts">
                <div><span>Real-World Examples</span><strong>{activeTopic.examples}</strong></div>
                <div><span>Environmental Importance</span><strong>{activeTopic.importance}</strong></div>
              </div>
              <div className="ency-box">
                <h4>Interesting Facts</h4>
                <ul className="facts-list">
                  {activeTopic.facts.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>

              <div className="ency-box" style={{ borderColor: 'var(--accent)' }}>
                <h4>Practice Check (+25 XP)</h4>
                <p style={{ fontWeight: 600, marginBottom: 8 }}>{activeTopic.question.prompt}</p>
                <div className="ency-quiz-opts">
                  {activeTopic.question.options.map((opt) => {
                    let cls = 'quiz-opt'
                    if (topicAnswer !== null) {
                      if (opt === activeTopic.question.answer) cls += ' correct'
                      else if (opt === topicAnswer) cls += ' wrong'
                    }
                    return (
                      <button key={opt} className={cls} onClick={() => answerTopicQ(opt)}>
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {topicAnswer !== null && (
                  <p style={{ marginTop: 8, color: 'var(--soft)' }}>{activeTopic.question.explanation}</p>
                )}
              </div>

              <div className="ency-links">
                {activeTopic.references.map((r) => (
                  <a key={r.name} className="pill" href={r.url} target="_blank" rel="noopener noreferrer">{r.name} ↗</a>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'pollinators' && (
          <div className="ency-detail">
            <div className="ency-box">
              <h4>How Mutualistic Pollination Works</h4>
              <p>{POLLINATION_BASICS.mutualism}</p>
              <ul className="facts-list" style={{ marginTop: 8 }}>
                {POLLINATION_BASICS.attractionSignals.map((sig, i) => <li key={i}>{sig}</li>)}
              </ul>
            </div>

            <div className="pollinator-grid">
              {POLLINATORS.map((p) => (
                <div key={p.id} className="ency-box pollinator-card">
                  <span className="eyebrow">{p.group}</span>
                  <h4 style={{ fontSize: 17, margin: '4px 0 6px', color: 'var(--ink)' }}>{p.name}</h4>
                  <p><b>Traits:</b> {p.traits}</p>
                  <p><b>Attracted by:</b> {p.attractedBy}</p>
                  <p><b>How it pollinates:</b> {p.mechanism}</p>
                  <p><b>Threats:</b> {p.threats}</p>
                  <p><b>How to protect:</b> {p.howToProtect}</p>
                  <div className="related-row" style={{ marginTop: 8 }}>
                    {p.flowerIds.slice(0, 4).map((fid) => {
                      const fl = getFlowerData(fid)
                      if (!fl) return null
                      return (
                        <button
                          key={fid}
                          className="chip"
                          onClick={() => openPanel('encyclopedia', { selectedFlowerId: fid })}
                        >
                          {fl.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'paths' && (
          <div className="ency-detail">
            {LEARNING_PATHS.map((path) => {
              const doneCount = path.lessons.filter((l) => completedLessons.includes(l.id)).length
              return (
                <div key={path.id} className="ency-box">
                  <div className="path-head">
                    <div>
                      <span className="eyebrow">{path.level} Course</span>
                      <h4 style={{ fontSize: 18, margin: '2px 0 4px', color: 'var(--ink)' }}>{path.title}</h4>
                      <p style={{ color: 'var(--soft)' }}>{path.description}</p>
                    </div>
                    <span className="ency-tag found">{doneCount} / {path.lessons.length} Done</span>
                  </div>
                  <div className="lesson-list">
                    {path.lessons.map((lesson, i) => {
                      const isDone = completedLessons.includes(lesson.id)
                      return (
                        <div key={lesson.id} className={`lesson-row ${isDone ? 'done' : ''}`}>
                          <div>
                            <strong>{i + 1}. {lesson.title}</strong>
                            <p>{lesson.summary}</p>
                            <small><b>Activity:</b> {lesson.takeaway}</small>
                          </div>
                          <div className="lesson-actions">
                            {lesson.actionPanel && (
                              <button className="chip" onClick={() => openPanel(lesson.actionPanel)}>
                                Open Module
                              </button>
                            )}
                            <button
                              className={`chip ${isDone ? 'on' : ''}`}
                              onClick={() => {
                                if (!isDone) {
                                  completeLesson(lesson.id)
                                  addToast('Lesson Completed', `${lesson.title} (+20 XP)`, 'success')
                                }
                              }}
                            >
                              {isDone ? '✓ Completed' : 'Mark Done (+20 XP)'}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'daily' && (
          <div className="ency-detail">
            <div className="daily-grid">
              <div className="ency-box">
                <span className="eyebrow">Flower of the Day</span>
                <h4 style={{ fontSize: 20, margin: '4px 0', color: 'var(--ink)' }}>{daily.flower.name}</h4>
                <p style={{ fontStyle: 'italic', color: 'var(--soft)' }}>{daily.flower.scientificName} · {daily.flower.family}</p>
                <p style={{ marginTop: 6 }}>{daily.flower.summary}</p>
                <button
                  className="pill"
                  style={{ marginTop: 10 }}
                  onClick={() => openPanel('encyclopedia', { selectedFlowerId: daily.flower.id })}
                >
                  Study Full Profile →
                </button>
              </div>

              <div className="ency-box">
                <span className="eyebrow">Botanical Word of the Day</span>
                <h4 style={{ fontSize: 20, margin: '4px 0', color: 'var(--ink)' }}>{daily.word.word}</h4>
                <p>{daily.word.meaning}</p>
              </div>

              <div className="ency-box">
                <span className="eyebrow">Nature Fact of the Day</span>
                <p style={{ marginTop: 6 }}>{daily.fact}</p>
              </div>

              <div className="ency-box">
                <span className="eyebrow">Plant Care Tip</span>
                <p style={{ marginTop: 6 }}>{daily.careTip}</p>
              </div>

              <div className="ency-box">
                <span className="eyebrow">Pollinator of the Day</span>
                <h4 style={{ fontSize: 18, margin: '4px 0', color: 'var(--ink)' }}>{daily.pollinatorName}</h4>
                <button className="chip" style={{ marginTop: 6 }} onClick={() => setTab('pollinators')}>
                  Explore Pollinators →
                </button>
              </div>

              <div className="ency-box">
                <span className="eyebrow">Environmental Awareness Tip</span>
                <p style={{ marginTop: 6 }}>{daily.ecoTip}</p>
              </div>
            </div>

            <div className="ency-box" style={{ borderColor: 'var(--accent)' }}>
              <span className="eyebrow">Daily Nature Challenge (+30 XP)</span>
              <p style={{ margin: '6px 0 10px', fontWeight: 600 }}>{daily.challenge}</p>
              <button
                className={`pill ${dailyDone ? 'active' : 'primary'}`}
                onClick={() => {
                  if (!dailyDone) {
                    completeDailyChallenge(daily.dayKey)
                    addToast('Daily Challenge Complete!', '+30 XP awarded', 'success')
                  }
                }}
              >
                {dailyDone ? '✓ Completed Today' : 'Complete Daily Challenge'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
