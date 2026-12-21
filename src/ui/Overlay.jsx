import { useEffect, useState } from 'react'
import { useValley } from '../store'
import { setAmbience } from '../audio/ambience'
import { SPECIES_KEYS } from '../flowers/geometry'
import { getFlowerData, getWikiUrl, fetchWikiSummary } from '../data/flowersData'
import EncyclopediaModal from './EncyclopediaModal'

const Icon = {
  soundOn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" /></svg>,
  soundOff: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" /></svg>,
  look: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" /><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" fill="none" /></svg>,
  book: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill="none" /><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" fill="none" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" /></svg>,
}

export default function Overlay() {
  const { started, moved, pointerLock, focus, touched, discovered, sound, set } = useValley()
  const toggleSound = () => { setAmbience(!sound); set({ sound: !sound }) }
  const toggleLook = () => {
    const canvas = document.querySelector('canvas')
    if (document.pointerLockElement === canvas) document.exitPointerLock?.()
    else canvas?.requestPointerLock?.()
  }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  const openGuide = (flowerId = null) => set({ encyclopediaOpen: true, selectedFlowerId: flowerId })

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

  return (
    <div className="ui">
      <header className="bar">
        <span className="brand">Where flowers dream<small>Walk, touch, or tap any flower to study botany</small></span>
        <nav>
          <span className="pill badge" title="Flower species discovered">
            <span>{discovered.length} / {SPECIES_KEYS.length} discovered</span>
          </span>
          <button className="pill" onClick={() => openGuide(null)} title="Open World Flower Encyclopedia">
            {Icon.book}<span>World Encyclopedia</span>
          </button>
          <button className="pill" onClick={toggleLook} aria-pressed={pointerLock} title="Lock mouse for 3rd-person look (L)">
            {Icon.look}<span>{pointerLock ? 'Unlock (Esc)' : 'Free Look (L)'}</span>
          </button>
          <button className="pill" onClick={toggleSound} aria-pressed={sound} title="Nature sounds">
            {sound ? Icon.soundOn : Icon.soundOff}<span>{sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button className="pill icon" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen">{Icon.full}</button>
        </nav>
      </header>

      <div className={`touch-toast ${touched && !focus ? 'on' : ''}`} aria-live="polite">
        {touched && (
          <>
            <div className="touch-top">
              <strong>{touchedData?.name || touched.name}</strong>
              {touchedData && <span className="touch-family">{touchedData.family}</span>}
            </div>
            <em>{touchedData?.latin || touched.latin}</em>
            {touchedData && <span className="touch-fact">{touchedData.region} · Tap flower to study</span>}
          </>
        )}
      </div>

      <div className={`scroll-hint ${started && !moved && !focus && !touched ? 'on' : ''}`}>
        <span>Drag or press L to rotate · WASD / Arrows to walk · Scroll to zoom · Tap a flower to study</span>
      </div>

      <div className={`focus-card ${focus ? 'on' : ''}`}>
        {focus && (
          <>
            <div className="focus-head">
              <div>
                <strong>{focusData?.name || focus.name}</strong>
                <em>{focusData?.latin || focus.latin}</em>
              </div>
              {focusData && <span className="focus-family">{focusData.family}</span>}
            </div>
            {focusData && (
              <div className="focus-body">
                {focusWiki?.thumb && (
                  <img className="focus-photo" src={focusWiki.thumb} alt={focusData.name} />
                )}
                <p className="focus-summary">{focusData.summary}</p>
                <div className="focus-meta">
                  <span><b>Origin:</b> {focusData.region}</span>
                  <span><b>Blooms:</b> {focusData.bloomSeason}</span>
                  <span><b>Pollinators:</b> {focusData.pollinators}</span>
                  <span><b>Uses:</b> {focusData.uses}</span>
                </div>
                <p className="focus-fun"><b>Did you know?</b> {focusData.funFact}</p>
              </div>
            )}
            <div className="focus-actions">
              <button className="pill" onClick={() => set({ focus: null })}>Back to 3rd person</button>
              {focusData && (
                <>
                  <button className="pill" onClick={() => openGuide(focusData.id)}>Encyclopedia</button>
                  <a
                    className="pill"
                    href={focusWiki?.url || getWikiUrl(focusData)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Wikipedia ↗
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <EncyclopediaModal />
    </div>
  )
}
