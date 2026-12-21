import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { PATH, heightAt, distToPathFast } from '../world/terrain'
import { useValley, live } from '../store'
import { windUniforms } from '../shaders/wind'
import { SPECIES } from '../flowers/geometry'
import PlayerAvatar from './PlayerAvatar'

const damp = THREE.MathUtils.damp

function dampAngle(current, target, lambda, dt) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return current + diff * (1 - Math.exp(-lambda * dt))
}

/**
 * 3rd-person game camera & character controller:
 *  - Drag mouse (or toggle Mouse Lock / press L) to orbit 360° around the character
 *  - Scroll wheel (or pinch) to zoom camera distance in/out
 *  - WASD / Arrow keys to walk, Shift to sprint, Space to jump
 *  - Click any flower to fly in and inspect it; Esc / click / move to return
 */
export default function CameraDirector() {
  const { camera, gl } = useThree()
  const focus = useValley((s) => s.focus)

  const s = useMemo(() => {
    const start = PATH.getPointAt(0)
    const sy = heightAt(start.x, start.z)
    live.player.x = start.x
    live.player.y = sy
    live.player.z = start.z
    live.player.yaw = Math.PI
    live.player.speed = 0
    live.player.vy = 0
    live.player.grounded = true

    return {
      intro: 0,
      yaw: 0,
      pitch: 0.28,
      yawT: 0,
      pitchT: 0.28,
      dist: 4.4,
      distT: 4.4,
      f: 0,
      drag: null,
      moved: 0,
      pointerT: 0,
      touchCheckT: 0,
      lastTouchTime: -10,
      lastTouchType: null,
      hasMoved: false,
      keys: new Set(),
      pos: new THREE.Vector3(start.x, sy + 5, start.z + 14),
      look: new THREE.Vector3(start.x, sy + 1, start.z),
      focusPos: new THREE.Vector3(),
      focusLook: new THREE.Vector3(),
    }
  }, [])

  const tmp = useMemo(
    () => ({
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      q: new THREE.Vector3(),
    }),
    []
  )
  const introTween = useRef()
  const fTween = useRef()

  const skipIntro = () => {
    if (s.intro < 1) {
      introTween.current?.kill()
      s.intro = 1
      useValley.getState().set({ started: true })
    }
  }

  const markMoved = () => {
    if (!s.hasMoved) {
      s.hasMoved = true
      useValley.getState().set({ moved: true })
    }
  }

  const reportTouched = (type) => {
    const sp = SPECIES[type]
    if (!sp) return
    s.lastTouchTime = live.time
    if (s.lastTouchType === type && useValley.getState().touched?.type === type) return
    s.lastTouchType = type
    const st = useValley.getState()
    const discovered = st.discovered.includes(type) ? st.discovered : [...st.discovered, type]
    st.set({ touched: { type, name: sp.name, latin: sp.latin }, discovered })
  }

  // Intro glide into 3rd-person view
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.has('p')) {
      const p0 = PATH.getPointAt(THREE.MathUtils.clamp(Number(q.get('p')) || 0, 0, 1))
      live.player.x = p0.x
      live.player.z = p0.z
      live.player.y = heightAt(p0.x, p0.z)
      s.intro = 1
      useValley.getState().set({ started: true })
      return
    }
    introTween.current = gsap.to(s, {
      intro: 1,
      duration: 3.2,
      ease: 'power2.inOut',
      delay: 0.3,
      onComplete: () => useValley.getState().set({ started: true }),
    })
    return () => introTween.current?.kill()
  }, [])

  // Focus in / out on a clicked flower
  useEffect(() => {
    fTween.current?.kill()
    if (focus) {
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.()
      }
      const h = focus.position
      const dir = tmp.a.set(camera.position.x - h.x, 0, camera.position.z - h.z).normalize()
      s.focusLook.set(h.x, h.y + 0.02, h.z)
      s.focusPos.set(h.x + dir.x * 0.75, h.y + 0.3, h.z + dir.z * 0.75)
      fTween.current = gsap.to(s, { f: 1, duration: 1.5, ease: 'power3.inOut' })
    } else {
      fTween.current = gsap.to(s, { f: 0, duration: 1.2, ease: 'power3.inOut' })
    }
  }, [focus])

  // Input handlers (mouse orbit, pointer lock, wheel zoom, WASD/Arrows, touch, flower click)
  useEffect(() => {
    const el = gl.domElement
    const leaveFocus = () => useValley.getState().focus && useValley.getState().set({ focus: null })

    const onWheel = (e) => {
      e.preventDefault()
      skipIntro()
      leaveFocus()
      s.distT = THREE.MathUtils.clamp(s.distT + e.deltaY * 0.004, 2.0, 14.0)
    }

    const pointerToRay = (e) => {
      const r = el.getBoundingClientRect()
      tmp.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      tmp.ray.setFromCamera(tmp.ndc, camera)
      return tmp.ray.ray
    }

    const groundHit = (ray) => {
      let prev = 0
      for (let t = 0.5; t < 90; t += t < 10 ? 0.15 : 0.6) {
        ray.at(t, tmp.q)
        if (tmp.q.y < heightAt(tmp.q.x, tmp.q.z) + 0.35) {
          ray.at((t + prev) / 2, tmp.q)
          return tmp.q
        }
        prev = t
      }
      return null
    }

    const nearestFlower = (ray) => {
      let best = null
      let bd = 1e9
      for (const h of live.flowerHeads) {
        tmp.b.set(h.x - camera.position.x, h.y - camera.position.y, h.z - camera.position.z)
        const along = tmp.b.dot(ray.direction)
        if (along < 0.3 || along > 22) continue
        const perp = Math.sqrt(Math.max(0, tmp.b.lengthSq() - along * along))
        const tol = 0.06 + 0.1 * h.s + along * 0.004
        if (perp < tol && along < bd) {
          bd = along
          best = h
        }
      }
      return best
    }

    const onDown = (e) => {
      if (document.pointerLockElement === el) return
      s.drag = { x: e.clientX, y: e.clientY, yaw: s.yawT, pitch: s.pitchT }
      s.moved = 0
      el.setPointerCapture?.(e.pointerId)
    }

    const onMove = (e) => {
      if (document.pointerLockElement === el) {
        skipIntro()
        markMoved()
        s.yawT -= e.movementX * 0.0032
        s.pitchT = THREE.MathUtils.clamp(s.pitchT + e.movementY * 0.0028, -0.1, 1.15)
        return
      }
      if (s.drag) {
        const dx = e.clientX - s.drag.x
        const dy = e.clientY - s.drag.y
        s.moved = Math.max(s.moved, Math.hypot(dx, dy))
        if (s.moved > 3) {
          skipIntro()
          markMoved()
        }
        s.yawT = s.drag.yaw - dx * 0.0055
        s.pitchT = THREE.MathUtils.clamp(s.drag.pitch + dy * 0.0045, -0.1, 1.15)
        el.style.cursor = 'grabbing'
        return
      }
      const hit = groundHit(pointerToRay(e))
      if (hit) {
        windUniforms.uPointer.value.copy(hit)
        s.pointerT = live.time
      }
      const hovered = nearestFlower(pointerToRay(e))
      if (hovered) reportTouched(hovered.type)
      el.style.cursor = hovered ? 'pointer' : 'grab'
    }

    const onUp = (e) => {
      if (document.pointerLockElement === el) return
      const wasClick = s.drag && s.moved < 6
      s.drag = null
      el.style.cursor = 'grab'
      if (!wasClick || s.intro < 0.98) return
      const h = nearestFlower(pointerToRay(e))
      if (h) {
        const sp = SPECIES[h.type]
        useValley.getState().set({ focus: { type: h.type, name: sp.name, latin: sp.latin, position: { x: h.x, y: h.y, z: h.z }, id: Math.random() } })
      } else {
        leaveFocus()
      }
    }

    const onContext = (e) => e.preventDefault()

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === el
      useValley.getState().set({ pointerLock: locked })
      if (locked) {
        skipIntro()
        markMoved()
        leaveFocus()
      }
    }

    const onKeyDown = (e) => {
      if (useValley.getState().encyclopediaOpen) {
        if (e.code === 'Escape') useValley.getState().set({ encyclopediaOpen: false })
        return
      }
      const code = e.code
      if (code === 'Escape') leaveFocus()
      if (code === 'KeyL') {
        if (document.pointerLockElement === el) document.exitPointerLock?.()
        else el.requestPointerLock?.()
        return
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'].includes(code)) {
        if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault()
        s.keys.add(code)
        skipIntro()
        markMoved()
        leaveFocus()
      }
    }

    const onKeyUp = (e) => {
      s.keys.delete(e.code)
    }

    const onBlur = () => s.keys.clear()

    let pinchDist = null
    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
      }
    }
    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchDist !== null) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
        s.distT = THREE.MathUtils.clamp(s.distT - (d - pinchDist) * 0.02, 2.0, 14.0)
        pinchDist = d
      }
    }

    el.style.cursor = 'grab'
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('contextmenu', onContext)
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('pointerlockchange', onPointerLockChange)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('contextmenu', onContext)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('pointerlockchange', onPointerLockChange)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [camera, gl])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const t = live.time
    const pl = live.player

    // Smooth camera orbit & zoom
    s.yaw = damp(s.yaw, s.yawT, 12, dt)
    s.pitch = damp(s.pitch, s.pitchT, 12, dt)
    s.dist = damp(s.dist, s.distT, 10, dt)

    // Character movement relative to camera yaw
    let moveF = 0
    let moveR = 0
    if (s.keys.has('KeyW') || s.keys.has('ArrowUp')) moveF += 1
    if (s.keys.has('KeyS') || s.keys.has('ArrowDown')) moveF -= 1
    if (s.keys.has('KeyD') || s.keys.has('ArrowRight')) moveR += 1
    if (s.keys.has('KeyA') || s.keys.has('ArrowLeft')) moveR -= 1

    const sprint = s.keys.has('ShiftLeft') || s.keys.has('ShiftRight')
    const maxSpeed = sprint ? 7.2 : 4.0

    let vx = 0
    let vz = 0
    if (moveF !== 0 || moveR !== 0) {
      const len = Math.hypot(moveF, moveR)
      const nf = moveF / len
      const nr = moveR / len
      const sinY = Math.sin(s.yaw)
      const cosY = Math.cos(s.yaw)
      // forward = (-sinY, -cosY), right = (cosY, -sinY)
      const dx = -sinY * nf + cosY * nr
      const dz = -cosY * nf - sinY * nr
      vx = dx * maxSpeed
      vz = dz * maxSpeed
      const targetYaw = Math.atan2(dx, dz)
      pl.yaw = dampAngle(pl.yaw, targetYaw, 12, dt)
    }

    pl.speed = damp(pl.speed, Math.hypot(vx, vz), 12, dt)

    // Apply horizontal movement & keep player inside the lush flower valley
    const nextX = pl.x + vx * dt
    const nextZ = THREE.MathUtils.clamp(pl.z + vz * dt, -92, 42)
    if (distToPathFast(nextX, nextZ) < 40) {
      pl.x = nextX
      pl.z = nextZ
    } else if (distToPathFast(nextX, pl.z) < 40) {
      pl.x = nextX
    } else if (distToPathFast(pl.x, nextZ) < 40) {
      pl.z = nextZ
    }

    // Jump & terrain height following
    const groundY = heightAt(pl.x, pl.z)
    if (s.keys.has('Space') && pl.grounded) {
      pl.vy = 5.4
      pl.grounded = false
    }
    pl.vy -= 15.0 * dt
    pl.y += pl.vy * dt
    if (pl.y <= groundY) {
      pl.y = groundY
      pl.vy = 0
      pl.grounded = true
    }

    // Gently part flowers around the player when mouse isn't hovering elsewhere
    if (t - s.pointerT > 1.2) {
      windUniforms.uPointer.value.set(pl.x, pl.y + 0.5, pl.z)
      windUniforms.uPointerOn.value = damp(windUniforms.uPointerOn.value, 0.75, 4, dt)
    } else {
      windUniforms.uPointerOn.value = damp(windUniforms.uPointerOn.value, 1, 5, dt)
    }

    // Detect flower touched by the player character (throttled to ~10 Hz)
    if (t - s.touchCheckT > 0.1) {
      s.touchCheckT = t
      let best = null
      let bestD2 = 0.78 * 0.78
      const heads = live.flowerHeads
      for (let i = 0; i < heads.length; i++) {
        const h = heads[i]
        const dx = h.x - pl.x
        const dz = h.z - pl.z
        const d2 = dx * dx + dz * dz
        if (d2 < bestD2 && Math.abs(h.y - (pl.y + 0.65)) < 1.2) {
          bestD2 = d2
          best = h
        }
      }
      if (best) {
        reportTouched(best.type)
      } else if (t - s.lastTouchTime > 2.4 && useValley.getState().touched) {
        s.lastTouchType = null
        useValley.getState().set({ touched: null })
      }
    }

    // 3rd-person orbit target (upper torso / shoulders)
    const targetX = pl.x
    const targetY = pl.y + 1.15
    const targetZ = pl.z

    const cosP = Math.cos(s.pitch)
    const sinP = Math.sin(s.pitch)
    const camX = targetX + Math.sin(s.yaw) * cosP * s.dist
    const camZ = targetZ + Math.cos(s.yaw) * cosP * s.dist
    const minCamY = heightAt(camX, camZ) + 0.35
    const camY = Math.max(minCamY, targetY + sinP * s.dist)

    // Intro blend from wide sky view to 3rd-person camera
    const e = s.intro
    s.pos.set(
      THREE.MathUtils.lerp(pl.x + 3.5, camX, e),
      THREE.MathUtils.lerp(pl.y + 6.5, camY, e),
      THREE.MathUtils.lerp(pl.z + 15.0, camZ, e)
    )
    s.look.set(
      THREE.MathUtils.lerp(pl.x, targetX, e),
      THREE.MathUtils.lerp(pl.y + 0.8, targetY, e),
      THREE.MathUtils.lerp(pl.z - 6.0, targetZ, e)
    )

    // Flower inspection override
    if (s.f > 0) {
      s.pos.lerp(s.focusPos, s.f)
      s.look.lerp(s.focusLook, s.f)
    }

    camera.position.copy(s.pos)
    camera.lookAt(s.look)
  })

  return <PlayerAvatar />
}
