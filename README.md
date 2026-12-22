# 🌸 Bloom Valley — 3D Virtual Botanical Garden & Learning Platform

An interactive 3D educational botanical garden and nature learning platform built with **React, Three.js (React Three Fiber), Drei, Postprocessing, GSAP, Zustand, and Vite**.

Explore a living meadow in 3rd-person (or 1st-person, Bird's-Eye, and Free Fly), discover flowers in 3D, study **60 verified flower species**, explore interactive **Flower Anatomy** and **11-Stage Plant Life Cycles**, experiment in the **3D Gardening Lab**, and test your knowledge in the **Nature Learning Center & Study Quiz**.

---

## Key Features

### 1. Interactive 3D Garden & Camera Modes
- **3rd-Person, 1st-Person, Bird's-Eye & Free Fly** camera modes (`WASD` / Arrows, `Shift` to sprint, `Space` to jump, `Q`/`E` for altitude in Free Fly, `L` for Pointer Lock Free Look, scroll to zoom).
- **Mobile Touch Support**: Virtual thumbstick joystick on touch devices + pinch-to-zoom.
- **Walk-to-Touch & Tap-to-Inspect**: Brushing past flowers parts them with GPU wind shaders and identifies them live; tapping a flower flies the camera in for a full botanical study card.
- **Interactive Minimap & Garden Map (`M`)**: View your position along the valley path and fast-travel between 6 botanical zones.

### 2. 60-Species Botanical Encyclopedia
- **11 3D Garden Species** (`inGarden: true`) + **49 Encyclopedia Species** (`inGarden: false`), clearly distinguished so users know which species grow in the 3D scene.
- **8-Tab Flower Profiles**: Overview (with Hindi & Telugu local names & Related Flowers), Botany, Plant Care, Ecology, Human Uses, 5 Interesting Facts, Safety & Toxicity Warnings, and Verified References (Kew POWO, RHS, World Flora Online, Wikipedia).
- **Advanced Search, Filters, Favorites, Recently Viewed & Side-by-Side Comparison**.

### 3. Interactive Science Modules
- **Flower Anatomy Explorer**: Clickable 14-part SVG cross-section (*Petals, Sepals, Stamen, Anther, Filament, Pistil, Stigma, Style, Ovary, Ovules, Receptacle, Stem, Leaves, Roots*) + 4-step Pollination & Fertilization Demo.
- **11-Stage Plant Life Cycle**: Animated timeline from Seed to Seed Dispersal + Annual vs Biennial vs Perennial comparison.
- **Nature & Ecosystem Learning Center**: 10 core topics (*Photosynthesis, Respiration, Pollination, Transpiration, Seed Dispersal, Food Webs, Soil & pH, Water/Carbon/Nitrogen Cycles, Adaptations, Conservation*), **8 Pollinator Profiles**, **Beginner / Intermediate / Advanced Learning Paths**, and **Daily Nature Knowledge**.
- **Interactive Gardening Lab**: Plant flowers in the 3D meadow, water/fertilize/relocate them, simulate growth days, and watch them grow from seed to bloom.
- **Botanical Study Assistant**: Ask questions about flower species, care, toxicity, anatomy, or ecology—works offline using the verified dataset, with optional server-side proxy support (`VITE_BOTANIST_API_URL`, never exposing API keys in frontend code).

### 4. Dynamic Weather, Photo Studio & Progression
- **7 Weather & Time Modes**: Sunny, Cloudy, Rainy (with rain particles & ambient rain audio), Foggy, Snowy, Sunset, and Night.
- **Photo Studio**: Adjust FOV (`30°–85°`), apply color filters, hide HUD (`H`), and download PNG screenshots.
- **Personal Learning Dashboard**: Tracks XP, knowledge level, discovered species, quiz accuracy, completed lessons, and achievements in `localStorage`.
- **20-Second Cinematic Reel Mode**: Open `?reel` or `?reel&code` for the automated day-to-night reel.

---

## Controls

| Input | Action |
|---|---|
| `W A S D` / Arrow Keys | Walk / Move (`Q`/`E` in Free Fly) |
| `Shift` | Sprint |
| `Space` | Jump (or ascend in Free Fly) |
| Mouse Drag / `L` | Orbit camera 360° / Toggle Free Look |
| Scroll Wheel / Pinch | Zoom camera in and out |
| Click / Tap Flower | Inspect flower & open botanical study card |
| `M` | Open Interactive Garden Map & Fast Travel |
| `H` | Hide / Show HUD |
| `Esc` | Exit focus, modal, or mouse lock |

---

## Setup & Verification

Requires **Node.js 18+**.

```bash
npm ci
npm run dev
```

Open `http://localhost:5173/` for the interactive 3D garden, or `http://localhost:5173/?reel&code` for the cinematic reel.

Build for production:

```bash
npm run build
```

Validate the 60-species botanical dataset:

```bash
node --input-type=module -e "import { WORLD_FLOWERS } from './src/data/flowersData.js'; import { validateFlowerDataset } from './src/data/validateData.js'; const r = validateFlowerDataset(WORLD_FLOWERS); console.log(r); if (!r.valid) process.exit(1);"
```
