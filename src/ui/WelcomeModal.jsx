import { useValley } from '../store'
import { setAmbience, setMasterVolume } from '../audio/ambience'

export default function WelcomeModal() {
  const { activePanel, masterVolume, set, closePanels, openPanel } = useValley()
  if (activePanel !== 'welcome') return null

  const start = (withSound) => {
    if (withSound) {
      setMasterVolume(masterVolume)
      setAmbience(true)
      set({ sound: true, welcomeSeen: true })
    } else {
      set({ welcomeSeen: true })
    }
    closePanels()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Welcome to Bloom Valley">
      <div className="modal-card welcome-card" onClick={(e) => e.stopPropagation()}>
        <span className="eyebrow">Virtual Botanical Garden &amp; Study Experience</span>
        <h2>Welcome to Bloom Valley</h2>
        <p className="modal-lead">
          Wander freely in 3rd-person through a living 3D meadow. Walk up to flowers or tap them to study their
          botanical families, native habitats, real photographs, and test yourself in the study quiz.
        </p>

        <div className="welcome-highlights">
          <div>
            <strong>Explore in 3D</strong>
            <span>Drag mouse (or press L) to orbit 360° · WASD / Arrows to walk</span>
          </div>
          <div>
            <strong>Learn Botany</strong>
            <span>11 living species with scientific names, uses &amp; Wikipedia links</span>
          </div>
          <div>
            <strong>Study Quiz</strong>
            <span>Track discovered species and test your botanical knowledge</span>
          </div>
        </div>

        <div className="modal-actions">
          <button className="pill primary" onClick={() => start(true)}>
            Start Exploring (with Sound)
          </button>
          <button className="pill" onClick={() => start(false)}>
            Enter Silently
          </button>
          <button className="pill" onClick={() => { set({ welcomeSeen: true }); openPanel('controls') }}>
            View Controls
          </button>
        </div>
      </div>
    </div>
  )
}
