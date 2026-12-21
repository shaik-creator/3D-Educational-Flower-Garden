import { create } from 'zustand'

// tiny shared state for UI <-> 3D. Per-frame values live in refs/uniforms, never here.
export const useValley = create((set) => ({
  started: false,      // intro flight finished
  scrolled: 0,         // 0..1 journey progress (coarse, for the UI)
  moved: false,        // user has rotated/walked in 3rd-person
  pointerLock: false,  // true when pointer-lock free look is active
  focus: null,         // { type, name, latin, position } while exploring a flower
  touched: null,       // { type, name, latin } when touching or hovering a flower
  discovered: [],      // list of discovered flower species keys
  encyclopediaOpen: false,
  selectedFlowerId: null,
  sound: false,
  set: (p) => set(p),
}))

// per-frame shared values (no React re-renders)
export const live = {
  time: 0,
  pointer: { x: 0, y: -100, z: 0, active: 0 },
  player: { x: 0, y: 0, z: 32, yaw: Math.PI, speed: 0, vy: 0, grounded: true },
  flowerHeads: [],     // [{ x, y, z, type, scale }] — butterflies land on these, clicks pick them
  headSets: {},        // flowerHeads is the union of these (3D flowers + photo flowers)
}
export function setHeads(key, list) {
  live.headSets[key] = list
  live.flowerHeads = Object.values(live.headSets).flat()
}
