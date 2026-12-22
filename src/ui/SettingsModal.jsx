import { useState } from 'react'
import { useValley } from '../store'
import { setAmbience, setMasterVolume } from '../audio/ambience'

const TABS = [
  { id: 'display', label: 'Display' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'movement', label: 'Movement' },
  { id: 'audio', label: 'Audio' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'learning', label: 'Learning' },
]

const QUALITY_OPTIONS = [
  { id: 'low', label: 'Low', desc: 'Best battery & integrated GPUs' },
  { id: 'medium', label: 'Medium', desc: 'Balanced visuals & framerate' },
  { id: 'high', label: 'High', desc: 'Rich shadows & depth of field' },
  { id: 'ultra', label: 'Ultra', desc: 'Maximum density & detail' },
]

export default function SettingsModal() {
  const s = useValley()
  const [tab, setTab] = useState('display')
  const [confirmReset, setConfirmReset] = useState(false)

  if (s.activePanel !== 'settings') return null

  return (
    <div className="modal-backdrop" onClick={s.closePanels} role="dialog" aria-modal="true" aria-label="Settings">
      <div className="ency-modal settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Centralized Settings</h2>
            <p>Preferences save automatically to your browser</p>
          </div>
          <button className="pill" onClick={s.closePanels}>Close</button>
        </div>

        <div className="detail-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`chip ${tab === t.id ? 'on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="ency-detail">
          {tab === 'display' && (
            <div className="tab-panel">
              <div className="settings-section">
                <label className="setting-label">Interface Theme</label>
                <div className="seg-group">
                  <button className={`chip ${s.theme === 'dark' ? 'on' : ''}`} onClick={() => s.set({ theme: 'dark' })}>
                    Dark Botanical
                  </button>
                  <button className={`chip ${s.theme === 'light' ? 'on' : ''}`} onClick={() => s.set({ theme: 'light' })}>
                    Light Meadow
                  </button>
                </div>
              </div>

              <label className="toggle-row">
                <span><strong>Show Nearby Flower Labels</strong><small>Display flower name toast when walking near blooms</small></span>
                <input type="checkbox" checked={s.showFlowerLabels} onChange={(e) => s.set({ showFlowerLabels: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Show Scientific Names</strong><small>Include Latin binomials on labels and cards</small></span>
                <input type="checkbox" checked={s.showScientificNames} onChange={(e) => s.set({ showScientificNames: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Show Information Cards</strong><small>Open study card when clicking a flower in 3D</small></span>
                <input type="checkbox" checked={s.showInfoCards} onChange={(e) => s.set({ showInfoCards: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Show Minimap</strong><small>Corner radar map showing path and player position</small></span>
                <input type="checkbox" checked={s.showMinimap} onChange={(e) => s.set({ showMinimap: e.target.checked })} />
              </label>
              <div className="modal-actions">
                <button
                  className="pill"
                  onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}
                >
                  Toggle Fullscreen
                </button>
                <button className="pill" onClick={() => { s.closePanels(); s.set({ hudHidden: true }) }}>
                  Distraction-Free Mode (Hide HUD)
                </button>
              </div>
            </div>
          )}

          {tab === 'graphics' && (
            <div className="tab-panel">
              <label className="setting-label">Graphics Quality Preset</label>
              <div className="quality-grid">
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    className={`quality-opt ${s.quality === opt.id ? 'on' : ''}`}
                    onClick={() => s.set({ quality: opt.id })}
                  >
                    <strong>{opt.label}</strong>
                    <span>{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'movement' && (
            <div className="tab-panel">
              <div className="slider-row">
                <div><label htmlFor="set-speed">Walking Speed</label><span>{s.moveSpeed.toFixed(1)}×</span></div>
                <input id="set-speed" type="range" min="0.5" max="1.8" step="0.1" value={s.moveSpeed} onChange={(e) => s.set({ moveSpeed: Number(e.target.value) })} />
              </div>
              <div className="slider-row">
                <div><label htmlFor="set-sens">Camera Sensitivity</label><span>{s.cameraSensitivity.toFixed(1)}×</span></div>
                <input id="set-sens" type="range" min="0.5" max="2.0" step="0.1" value={s.cameraSensitivity} onChange={(e) => s.set({ cameraSensitivity: Number(e.target.value) })} />
              </div>
              <div className="settings-section">
                <label className="setting-label">Camera Mode</label>
                <div className="ency-filters">
                  {[['third', '3rd Person'], ['first', '1st Person'], ['birdseye', "Bird's-Eye"], ['free', 'Free Fly']].map(([id, lbl]) => (
                    <button key={id} className={`chip ${s.cameraMode === id ? 'on' : ''}`} onClick={() => s.set({ cameraMode: id })}>
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'audio' && (
            <div className="tab-panel">
              <div className="slider-row">
                <div><label htmlFor="set-vol">Master Volume</label><span>{Math.round(s.masterVolume * 100)}%</span></div>
                <input
                  id="set-vol"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={s.masterVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setMasterVolume(s.muteAll ? 0 : v)
                    s.set({ masterVolume: v })
                  }}
                />
              </div>
              <label className="toggle-row">
                <span><strong>Nature &amp; Bird Ambience</strong><small>Wind, rustling leaves, birdsong, and rain when rainy</small></span>
                <input
                  type="checkbox"
                  checked={s.sound}
                  onChange={(e) => {
                    const on = e.target.checked
                    setMasterVolume(s.muteAll ? 0 : s.masterVolume)
                    setAmbience(on)
                    s.set({ sound: on })
                  }}
                />
              </label>
              <label className="toggle-row">
                <span><strong>Mute All Audio</strong><small>Silence all ambient and weather audio</small></span>
                <input
                  type="checkbox"
                  checked={s.muteAll}
                  onChange={(e) => {
                    const muted = e.target.checked
                    setMasterVolume(muted ? 0 : s.masterVolume)
                    s.set({ muteAll: muted })
                  }}
                />
              </label>
            </div>
          )}

          {tab === 'accessibility' && (
            <div className="tab-panel">
              <label className="toggle-row">
                <span><strong>Reduced Motion</strong><small>Softens UI transitions and animations</small></span>
                <input type="checkbox" checked={s.reducedMotion} onChange={(e) => s.set({ reducedMotion: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Larger Text</strong><small>Increases UI font size for easier reading</small></span>
                <input type="checkbox" checked={s.largerText} onChange={(e) => s.set({ largerText: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>High Contrast</strong><small>Strengthens borders and backgrounds on panels</small></span>
                <input type="checkbox" checked={s.highContrast} onChange={(e) => s.set({ highContrast: e.target.checked })} />
              </label>
            </div>
          )}

          {tab === 'learning' && (
            <div className="tab-panel">
              <div className="settings-section">
                <label className="setting-label">Preferred Learning Level</label>
                <div className="seg-group">
                  {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                    <button key={lvl} className={`chip ${s.learningLevel === lvl ? 'on' : ''}`} onClick={() => s.set({ learningLevel: lvl })}>
                      {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="toggle-row">
                <span><strong>Automatic Flower Info</strong><small>Identify flowers automatically as you walk near them</small></span>
                <input type="checkbox" checked={s.autoFlowerInfo} onChange={(e) => s.set({ autoFlowerInfo: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Discovery Notifications</strong><small>Show toast alerts when discovering a new species</small></span>
                <input type="checkbox" checked={s.discoveryNotifications} onChange={(e) => s.set({ discoveryNotifications: e.target.checked })} />
              </label>
              <label className="toggle-row">
                <span><strong>Educational Control Hints</strong><small>Show helpful navigation tips at the bottom of screen</small></span>
                <input type="checkbox" checked={s.educationalHints} onChange={(e) => s.set({ educationalHints: e.target.checked })} />
              </label>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--glass-line)', paddingTop: 12 }}>
          {!confirmReset ? (
            <button className="pill" onClick={() => setConfirmReset(true)}>Reset to Defaults</button>
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, color: 'var(--soft)' }}>Reset all settings?</span>
              <button
                className="pill primary"
                onClick={() => {
                  s.resetPreferences()
                  setConfirmReset(false)
                  s.addToast('Settings Reset', 'All preferences restored to defaults.', 'info')
                }}
              >
                Confirm Reset
              </button>
              <button className="pill" onClick={() => setConfirmReset(false)}>Cancel</button>
            </div>
          )}
          <button className="pill" onClick={() => s.openPanel('controls')}>Controls &amp; Help</button>
        </div>
      </div>
    </div>
  )
}
