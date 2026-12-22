import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import World from './World'
import Overlay from './ui/Overlay'
import ErrorBoundary from './components/ErrorBoundary'
import LoadingScreen from './components/LoadingScreen'
import { useValley } from './store'
import { REEL, CODE, SCENE_H } from './night/tod'
import { CodeEditor } from './night/CodeEditor'
import { ReelOverlay } from './night/Reel'

const FILTER_CSS = {
  none: 'none',
  golden: 'sepia(0.22) saturate(1.28) brightness(1.04)',
  cool: 'hue-rotate(12deg) saturate(1.1) contrast(1.04)',
  vintage: 'sepia(0.38) contrast(0.96) brightness(0.98)',
  bw: 'grayscale(1) contrast(1.14)',
}

export default function App() {
  const quality = useValley((s) => s.quality)
  const photoFilter = useValley((s) => s.photoFilter)
  const dprMax = quality === 'low' ? 1.25 : quality === 'ultra' ? 2 : 1.75

  return (
    <ErrorBoundary>
      <div
        style={{
          ...(CODE ? { position: 'fixed', left: 0, top: 0, width: '100%', height: SCENE_H } : { position: 'fixed', inset: 0 }),
          filter: REEL ? 'none' : (FILTER_CSS[photoFilter] || 'none'),
        }}
      >
        <Canvas
          frameloop={REEL ? 'never' : 'always'}
          shadows
          dpr={[1, dprMax]}
          gl={{ preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
          camera={{ fov: CODE ? 48 : 55, near: 0.05, far: 2000, position: [26, 46, 118] }}
        >
          <Suspense fallback={null}>
            <World quality={quality} />
          </Suspense>
        </Canvas>
      </div>
      {CODE && <><style>{'html,body,#root{background:#000 !important}'}</style><CodeEditor /></>}
      {REEL ? <ReelOverlay /> : <><LoadingScreen /><Overlay /></>}
    </ErrorBoundary>
  )
}
