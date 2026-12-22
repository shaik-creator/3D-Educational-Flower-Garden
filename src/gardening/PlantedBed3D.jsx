import { heightAt } from '../world/terrain'
import { getFlowerData } from '../data/flowersData'
import { useValley } from '../store'

function PlantedFlowerMesh({ item }) {
  const y = heightAt(item.x, item.z)
  const sp = getFlowerData(item.speciesId)
  const bloomColor = sp?.colors?.[0] || '#ff7fa8'
  const stage = item.growth >= 80 ? 3 : item.growth >= 48 ? 2 : item.growth >= 20 ? 1 : 0
  const scale = 0.55 + (item.growth / 100) * 0.75

  return (
    <group position={[item.x, y, item.z]} scale={scale}>
      {/* Soil mound */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.16, 0.22, 0.08, 12]} />
        <meshStandardMaterial color="#5c4033" roughness={0.95} />
      </mesh>

      {/* Sprout / Stem */}
      {stage >= 1 && (
        <>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.03, 0.48, 8]} />
            <meshStandardMaterial color={item.health < 45 ? '#8a8f4a' : '#3d8b40'} roughness={0.8} />
          </mesh>
          <mesh position={[-0.08, 0.22, 0]} rotation={[0, 0, 0.6]} castShadow>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#4ca64c" roughness={0.75} />
          </mesh>
          <mesh position={[0.08, 0.26, 0]} rotation={[0, 0, -0.6]} castShadow>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#4ca64c" roughness={0.75} />
          </mesh>
        </>
      )}

      {/* Bud */}
      {stage === 2 && (
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color={bloomColor} roughness={0.6} />
        </mesh>
      )}

      {/* Full Bloom */}
      {stage === 3 && (
        <group position={[0, 0.56, 0]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2
            return (
              <mesh key={i} position={[Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08]} castShadow>
                <sphereGeometry args={[0.07, 10, 10]} />
                <meshStandardMaterial color={bloomColor} roughness={0.5} />
              </mesh>
            )
          })}
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#ffd166" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  )
}

export default function PlantedBed3D() {
  const planted = useValley((s) => s.plantedFlowers)
  if (!planted.length) return null
  return (
    <group>
      {planted.map((item) => (
        <PlantedFlowerMesh key={item.id} item={item} />
      ))}
    </group>
  )
}
