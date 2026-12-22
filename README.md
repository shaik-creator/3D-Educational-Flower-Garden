# 🌸 Bloom Valley — 3D Virtual Botanical Garden & Learning Platform

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=threedotjs&logoColor=white)](https://docs.pmnd.rs/react-three-fiber)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Botanical Species](https://img.shields.io/badge/Species-60%20Verified-227a48)](#-60-species-botanical-encyclopedia)

An interactive **3D Virtual Botanical Garden and Nature Learning Platform** built with **React, Three.js (React Three Fiber), Drei, Postprocessing, GSAP, Zustand, and Vite**.

Walk through six themed botanical zones in 3D, touch or tap flowers to identify them live, study **60 verified flower species**, explore interactive **Flower Anatomy** and **11-Stage Plant Life Cycles**, experiment in the **3D Gardening Lab**, and track your progress with quizzes, XP, and achievements.

---

## ✨ Core Features

### 🌿 1. Database-Driven 3D Garden & Camera System
- **Single Source of Truth**: Only flower species registered in `src/data/flowersData.js` are placed in the interactive 3D world, organized across **6 botanical zones** with stone pathways and 3D wooden signboards:
  1. **Meadow Entrance** (*Daisy, Poppy, Wild Meadow*)
  2. **Poppy & Cosmos Slope** (*Poppy, Cosmos, Cornflower*)
  3. **Fragrant & Medicinal Ridge** (*Lavender, Bearded Iris, Cornflower*)
  4. **Rose & Ornamental Terrace** (*Garden Rose, Tulip, Bearded Iris*)
  5. **Pollinator & Sun Glade** (*Sunflower, Marigold, Daisy*)
  6. **Starlight Overlook** (*Mixed Database Guild*)
- **4 Camera Modes**: **3rd-Person** (animated character avatar), **1st-Person**, **Bird's-Eye**, and **Free Fly** (`WASD` + `Q`/`E`).
- **Smart Nearby Identification**: Walking near a flower gently parts the foliage via GPU wind shaders and shows a non-overlapping identification card with its common name, scientific name, family, discovery status, fun fact, and **Learn More →**.
- **Interactive Minimap & Garden Map (`M`)**: Live player position, zone species chips, and one-click fast travel.
- **Mobile Support**: Responsive layout with an on-screen touch virtual joystick and pinch-to-zoom.

### 📖 2. 60-Species Botanical Encyclopedia
- **11 3D Garden Species** + **49 Encyclopedia Species** clearly badged so visitors know which species grow in the 3D scene.
- **8-Tab Flower Profiles**: *Overview* (with **Hindi & Telugu** local names + related flowers), *Botany*, *Plant Care*, *Ecology*, *Human Uses*, *5 Interesting Facts*, *Safety & Toxicity Warnings*, and *References* (Wikipedia, Kew POWO, RHS, World Flora Online, ASPCA).
- **Rich Discovery Tools**: Advanced search (including scientific & local names), multi-filters (Collection, Continent, Family, Color, Sunlight, Difficulty), sorting, Favorites, Recently Viewed, Side-by-Side Comparison, Random Discovery (*Surprise Me*), and smooth-scrolling panels with an **↑ Top** button.

### 🔬 3. Interactive Science & Learning Modules
- **Flower Anatomy Explorer**: Clickable 14-part SVG cross-section (*Petals, Sepals, Stamen, Anther, Filament, Pistil, Stigma, Style, Ovary, Ovules, Receptacle, Stem, Leaves, Roots*) + an animated **4-Step Pollination & Fertilization Demo**.
- **11-Stage Plant Life Cycle**: Play/Pause animated timeline from *Seed* to *Seed Dispersal*, plus an **Annual vs Biennial vs Perennial** comparison guide.
- **Nature & Ecosystem Learning Center**: 10 interactive science topics (*Photosynthesis, Respiration, Pollination, Transpiration, Seed Dispersal, Food Webs, Soil & pH, Water/Carbon/Nitrogen Cycles, Adaptations, Conservation*), **8 Pollinator Profiles**, **Beginner / Intermediate / Advanced Learning Paths**, and **Daily Nature Knowledge**.
- **Botanical Study Assistant**: Ask questions about species, plant care, toxicity, anatomy, or ecology—powered offline by the verified datasets, with optional server-side proxy support (`VITE_BOTANIST_API_URL`, never exposing API keys in client code).

### 🌱 4. 3D Gardening Lab, Weather, Photo Studio & Settings
- **Interactive Gardening Lab**: Plant any of the 11 garden species directly into the 3D meadow, **Water**, **Fertilize**, **Relocate**, and **Simulate Growth Days** to watch them grow from **Seed → Sprout → Budding → Blooming**.
- **7 Dynamic Weather & Time Modes**: *Sunny, Cloudy, Rainy* (with rain particles & procedural rain audio), *Foggy, Snowy, Sunset,* and *Night*.
- **In-Game Photo Studio**: Adjustable lens FOV (`30°–85°`), 5 color filters, HUD hide (`H`), and PNG screenshot download.
- **Centralized 6-Tab Settings**: *Display, Graphics (Low / Medium / High / Ultra), Movement, Audio, Accessibility (Reduced Motion, Larger Text, High Contrast),* and *Learning*, persisted in `localStorage` with a confirmed *Reset to Defaults*.
- **Personal Learning Dashboard**: Tracks XP, knowledge level, discovered species, quiz accuracy, completed courses, and unlockable achievements.

---

## 🎮 Controls

| Input | Action |
|---|---|
| `W A S D` / Arrow Keys | Walk / Move (`Q`/`E` for altitude in Free Fly) |
| `Shift` | Sprint |
| `Space` | Jump (or ascend in Free Fly) |
| Mouse Drag / `L` | Orbit camera 360° / Toggle Pointer Lock Free Look |
| Scroll Wheel / Pinch | Zoom camera in and out |
| Click / Tap Flower | Inspect flower & open botanical study card |
| `M` | Open Interactive Garden Map & Fast Travel |
| `H` | Hide / Show HUD (Distraction-Free Mode) |
| `Esc` | Exit focus, modal, or mouse lock |

---

## 🗂️ Project Architecture

```text
src/
├── ai/                 # Modular botanical assistant service (proxy + offline engine)
├── audio/              # Web Audio procedural nature, bird, wind & rain ambience
├── camera/             # Multi-mode camera controller & animated 3D player avatar
├── components/         # ErrorBoundary & animated botanical LoadingScreen
├── data/               # Validated datasets: 60 species, families, anatomy, life cycle,
│   └── species/        #   nature topics, pollinators, learning paths, daily facts & refs
├── environments/       # 3D botanical zone signboards & stone pathways
├── flowers/            # Procedural 3D flower geometries & database-driven zone layout
├── garden/             # High-res photo-atlas flower cards & stems
├── gardening/          # Interactive 3D planting & growth simulation
├── map/                # Live Minimap & full-screen Garden Map with Fast Travel
├── night/              # 20-second cinematic day-to-night reel mode (?reel)
├── shaders/            # Custom GPU wind & pointer-interaction GLSL shaders
├── ui/                 # Grouped navbar, Encyclopedia, Anatomy, Life Cycle, Learning
│                       #   Center, Dashboard, Photo Studio, Settings & AI Chat modals
├── weather/            # Dynamic weather, fog, lighting & rain/snow particle system
├── world/              # Procedural terrain, grass, sky, clouds & atmosphere
└── store.js            # Zustand state + localStorage persistence
```

---

## 🚀 Getting Started

Requires **Node.js 18+**.

```bash
git clone https://github.com/shaik-creator/3D-Educational-Flower-Garden.git
cd 3D-Educational-Flower-Garden
npm ci
npm run dev
```

### URL Modes
- **`http://localhost:5173/`** — Interactive 3D Educational Flower Garden
- **`http://localhost:5173/?reel`** — Automated 20-second day-to-night cinematic reel
- **`http://localhost:5173/?reel&code`** — Reel with live code-typing overlay

### Build & Dataset Validation

```bash
# Production build
npm run build

# Validate all 60 species (IDs, scientific names, required fields, facts & references)
node --input-type=module -e "import { WORLD_FLOWERS } from './src/data/flowersData.js'; import { validateFlowerDataset } from './src/data/validateData.js'; const r = validateFlowerDataset(WORLD_FLOWERS); console.log(r); if (!r.valid) process.exit(1);"
```

---

## 👤 Author & Credits

- Created & expanded by **[@shaik_.suhail__](https://www.instagram.com/shaik_.suhail__)**
- Botanical references sourced from **Kew Gardens (POWO)**, **Royal Horticultural Society (RHS)**, **World Flora Online**, **USDA PLANTS**, **ASPCA**, and **Wikipedia**.
