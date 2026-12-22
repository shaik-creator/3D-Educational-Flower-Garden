import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useValley } from '../store'
import { tod } from '../night/tod'
import { windUniforms } from '../shaders/wind'
import { setRainAmbience } from '../audio/ambience'

export const WEATHER_OPTIONS = [
  { id: 'sunny', label: 'Sunny' },
  { id: 'cloudy', label: 'Cloudy' },
  { id: 'rainy', label: 'Rainy' },
  { id: 'foggy', label: 'Foggy' },
  { id: 'snowy', label: 'Snowy' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'night', label: 'Night' },
]

const WEATHER_PRESETS = {
  sunny: { dusk: 0, night: 0, wind: 1.0, fogNear: 18, fogFar: 230, fogColor: '#e9c59a' },
  cloudy: { dusk: 0.15, night: 0.12, wind: 1.2, fogNear: 14, fogFar: 135, fogColor: '#b9c6d2' },
  rainy: { dusk: 0.1, night: 0.28, wind: 1.8, fogNear: 10, fogFar: 95, fogColor: '#8ba0b4' },
  foggy: { dusk: 0.05, night: 0.08, wind: 0.6, fogNear: 4, fogFar: 42, fogColor: '#d4dde3' },
  snowy: { dusk: 0.05, night: 0.18, wind: 0.85, fogNear: 10, fogFar: 90, fogColor: '#dce6ef' },
  sunset: { dusk: 1.0, night: 0.15, wind: 1.0, fogNear: 18, fogFar: 200, fogColor: '#e4967a' },
  night: { dusk: 0.0, night: 1.0, wind: 0.7, fogNear: 14, fogFar: 170, fogColor: '#1b2640' },
}

function Precipitation({ mode, count = 1400 }) {
  const ref = useRef()
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const speed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 44
      pos[i * 3 + 1] = Math.random() * 22
      pos[i * 3 + 2] = (Math.random() - 0.5) * 44
      speed[i] = 0.7 + Math.random() * 0.6
    }
    return { pos, speed }
  }, [count])

  useFrame(({ camera }, dtRaw) => {
    const pts = ref.current
    if (!pts) return
    const dt = Math.min(dtRaw, 0.05)
    const arr = pts.geometry.attributes.position.array
    const isRain = mode === 'rainy'
    const fallSpeed = isRain ? 18 : 2.3
    const driftX = isRain ? 1.8 : 0.65

    pts.position.set(camera.position.x, 0, camera.position.z)

    for (let i = 0; i < count; i++) {
      const ix = i * 3
      arr[ix] += driftX * dt * data.speed[i]
      arr[ix + 1] -= fallSpeed * dt * data.speed[i]
      if (arr[ix + 1] < 0) {
        arr[ix] = (Math.random() - 0.5) * 44
        arr[ix + 1] = 18 + Math.random() * 4
        arr[ix + 2] = (Math.random() - 0.5) * 44
      }
    }
    pts.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={data.pos} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        color={mode === 'rainy' ? '#cfe6ff' : '#ffffff'}
        size={mode === 'rainy' ? 0.12 : 0.18}
        transparent
        opacity={mode === 'rainy' ? 0.62 : 0.85}
        depthWrite={false}
      />
    </points>
  )
}

export default function WeatherSystem() {
  const weather = useValley((s) => s.weather)
  const { scene } = useThree()
  const targetColor = useMemo(() => new THREE.Color(), [])

  useEffect(() => {
    setRainAmbience(weather === 'rainy')
    return () => setRainAmbience(false)
  }, [weather])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const preset = WEATHER_PRESETS[weather] || WEATHER_PRESETS.sunny

    tod.uDusk.value = THREE.MathUtils.damp(tod.uDusk.value, preset.dusk, 2.2, dt)
    tod.uNight.value = THREE.MathUtils.damp(tod.uNight.value, preset.night, 2.2, dt)
    tod.uBloomT.value = weather === 'night' ? tod.uBloomT.value + dt : 0
    windUniforms.uWindStrength.value = THREE.MathUtils.damp(windUniforms.uWindStrength.value, preset.wind, 2.2, dt)

    if (scene.fog) {
      targetColor.set(preset.fogColor)
      scene.fog.color.lerp(targetColor, Math.min(1, dt * 2.2))
      scene.fog.near = THREE.MathUtils.damp(scene.fog.near, preset.fogNear, 2.2, dt)
      scene.fog.far = THREE.MathUtils.damp(scene.fog.far, preset.fogFar, 2.2, dt)
    }
  })

  if (weather === 'rainy' || weather === 'snowy') {
    return <Precipitation mode={weather} />
  }
  return null
}
