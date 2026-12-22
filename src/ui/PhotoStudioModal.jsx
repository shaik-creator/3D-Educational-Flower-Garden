import { useValley } from '../store'

const FILTERS = [
  { id: 'none', label: 'Natural', css: 'none' },
  { id: 'golden', label: 'Golden Hour', css: 'sepia(0.22) saturate(1.28) brightness(1.04)' },
  { id: 'cool', label: 'Cool Botanical', css: 'hue-rotate(12deg) saturate(1.1) contrast(1.04)' },
  { id: 'vintage', label: 'Vintage Film', css: 'sepia(0.38) contrast(0.96) brightness(0.98)' },
  { id: 'bw', label: 'Monochrome', css: 'grayscale(1) contrast(1.14)' },
]

export default function PhotoStudioModal() {
  const { activePanel, fov, photoFilter, set, closePanels, addToast } = useValley()
  if (activePanel !== 'photo') return null

  const captureScreenshot = () => {
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    try {
      const out = document.createElement('canvas')
      out.width = canvas.width
      out.height = canvas.height
      const ctx = out.getContext('2d')
      const filterObj = FILTERS.find((f) => f.id === photoFilter)
      if (ctx && filterObj && filterObj.css !== 'none') {
        ctx.filter = filterObj.css
      }
      ctx?.drawImage(canvas, 0, 0)
      const url = out.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = url
      a.download = `bloom-valley-${Date.now()}.png`
      a.click()
      addToast('Screenshot Captured!', 'Saved PNG to your downloads folder.', 'success')
    } catch {
      addToast('Capture failed', 'Unable to export canvas screenshot.', 'info')
    }
  }

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Photo Studio">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>In-Game Photo Studio</h2>
            <p>Adjust lens FOV, apply color filters, and download screenshots</p>
          </div>
          <button className="pill" onClick={closePanels}>Close</button>
        </div>

        <div className="slider-row">
          <div>
            <label htmlFor="photo-fov">Camera Field of View (FOV)</label>
            <span>{fov}°</span>
          </div>
          <input
            id="photo-fov"
            type="range"
            min="30"
            max="85"
            step="1"
            value={fov}
            onChange={(e) => set({ fov: Number(e.target.value) })}
          />
        </div>

        <div className="settings-section">
          <label className="setting-label">Color Filter</label>
          <div className="ency-filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`chip ${photoFilter === f.id ? 'on' : ''}`}
                onClick={() => set({ photoFilter: f.id })}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button className="pill primary" onClick={captureScreenshot}>
            Capture &amp; Download PNG
          </button>
          <button className="pill" onClick={() => { closePanels(); set({ hudHidden: true }) }}>
            Hide Interface (H)
          </button>
          <button className="pill" onClick={() => set({ fov: 55, photoFilter: 'none' })}>
            Reset Lens
          </button>
        </div>
      </div>
    </div>
  )
}
