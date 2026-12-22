import { useValley } from '../store'

const CONTROLS = [
  ['W A S D / Arrow Keys', 'Walk through the meadow'],
  ['Shift', 'Sprint faster across the valley'],
  ['Space', 'Jump'],
  ['Mouse Drag', 'Orbit 3rd-person camera 360°'],
  ['L (or Free Look)', 'Lock mouse cursor for continuous look'],
  ['Scroll Wheel / Pinch', 'Zoom camera closer or farther'],
  ['Click / Tap a Flower', 'Zoom in and open its botanical study card'],
  ['H', 'Hide or show interface HUD'],
  ['Esc', 'Exit flower focus, modal, or mouse lock'],
]

export default function ControlsModal() {
  const { activePanel, closePanels, openPanel } = useValley()
  if (activePanel !== 'controls') return null

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Controls and Tutorial">
      <div className="modal-card controls-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>Controls &amp; Guide</h2>
            <p>Everything you need to navigate and study in 3D</p>
          </div>
          <button className="pill" onClick={closePanels}>Close</button>
        </div>

        <div className="controls-list">
          {CONTROLS.map(([key, desc]) => (
            <div key={key} className="control-row">
              <kbd>{key}</kbd>
              <span>{desc}</span>
            </div>
          ))}
        </div>

        <div className="modal-footer">
          <button className="pill" onClick={() => openPanel('welcome')}>Show Welcome Screen</button>
        </div>
      </div>
    </div>
  )
}
