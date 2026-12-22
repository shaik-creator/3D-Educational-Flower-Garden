import { create } from 'zustand'

const PREFS_KEY = 'bloom-valley-prefs-v1'
const DISCOVERED_KEY = 'bloom-valley-discovered-v1'
const FAVORITES_KEY = 'bloom-valley-favorites-v1'
const RECENT_KEY = 'bloom-valley-recent-v1'
const LEARNING_KEY = 'bloom-valley-learning-v1'
const PLANTED_KEY = 'bloom-valley-planted-v1'

const defaultLearning = {
  xp: 0,
  completedTopics: [],
  completedLessons: [],
  quizAnswered: 0,
  quizCorrect: 0,
  dailyDoneDay: null,
}

const initialLearning = loadJSON(LEARNING_KEY, defaultLearning)

function saveLearning(s) {
  try {
    localStorage.setItem(
      LEARNING_KEY,
      JSON.stringify({
        xp: s.xp,
        completedTopics: s.completedTopics,
        completedLessons: s.completedLessons,
        quizAnswered: s.quizAnswered,
        quizCorrect: s.quizCorrect,
        dailyDoneDay: s.dailyDoneDay,
      })
    )
  } catch {
    // ignore
  }
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

function loadArray(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const defaultPrefs = {
  theme: 'dark',
  quality: new URLSearchParams(window.location.search).get('q') || 'high',
  moveSpeed: 1.0,
  sprintSpeed: 1.8,
  cameraSensitivity: 1.0,
  cameraDistance: 4.4,
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false,
  largerText: false,
  highContrast: false,
  masterVolume: 0.85,
  muteAll: false,
  showFlowerLabels: true,
  showScientificNames: true,
  showInfoCards: true,
  showMinimap: true,
  labelDistance: 0.8,
  showFps: false,
  learningLevel: 'beginner',
  autoFlowerInfo: true,
  educationalHints: true,
  discoveryNotifications: true,
  welcomeSeen: false,
}

const initialPrefs = loadJSON(PREFS_KEY, defaultPrefs)
document.documentElement.dataset.theme = initialPrefs.theme
document.documentElement.dataset.largeText = initialPrefs.largerText ? '1' : '0'
document.documentElement.dataset.highContrast = initialPrefs.highContrast ? '1' : '0'

function savePrefs(state) {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        theme: state.theme,
        quality: state.quality,
        moveSpeed: state.moveSpeed,
        sprintSpeed: state.sprintSpeed,
        cameraSensitivity: state.cameraSensitivity,
        cameraDistance: state.cameraDistance,
        reducedMotion: state.reducedMotion,
        largerText: state.largerText,
        highContrast: state.highContrast,
        masterVolume: state.masterVolume,
        muteAll: state.muteAll,
        showFlowerLabels: state.showFlowerLabels,
        showScientificNames: state.showScientificNames,
        showInfoCards: state.showInfoCards,
        showMinimap: state.showMinimap,
        labelDistance: state.labelDistance,
        showFps: state.showFps,
        learningLevel: state.learningLevel,
        autoFlowerInfo: state.autoFlowerInfo,
        educationalHints: state.educationalHints,
        discoveryNotifications: state.discoveryNotifications,
        welcomeSeen: state.welcomeSeen,
      })
    )
  } catch {
    // ignore storage quota errors
  }
}

let toastSeq = 0

// Shared state for UI <-> 3D. Per-frame values live in refs/uniforms, never here.
export const useValley = create((set, get) => ({
  started: false,       // intro flight finished
  sceneReady: false,    // 3D canvas mounted
  scrolled: 0,          // legacy progress
  moved: false,         // user has rotated/walked in 3rd-person
  pointerLock: false,   // true when pointer-lock free look is active
  focus: null,          // { type, name, latin, position } while exploring a flower
  touched: null,        // { type, name, latin } when touching or hovering a flower
  discovered: loadArray(DISCOVERED_KEY),
  favorites: loadArray(FAVORITES_KEY),
  recentlyViewed: loadArray(RECENT_KEY),
  compareIds: [],       // up to 2 flower IDs for side-by-side comparison

  // Phase 1 UI & Navigation
  activePanel: initialPrefs.welcomeSeen ? null : 'welcome', // null | 'encyclopedia' | 'anatomy' | 'lifecycle' | 'learning' | 'dashboard' | 'map' | 'photo' | 'settings' | 'controls' | 'welcome'
  encyclopediaOpen: false, // kept in sync for existing consumers
  selectedFlowerId: null,
  hudHidden: false,
  sound: false,
  toasts: [],

  // Phase 4 Weather, Camera Modes & Photo Studio
  weather: 'sunny',     // 'sunny' | 'cloudy' | 'rainy' | 'foggy' | 'snowy' | 'sunset' | 'night'
  cameraMode: 'third',  // 'third' | 'first' | 'birdseye' | 'free'
  fov: 55,
  photoFilter: 'none',  // 'none' | 'golden' | 'cool' | 'vintage' | 'bw'

  // Phase 5 Interactive Gardening
  plantedFlowers: loadArray(PLANTED_KEY),

  // Persistent preferences & learning progress
  ...initialPrefs,
  ...initialLearning,

  set: (p) =>
    set((state) => {
      const next = { ...state, ...p }
      if ('theme' in p) document.documentElement.dataset.theme = next.theme
      if ('largerText' in p) document.documentElement.dataset.largeText = next.largerText ? '1' : '0'
      if ('highContrast' in p) document.documentElement.dataset.highContrast = next.highContrast ? '1' : '0'
      if ('activePanel' in p) next.encyclopediaOpen = p.activePanel === 'encyclopedia'
      if ('encyclopediaOpen' in p && !('activePanel' in p)) {
        next.activePanel = p.encyclopediaOpen ? 'encyclopedia' : state.activePanel === 'encyclopedia' ? null : state.activePanel
      }
      if ('discovered' in p) {
        try {
          localStorage.setItem(DISCOVERED_KEY, JSON.stringify(next.discovered))
        } catch {
          // ignore
        }
      }
      savePrefs(next)
      return next
    }),

  resetPreferences: () =>
    get().set({ ...defaultPrefs, welcomeSeen: true }),

  openPanel: (panel, extra = {}) =>
    get().set({ activePanel: panel, encyclopediaOpen: panel === 'encyclopedia', ...extra }),

  closePanels: () =>
    get().set({ activePanel: null, encyclopediaOpen: false }),

  addToast: (title, subtitle = '', tone = 'info') => {
    const id = ++toastSeq
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, title, subtitle, tone }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 3600)
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  toggleFavorite: (id) =>
    set((s) => {
      const exists = s.favorites.includes(id)
      const favorites = exists ? s.favorites.filter((x) => x !== id) : [...s.favorites, id]
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
      } catch {
        // ignore
      }
      return { favorites }
    }),

  recordViewed: (id) =>
    set((s) => {
      if (!id) return s
      const recentlyViewed = [id, ...s.recentlyViewed.filter((x) => x !== id)].slice(0, 12)
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed))
      } catch {
        // ignore
      }
      return { recentlyViewed }
    }),

  toggleCompare: (id) =>
    set((s) => {
      const exists = s.compareIds.includes(id)
      if (exists) return { compareIds: s.compareIds.filter((x) => x !== id) }
      const compareIds = [...s.compareIds.slice(-1), id]
      return { compareIds }
    }),

  completeTopic: (id) =>
    set((s) => {
      if (s.completedTopics.includes(id)) return s
      const next = { ...s, completedTopics: [...s.completedTopics, id], xp: s.xp + 25 }
      saveLearning(next)
      return { completedTopics: next.completedTopics, xp: next.xp }
    }),

  completeLesson: (id) =>
    set((s) => {
      if (s.completedLessons.includes(id)) return s
      const next = { ...s, completedLessons: [...s.completedLessons, id], xp: s.xp + 20 }
      saveLearning(next)
      return { completedLessons: next.completedLessons, xp: next.xp }
    }),

  recordQuizResult: (isCorrect) =>
    set((s) => {
      const next = {
        ...s,
        quizAnswered: s.quizAnswered + 1,
        quizCorrect: s.quizCorrect + (isCorrect ? 1 : 0),
        xp: s.xp + (isCorrect ? 15 : 3),
      }
      saveLearning(next)
      return { quizAnswered: next.quizAnswered, quizCorrect: next.quizCorrect, xp: next.xp }
    }),

  completeDailyChallenge: (dayKey) =>
    set((s) => {
      if (s.dailyDoneDay === dayKey) return s
      const next = { ...s, dailyDoneDay: dayKey, xp: s.xp + 30 }
      saveLearning(next)
      return { dailyDoneDay: next.dailyDoneDay, xp: next.xp }
    }),

  plantFlower: (speciesId, x, z) =>
    set((s) => {
      const item = {
        id: `plant_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        speciesId,
        x,
        z,
        growth: 8,
        water: 75,
        nutrients: 70,
        sunlight: 85,
        health: 95,
      }
      const plantedFlowers = [...s.plantedFlowers, item]
      try { localStorage.setItem(PLANTED_KEY, JSON.stringify(plantedFlowers)) } catch {}
      return { plantedFlowers }
    }),

  updatePlanted: (fn) =>
    set((s) => {
      const plantedFlowers = fn(s.plantedFlowers)
      try { localStorage.setItem(PLANTED_KEY, JSON.stringify(plantedFlowers)) } catch {}
      return { plantedFlowers }
    }),
}))

// per-frame shared values (no React re-renders)
export const live = {
  time: 0,
  pointer: { x: 0, y: -100, z: 0, active: 0 },
  player: { x: 0, y: 0, z: 32, yaw: Math.PI, speed: 0, vy: 0, grounded: true },
  joystick: { x: 0, y: 0 },
  teleport: null,      // { x, z } set by Garden Map fast travel
  flowerHeads: [],     // [{ x, y, z, type, scale }]
  headSets: {},        // flowerHeads is the union of these (3D flowers + photo flowers)
}
export function setHeads(key, list) {
  live.headSets[key] = list
  live.flowerHeads = Object.values(live.headSets).flat()
}
