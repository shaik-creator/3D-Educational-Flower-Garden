import { useMemo } from 'react'
import * as THREE from 'three'
import { PATH, heightAt } from '../world/terrain'
import { GARDEN_ZONES } from '../map/GardenMap'

function makeSignTexture(title, subtitle) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 192
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#2a1f18'
  ctx.fillRect(0, 0, 512, 192)
  ctx.strokeStyle = '#d4a373'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 492, 172)

  ctx.fillStyle = '#ffd98a'
  ctx.font = 'bold 34px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(title, 256, 76)

  ctx.fillStyle = '#e6efe9'
  ctx.font = '21px sans-serif'
  ctx.fillText(subtitle, 256, 128)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function ZoneSign({ zone }) {
  const tex = useMemo(() => makeSignTexture(zone.name, zone.speciesHint || 'Botanical Zone'), [zone.name, zone.speciesHint])
  const x = zone.x + 1.5
  const z = zone.z - 1.2
  const y = heightAt(x, z)

  return (
    <group position={[x, y, z]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 1.1, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[1.35, 0.52, 0.07]} />
        <meshStandardMaterial map={tex} roughness={0.75} />
      </mesh>
    </group>
  )
}

export default function GardenSigns() {
  const pavers = useMemo(() => {
    const pts = PATH.getSpacedPoints(110)
    const geo = new THREE.CylinderGeometry(0.32, 0.36, 0.05, 9)
    const mat = new THREE.MeshStandardMaterial({ color: '#9c9588', roughness: 0.92 })
    const mesh = new THREE.InstancedMesh(geo, mat, pts.length)
    const dummy = new THREE.Object3D()
    pts.forEach((p, i) => {
      const ox = (i % 2 === 0 ? 0.14 : -0.14)
      const y = heightAt(p.x + ox, p.z)
      dummy.position.set(p.x + ox, y + 0.01, p.z)
      dummy.rotation.set(0, i * 0.7, 0)
      dummy.scale.set(0.9 + (i % 3) * 0.12, 1, 0.75 + (i % 2) * 0.15)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.receiveShadow = true
    return mesh
  }, [])

  return (
    <group>
      <primitive object={pavers} />
      {GARDEN_ZONES.map((z) => (
        <ZoneSign key={z.id} zone={z} />
      ))}
    </group>
  )
}
