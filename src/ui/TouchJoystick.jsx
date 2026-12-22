import { useRef, useState } from 'react'
import { live } from '../store'

export default function TouchJoystick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const origin = useRef(null)

  // Only show on touch-capable devices
  const hasTouch = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  if (!hasTouch) return null

  const update = (clientX, clientY) => {
    if (!origin.current) return
    const maxR = 34
    const dx = clientX - origin.current.x
    const dy = clientY - origin.current.y
    const dist = Math.hypot(dx, dy)
    const clamped = Math.min(dist, maxR)
    const ang = Math.atan2(dy, dx)
    const kx = Math.cos(ang) * clamped
    const ky = Math.sin(ang) * clamped
    setKnob({ x: kx, y: ky })
    live.joystick.x = kx / maxR
    live.joystick.y = -ky / maxR
  }

  const onStart = (e) => {
    const t = e.touches[0]
    const rect = e.currentTarget.getBoundingClientRect()
    origin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    update(t.clientX, t.clientY)
  }

  const onMove = (e) => {
    const t = e.touches[0]
    update(t.clientX, t.clientY)
  }

  const onEnd = () => {
    origin.current = null
    setKnob({ x: 0, y: 0 })
    live.joystick.x = 0
    live.joystick.y = 0
  }

  return (
    <div
      className="touch-joystick"
      onTouchStart={onStart}
      onTouchMove={onMove}
      onTouchEnd={onEnd}
      onTouchCancel={onEnd}
      aria-label="Movement joystick"
    >
      <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  )
}
