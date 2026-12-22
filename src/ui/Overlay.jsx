import { useEffect, useRef, useState } from 'react'
import { useValley } from '../store'
import { setAmbience, setMasterVolume } from '../audio/ambience'
import { SPECIES_KEYS } from '../flowers/geometry'
import { getFlowerData, getWikiUrl, fetchWikiSummary } from '../data/flowersData'
import { WEATHER_OPTIONS } from '../weather/WeatherSystem'
import EncyclopediaModal from './EncyclopediaModal'
import AnatomyModal from './AnatomyModal'
import LifeCycleModal from './LifeCycleModal'
import LearningCenterModal from './LearningCenterModal'
import DashboardModal from './DashboardModal'
import PhotoStudioModal from './PhotoStudioModal'
import GardenLabModal from '../gardening/GardenLabModal'
import BotanistChatModal from './BotanistChatModal'
import TouchJoystick from './TouchJoystick'
import { Minimap, GardenMapModal } from '../map/GardenMap'
import WelcomeModal from './WelcomeModal'
import SettingsModal from './SettingsModal'
import ControlsModal from './ControlsModal'
import ToastContainer from './ToastContainer'

export default function Overlay() {
  const {
    started, moved, pointerLock, focus, touched, discovered, favorites,
    sound, masterVolume, muteAll, theme, hudHidden, activePanel,
    weather, cameraMode, showFlowerLabels, showScientificNames, showInfoCards,
    showMinimap, educationalHints, set, openPanel, closePanels, toggleFavorite,
  } = useValley()

  const [openMenu, setOpenMenu] = useState(null) // 'explore' | 'learn' | 'practice' | 'progress' | 'settings'
  const navRef = useRef(null)

  useEffect(() => {
    const onDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  const toggleSound = () => {
    setMasterVolume(muteAll ? 0 : masterVolume)
    setAmbience(!sound)
    set({ sound: !sound })
  }
  const toggleLook = () => {
    const canvas = document.querySelector('canvas')
    if (document.pointerLockElement === canvas) document.exitPointerLock?.()
    else canvas?.requestPointerLock?.()
  }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  const openGuide = (flowerId = null) => {
    setOpenMenu(null)
    openPanel('encyclopedia', { selectedFlowerId: flowerId })
  }
  const goPanel = (panel, extra = {}) => {
    setOpenMenu(null)
    openPanel(panel, extra)
  }

  const focusData = focus?.type ? getFlowerData(focus.type) : null
  const touchedData = touched?.type ? getFlowerData(touched.type) : null
  const [focusWiki, setFocusWiki] = useState(null)

  useEffect(() => {
    let cancelled = false
    setFocusWiki(null)
    if (!focusData?.wikiTitle) return
    fetchWikiSummary(focusData.wikiTitle).then((res) => {
      if (!cancelled) setFocusWiki(res)
    })
    return () => { cancelled = true }
  }, [focusData?.wikiTitle])

  if (hudHidden) {
    return (
      <div className="ui">
        <button className="pill hud-restore" onClick={() => set({ hudHidden: false })} title="Show interface (H)">
          Show HUD (H)
        </button>
        <ToastContainer />
      </div>
    )
  }

  return (
    <div className="ui">
      <header className="bar" ref={navRef}>
        <span className="brand">
          Bloom Valley
          <small>3D Virtual Botanical Garden · {discovered.length}/11 Discovered</small>
        </span>

        <nav className="nav-groups" aria-label="Primary navigation">
          {/* Explore */}
          <div className="nav-drop">
            <button className={`pill ${openMenu === 'explore' ? 'active' : ''}`} onClick={() => setOpenMenu((m) => (m === 'explore' ? null : 'explore'))}>
              Explore ▾
            </button>
            {openMenu === 'explore' && (
              <div className="drop-menu">
                <button onClick={() => { closePanels(); setOpenMenu(null) }}>Explore Garden</button>
                <button onClick={() => goPanel('map')}>Garden Map &amp; Zones (M)</button>
                <button onClick={() => goPanel('gardening')}>3D Gardening Lab</button>
                <button onClick={() => goPanel('photo')}>Photo Studio</button>
                <button onClick={() => { toggleLook(); setOpenMenu(null) }}>{pointerLock ? 'Unlock Mouse' : 'Free Look (L)'}</button>
                <div className="drop-sep" />
                <div className="drop-sub">
                  <span>Camera:</span>
                  <select value={cameraMode} onChange={(e) => set({ cameraMode: e.target.value })}>
                    <option value="third">3rd Person</option>
                    <option value="first">1st Person</option>
                    <option value="birdseye">Bird's-Eye</option>
                    <option value="free">Free Fly</option>
                  </select>
                </div>
                <div className="drop-sub">
                  <span>Weather:</span>
                  <select value={weather} onChange={(e) => set({ weather: e.target.value })}>
                    {WEATHER_OPTIONS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Learn */}
          <div className="nav-drop">
            <button className={`pill ${openMenu === 'learn' ? 'active' : ''}`} onClick={() => setOpenMenu((m) => (m === 'learn' ? null : 'learn'))}>
              Learn ▾
            </button>
            {openMenu === 'learn' && (
              <div className="drop-menu">
                <button onClick={() => openGuide(null)}>Flower Encyclopedia (60)</button>
                <button onClick={() => goPanel('learning')}>Nature Learning Center</button>
                <button onClick={() => goPanel('anatomy')}>Flower Anatomy Explorer</button>
                <button onClick={() => goPanel('lifecycle')}>Plant Life Cycle</button>
                <button onClick={() => goPanel('ai')}>Botanical AI Assistant</button>
              </div>
            )}
          </div>

          {/* Practice */}
          <div className="nav-drop">
            <button className={`pill ${openMenu === 'practice' ? 'active' : ''}`} onClick={() => setOpenMenu((m) => (m === 'practice' ? null : 'practice'))}>
              Practice ▾
            </button>
            {openMenu === 'practice' && (
              <div className="drop-menu">
                <button onClick={() => openGuide(null)}>Botany Quiz Center</button>
                <button onClick={() => goPanel('learning')}>Daily Nature Challenge</button>
              </div>
            )}
          </div>

          {/* My Progress */}
          <div className="nav-drop">
            <button className={`pill ${openMenu === 'progress' ? 'active' : ''}`} onClick={() => setOpenMenu((m) => (m === 'progress' ? null : 'progress'))}>
              My Progress ▾
            </button>
            {openMenu === 'progress' && (
              <div className="drop-menu">
                <button onClick={() => goPanel('dashboard')}>Learning Dashboard</button>
                <button onClick={() => openGuide(null)}>Discovered ({discovered.length}/{SPECIES_KEYS.length})</button>
                <button onClick={() => openGuide(null)}>Favorites ({favorites.length})</button>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="nav-drop">
            <button className={`pill ${openMenu === 'settings' ? 'active' : ''}`} onClick={() => setOpenMenu((m) => (m === 'settings' ? null : 'settings'))}>
              Settings ▾
            </button>
            {openMenu === 'settings' && (
              <div className="drop-menu drop-right">
                <button onClick={() => goPanel('settings')}>All Settings</button>
                <button onClick={() => goPanel('controls')}>Controls &amp; Help</button>
                <button onClick={() => { toggleSound(); setOpenMenu(null) }}>{sound ? 'Sound: On (Mute)' : 'Sound: Off (Enable)'}</button>
                <button onClick={() => { set({ theme: theme === 'dark' ? 'light' : 'dark' }); setOpenMenu(null) }}>
                  Theme: {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                </button>
                <button onClick={() => { set({ hudHidden: true }); setOpenMenu(null) }}>Hide HUD (H)</button>
                <button onClick={() => { toggleFull(); setOpenMenu(null) }}>Fullscreen</button>
              </div>
            )}
          </div>
        </nav>
      </header>

      {showMinimap && <Minimap />}

      {/* Smart Nearby Flower Identification Card */}
      <div className={`touch-toast ${showFlowerLabels && touched && !focus ? 'on' : ''}`} aria-live="polite">
        {touched && (
          <>
            <div className="touch-top">
              <strong>{touchedData?.name || touched.name}</strong>
              {touchedData && <span className="touch-family">{touchedData.family}</span>}
              <span className="touch-family">{discovered.includes(touched.type) ? '✓ Discovered' : 'New!'}</span>
            </div>
            {showScientificNames && <em>{touchedData?.scientificName || touched.latin}</em>}
            {touchedData && <span className="touch-fact">{touchedData.knowledge.facts[0]}</span>}
            {touchedData && (
              <button className="chip on" style={{ marginTop: 6, pointerEvents: 'auto' }} onClick={() => openGuide(touchedData.id)}>
                Learn More →
              </button>
            )}
          </>
        )}
      </div>

      {educationalHints && (
        <div className={`scroll-hint ${started && !moved && !focus && !touched && !activePanel ? 'on' : ''}`}>
          <span>Drag or press L to rotate · WASD / Arrows to walk · Scroll to zoom · Tap a flower to study</span>
        </div>
      )}

      {/* Selected Flower Botanical Study Card */}
      <div className={`focus-card ${showInfoCards && focus ? 'on' : ''}`}>
        {focus && (
          <>
            <div className="focus-head">
              <div>
                <strong>{focusData?.name || focus.name}</strong>
                {showScientificNames && <em>{focusData?.scientificName || focus.latin}</em>}
              </div>
              {focusData && <span className="focus-family">{focusData.family}</span>}
            </div>
            {focusData && (
              <div className="focus-body">
                {focusWiki?.thumb && <img className="focus-photo" src={focusWiki.thumb} alt={focusData.name} />}
                <p className="focus-summary">{focusData.summary}</p>
                <div className="focus-meta">
                  <span><b>Origin:</b> {focusData.region}</span>
                  <span><b>Blooms:</b> {focusData.botany.bloomSeason}</span>
                  <span><b>Pollinators:</b> {focusData.ecology.pollinators.join(', ')}</span>
                  <span><b>Safety:</b> {focusData.usesAndSafety.toxicityWarning.split('.')[0]}.</span>
                </div>
                <p className="focus-fun"><b>Did you know?</b> {focusData.knowledge.facts[0]}</p>
              </div>
            )}
            <div className="focus-actions">
              <button className="pill" onClick={() => set({ focus: null })}>Back to Garden</button>
              {focusData && (
                <>
                  <button className="pill primary" onClick={() => openGuide(focusData.id)}>Learn More</button>
                  <button className="pill" onClick={() => toggleFavorite(focusData.id)}>
                    {favorites.includes(focusData.id) ? '♥ Saved' : '♡ Favorite'}
                  </button>
                  <button className="pill" onClick={() => goPanel('anatomy')}>Anatomy</button>
                  <button className="pill" onClick={() => goPanel('lifecycle')}>Life Cycle</button>
                  <a className="pill" href={focusWiki?.url || getWikiUrl(focusData)} target="_blank" rel="noopener noreferrer">
                    Wikipedia ↗
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <WelcomeModal />
      <SettingsModal />
      <ControlsModal />
      <EncyclopediaModal />
      <AnatomyModal />
      <LifeCycleModal />
      <LearningCenterModal />
      <DashboardModal />
      <GardenMapModal />
      <PhotoStudioModal />
      <GardenLabModal />
      <BotanistChatModal />
      <TouchJoystick />
      <ToastContainer />
    </div>
  )
}
