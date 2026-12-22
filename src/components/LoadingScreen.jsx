import { useEffect, useState } from 'react'
import { useValley } from '../store'

export default function LoadingScreen() {
  const sceneReady = useValley((s) => s.sceneReady)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (!sceneReady) return
    const t = setTimeout(() => setGone(true), 650)
    return () => clearTimeout(t)
  }, [sceneReady])

  if (gone) return null

  return (
    <div className={`loading-screen ${sceneReady ? 'done' : ''}`} aria-hidden={sceneReady}>
      <div className="loading-inner">
        <div className="loading-bloom" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>
        <h1>Bloom Valley</h1>
        <p>Cultivating 3D wildflowers, light &amp; atmosphere…</p>
      </div>
    </div>
  )
}
