import { useState } from 'react'
import { GARDEN_SPECIES } from '../data/species/gardenSpecies'
import { getFlowerData } from '../data/flowersData'
import { live, useValley } from '../store'

const WEATHER_SUN = {
  sunny: 95,
  sunset: 70,
  cloudy: 55,
  foggy: 45,
  rainy: 35,
  snowy: 30,
  night: 15,
}

function stageLabel(g) {
  if (g >= 80) return 'Blooming'
  if (g >= 48) return 'Budding'
  if (g >= 20) return 'Sprout'
  return 'Seed'
}

export default function GardenLabModal() {
  const { activePanel, plantedFlowers, weather, closePanels, plantFlower, updatePlanted, addToast } = useValley()
  const [speciesId, setSpeciesId] = useState(GARDEN_SPECIES[0].id)

  if (activePanel !== 'gardening') return null

  const sunLevel = WEATHER_SUN[weather] ?? 80

  const handlePlant = () => {
    const px = live.player.x + Math.sin(live.player.yaw) * 1.1
    const pz = live.player.z + Math.cos(live.player.yaw) * 1.1
    plantFlower(speciesId, px, pz)
    const sp = getFlowerData(speciesId)
    addToast(`Planted ${sp?.name || speciesId}`, 'Water and simulate days to watch it bloom in 3D!', 'success')
  }

  const waterOne = (id) => {
    updatePlanted((list) =>
      list.map((p) => (p.id === id ? { ...p, water: Math.min(100, p.water + 25), health: Math.min(100, p.health + 6) } : p))
    )
  }

  const fertilizeOne = (id) => {
    updatePlanted((list) =>
      list.map((p) => (p.id === id ? { ...p, nutrients: Math.min(100, p.nutrients + 25), health: Math.min(100, p.health + 5) } : p))
    )
  }

  const relocateOne = (id) => {
    const px = live.player.x + Math.sin(live.player.yaw) * 1.1
    const pz = live.player.z + Math.cos(live.player.yaw) * 1.1
    updatePlanted((list) => list.map((p) => (p.id === id ? { ...p, x: px, z: pz } : p)))
    addToast('Flower Relocated', 'Moved to your current position in the 3D meadow.', 'info')
  }

  const removeOne = (id) => {
    updatePlanted((list) => list.filter((p) => p.id !== id))
  }

  const simulateDay = () => {
    const rainBonus = weather === 'rainy' ? 28 : 0
    updatePlanted((list) =>
      list.map((p) => {
        const nextWater = Math.max(0, Math.min(100, p.water - 18 + rainBonus))
        const nextNutr = Math.max(0, p.nutrients - 10)
        const thriving = nextWater >= 25 && nextNutr >= 20 && sunLevel >= 30
        const nextHealth = thriving ? Math.min(100, p.health + 8) : Math.max(15, p.health - 12)
        const nextGrowth = thriving ? Math.min(100, p.growth + 24) : Math.min(100, p.growth + 5)
        return { ...p, water: nextWater, nutrients: nextNutr, sunlight: sunLevel, health: nextHealth, growth: nextGrowth }
      })
    )
    addToast('Simulated 1 Growth Day', `Sunlight: ${sunLevel}% (${weather})`, 'info')
  }

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="Interactive Flower Gardening Lab">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Interactive Gardening Lab</h2>
            <p>Plant flowers in the 3D meadow, manage water &amp; nutrients, and observe growth stages</p>
          </div>
          <div className="ency-tabs">
            {plantedFlowers.length > 0 && (
              <button className="pill primary" onClick={simulateDay}>
                ☀ Simulate Growth Day
              </button>
            )}
            <button className="pill" onClick={closePanels}>Close</button>
          </div>
        </div>

        <div className="ency-box" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <label htmlFor="plant-species" style={{ fontSize: 13, fontWeight: 600 }}>Select Species:</label>
            <select
              id="plant-species"
              className="env-select"
              value={speciesId}
              onChange={(e) => setSpeciesId(e.target.value)}
            >
              {GARDEN_SPECIES.map((sp) => (
                <option key={sp.id} value={sp.id}>{sp.name} ({sp.scientificName})</option>
              ))}
            </select>
            <button className="pill primary" onClick={handlePlant}>+ Plant Here in 3D</button>
          </div>
          <small style={{ color: 'var(--soft)' }}>Current Weather Sun: <b>{sunLevel}%</b> ({weather})</small>
        </div>

        <div className="ency-detail">
          {plantedFlowers.length === 0 ? (
            <div className="ency-empty">
              You haven’t planted any flowers yet! Choose a species above and click <strong>+ Plant Here in 3D</strong>.
            </div>
          ) : (
            <div className="pollinator-grid">
              {plantedFlowers.map((p) => {
                const sp = getFlowerData(p.speciesId)
                return (
                  <div key={p.id} className="ency-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 15 }}>{sp?.name || p.speciesId}</strong>
                      <span className="ency-tag found">{stageLabel(p.growth)} ({p.growth}%)</span>
                    </div>
                    <div className="ency-facts" style={{ marginTop: 8, gridTemplateColumns: 'repeat(2, 1fr)' }}>
                      <div><span>Health</span><strong>{p.health}%</strong></div>
                      <div><span>Water</span><strong>{p.water}%</strong></div>
                      <div><span>Nutrients</span><strong>{p.nutrients}%</strong></div>
                      <div><span>Sunlight</span><strong>{p.sunlight}%</strong></div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      <button className="chip" onClick={() => waterOne(p.id)}>Water +25%</button>
                      <button className="chip" onClick={() => fertilizeOne(p.id)}>Fertilize +25%</button>
                      <button className="chip" onClick={() => relocateOne(p.id)}>Relocate Here</button>
                      <button className="chip" onClick={() => removeOne(p.id)}>Remove</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
