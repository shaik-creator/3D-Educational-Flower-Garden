import { WORLD_FLOWERS } from '../data/flowersData'
import { NATURE_TOPICS } from '../data/natureTopics'
import { LEARNING_PATHS } from '../data/learningPaths'
import { useValley } from '../store'

function getKnowledgeLevel(xp) {
  if (xp >= 400) return { title: 'Master Botanist', next: 600 }
  if (xp >= 220) return { title: 'Field Ecologist', next: 400 }
  if (xp >= 100) return { title: 'Garden Naturalist', next: 220 }
  if (xp >= 30) return { title: 'Budding Botanist', next: 100 }
  return { title: 'Seedling Explorer', next: 30 }
}

export default function DashboardModal() {
  const {
    activePanel, xp, discovered, recentlyViewed, favorites,
    completedTopics, completedLessons, quizAnswered, quizCorrect,
    closePanels, openPanel,
  } = useValley()

  if (activePanel !== 'dashboard') return null

  const totalLessons = LEARNING_PATHS.reduce((acc, p) => acc + p.lessons.length, 0)
  const level = getKnowledgeLevel(xp)
  const accuracy = quizAnswered > 0 ? Math.round((quizCorrect / quizAnswered) * 100) : 0

  const achievements = [
    { id: 'first_bloom', title: 'First Discovery', desc: 'Discover your first 3D flower', unlocked: discovered.length >= 1 },
    { id: 'meadow_scout', title: 'Meadow Scout', desc: 'Discover 5+ 3D garden species', unlocked: discovered.length >= 5 },
    { id: 'garden_master', title: 'Valley Botanist', desc: 'Discover all 11 3D garden species', unlocked: discovered.length >= 11 },
    { id: 'reader', title: 'Encyclopedia Scholar', desc: 'Study 10+ flower profiles', unlocked: recentlyViewed.length >= 10 },
    { id: 'eco_student', title: 'Ecology Student', desc: 'Complete 3+ Nature Center topics', unlocked: completedTopics.length >= 3 },
    { id: 'quiz_whiz', title: 'Botany Quiz Whiz', desc: 'Answer 10+ quiz questions', unlocked: quizAnswered >= 10 },
  ]

  // Recommend next incomplete lesson
  const nextLesson = LEARNING_PATHS.flatMap((p) => p.lessons).find((l) => !completedLessons.includes(l.id))

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Learning Dashboard">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Personal Learning Dashboard</h2>
            <p>Knowledge Level: <b>{level.title}</b> · {xp} XP (Next milestone: {level.next} XP)</p>
          </div>
          <button className="pill" onClick={closePanels}>Close</button>
        </div>

        <div className="ency-detail">
          <div className="ency-facts">
            <div><span>3D Flowers Discovered</span><strong>{discovered.length} / 11</strong></div>
            <div><span>Profiles Studied</span><strong>{recentlyViewed.length} / {WORLD_FLOWERS.length}</strong></div>
            <div><span>Nature Topics Done</span><strong>{completedTopics.length} / {NATURE_TOPICS.length}</strong></div>
            <div><span>Course Lessons Done</span><strong>{completedLessons.length} / {totalLessons}</strong></div>
            <div><span>Quiz Accuracy</span><strong>{quizAnswered > 0 ? `${accuracy}% (${quizCorrect}/${quizAnswered})` : 'No attempts yet'}</strong></div>
            <div><span>Favorite Species</span><strong>{favorites.length} saved</strong></div>
          </div>

          {nextLesson && (
            <div className="ency-box" style={{ borderColor: 'var(--accent)' }}>
              <span className="eyebrow">Recommended Next Lesson</span>
              <h4 style={{ fontSize: 17, margin: '4px 0', color: 'var(--ink)' }}>{nextLesson.title}</h4>
              <p>{nextLesson.summary}</p>
              <button
                className="pill primary"
                style={{ marginTop: 10 }}
                onClick={() => openPanel(nextLesson.actionPanel || 'learning')}
              >
                Continue Learning →
              </button>
            </div>
          )}

          <div className="ency-box">
            <h4>Earned Achievements ({achievements.filter((a) => a.unlocked).length}/{achievements.length})</h4>
            <div className="achieve-grid">
              {achievements.map((a) => (
                <div key={a.id} className={`achieve-card ${a.unlocked ? 'on' : ''}`}>
                  <strong>{a.unlocked ? '★ ' : '○ '}{a.title}</strong>
                  <small>{a.desc}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
