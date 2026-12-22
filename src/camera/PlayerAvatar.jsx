import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { live, useValley } from '../store'

/**
 * Stylized 3rd-person player character standing in the flower garden.
 * Reads live.player (x, y, z, yaw, speed, vy, grounded) updated by CameraDirector.
 */
export default function PlayerAvatar() {
  const cameraMode = useValley((s) => s.cameraMode)
  const root = useRef()
  const body = useRef()
  const head = useRef()
  const armL = useRef()
  const armR = useRef()
  const legL = useRef()
  const legR = useRef()
  const skirt = useRef()
  const ribbon = useRef()
  const walkPhase = useRef(0)

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const p = live.player
    if (!root.current || !p) return

    root.current.position.set(p.x, p.y, p.z)
    root.current.rotation.y = p.yaw

    const speedNorm = THREE.MathUtils.clamp(p.speed / 5.5, 0, 1.4)
    const moving = speedNorm > 0.03
    if (moving) {
      walkPhase.current += dt * (4.8 + speedNorm * 4.5)
    }
    const ph = walkPhase.current
    const swing = moving ? Math.sin(ph) * (0.45 * Math.min(speedNorm, 1.15)) : 0
    const bob = moving ? Math.abs(Math.cos(ph)) * 0.045 * Math.min(speedNorm, 1) : Math.sin(live.time * 2.2) * 0.015

    if (body.current) {
      body.current.position.y = bob
      body.current.rotation.x = moving ? 0.08 * Math.min(speedNorm, 1) : 0
      body.current.rotation.z = moving ? Math.sin(ph) * 0.03 * Math.min(speedNorm, 1) : 0
    }

    if (legL.current && legR.current) {
      if (!p.grounded) {
        legL.current.rotation.x = THREE.MathUtils.damp(legL.current.rotation.x, 0.35, 10, dt)
        legR.current.rotation.x = THREE.MathUtils.damp(legR.current.rotation.x, -0.25, 10, dt)
      } else {
        legL.current.rotation.x = THREE.MathUtils.damp(legL.current.rotation.x, swing, 14, dt)
        legR.current.rotation.x = THREE.MathUtils.damp(legR.current.rotation.x, -swing, 14, dt)
      }
    }

    if (armL.current && armR.current) {
      const targetL = moving ? -swing * 0.85 : Math.sin(live.time * 1.6) * 0.04
      const targetR = moving ? swing * 0.85 : -Math.sin(live.time * 1.6) * 0.04
      armL.current.rotation.x = THREE.MathUtils.damp(armL.current.rotation.x, targetL, 14, dt)
      armR.current.rotation.x = THREE.MathUtils.damp(armR.current.rotation.x, targetR, 14, dt)
      armL.current.rotation.z = 0.14
      armR.current.rotation.z = -0.14
    }

    if (skirt.current) {
      skirt.current.rotation.x = moving ? -0.06 - Math.abs(Math.sin(ph)) * 0.05 : 0
    }

    if (head.current) {
      head.current.rotation.y = Math.sin(live.time * 0.7) * 0.04
      head.current.rotation.x = moving ? -0.04 : Math.sin(live.time * 1.4) * 0.025
    }

    if (ribbon.current) {
      ribbon.current.rotation.x = 0.25 + (moving ? 0.35 + Math.sin(ph * 2) * 0.12 : Math.sin(live.time * 2.5) * 0.06)
    }
  })

  return (
    <group ref={root} visible={cameraMode !== 'first'}>
      <group ref={body}>
        {/* Legs */}
        <group ref={legL} position={[-0.1, 0.52, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color="#f5d5c0" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.46, 0.03]} castShadow>
            <boxGeometry args={[0.09, 0.07, 0.15]} />
            <meshStandardMaterial color="#7b5244" roughness={0.8} />
          </mesh>
        </group>
        <group ref={legR} position={[0.1, 0.52, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color="#f5d5c0" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.46, 0.03]} castShadow>
            <boxGeometry args={[0.09, 0.07, 0.15]} />
            <meshStandardMaterial color="#7b5244" roughness={0.8} />
          </mesh>
        </group>

        {/* Flowing Dress / Skirt */}
        <mesh ref={skirt} position={[0, 0.66, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.31, 0.54, 18]} />
          <meshStandardMaterial color="#f9ece6" roughness={0.78} />
        </mesh>

        {/* Upper Torso / Bodice */}
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.145, 0.22, 8, 14]} />
          <meshStandardMaterial color="#e88ca5" roughness={0.72} />
        </mesh>

        {/* Waist Ribbon */}
        <mesh position={[0, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.155, 0.165, 0.06, 16]} />
          <meshStandardMaterial color="#d86888" roughness={0.65} />
        </mesh>

        {/* Arms */}
        <group ref={armL} position={[-0.2, 1.07, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.26, 6, 10]} />
            <meshStandardMaterial color="#f5d5c0" roughness={0.7} />
          </mesh>
          {/* Sleeve */}
          <mesh position={[0, -0.04, 0]} castShadow>
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshStandardMaterial color="#f9ece6" roughness={0.75} />
          </mesh>
        </group>
        <group ref={armR} position={[0.2, 1.07, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.26, 6, 10]} />
            <meshStandardMaterial color="#f5d5c0" roughness={0.7} />
          </mesh>
          {/* Sleeve */}
          <mesh position={[0, -0.04, 0]} castShadow>
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshStandardMaterial color="#f9ece6" roughness={0.75} />
          </mesh>
        </group>

        {/* Head & Hair */}
        <group ref={head} position={[0, 1.29, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.165, 16, 16]} />
            <meshStandardMaterial color="#f7d9c4" roughness={0.68} />
          </mesh>
          {/* Hair cap */}
          <mesh position={[0, 0.03, -0.02]} castShadow>
            <sphereGeometry args={[0.174, 16, 16]} />
            <meshStandardMaterial color="#4a3128" roughness={0.82} />
          </mesh>
          {/* Ponytail */}
          <group ref={ribbon} position={[0, 0.04, -0.17]}>
            <mesh position={[0, -0.11, -0.04]} castShadow>
              <capsuleGeometry args={[0.055, 0.16, 6, 10]} />
              <meshStandardMaterial color="#4a3128" roughness={0.82} />
            </mesh>
            {/* Hair flower / bow */}
            <mesh position={[0, 0.02, 0.01]} castShadow>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#ff9ab5" roughness={0.5} />
            </mesh>
          </group>
          {/* Small flower crown accent */}
          <mesh position={[0.11, 0.13, 0.08]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#ffd86b" roughness={0.5} />
          </mesh>
          <mesh position={[-0.1, 0.14, 0.07]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#ff8fb1" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
