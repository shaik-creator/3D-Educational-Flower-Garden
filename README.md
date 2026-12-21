# Bloom Valley — Interactive 3D Educational Flower Garden

Explore a living 3D flower valley, discover plants, and learn the botany behind them. Bloom Valley combines a third-person exploration experience with a flower encyclopedia, study quiz, and an optional cinematic day-to-night reel.

## Features

- **3D exploration:** Explore the valley with a third-person character. Walk, sprint, jump, rotate the camera, and zoom.
- **Interactive flowers:** Approach flowers to see nearby plant information, or select a flower to open its botanical study card.
- **Flower discovery:** Track the 11 flower species represented in the garden.
- **Flower encyclopedia:** Search and browse the garden's species, view botanical details and photographs, and open related Wikipedia pages.
- **Study quiz:** Test your knowledge with multiple-choice questions and a running score.
- **Cinematic reel:** Open a self-running day-to-night camera sequence with optional code-editor presentation mode.
- **Atmosphere:** Procedural landscape, vegetation, animated creatures, wind effects, ambience, and day/night visuals.

## Tech stack

- React 18 and Vite
- Three.js with React Three Fiber and Drei
- React Three Postprocessing / Postprocessing
- GSAP for animation
- Zustand for shared application state
- Wikipedia REST summary API for supplementary flower images and extracts

## Getting started

### Requirements

- Node.js **20.19+** (or a compatible newer LTS release)
- npm

### Install and run

```bash
git clone https://github.com/shaik-creator/3D-Educational-Flower-Garden.git
cd 3D-Educational-Flower-Garden
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

### Production build

```bash
npm run build
npm run preview
```

### Single-file build

The project also includes a Vite single-file build mode:

```bash
npm run build:single
```

The generated output is written to `dist-single/`.

## How to play

| Action | Control |
|---|---|
| Walk | W / A / S / D or Arrow keys |
| Sprint | Shift |
| Jump | Space |
| Rotate the camera | Drag with the mouse |
| Free Look / Pointer Lock | Press L or use the Free Look control |
| Exit Pointer Lock | Esc |
| Zoom | Mouse wheel / scroll |
| Study a flower | Click or tap a flower |
| Open the encyclopedia | World Encyclopedia control |

On touch devices, use the on-screen/touch interactions where available. Performance can vary with device and browser.

## Performance options

The reel and scene support quality query parameters:

- `?q=low` — lower rendering resolution for less powerful devices
- `?q=medium` — intermediate setting
- `?q=high` — default high-quality setting

Examples:

- `http://localhost:5173/?q=low`
- `http://localhost:5173/?reel`
- `http://localhost:5173/?reel&code`

The `reel` parameter opens the automated cinematic sequence. Add `code` to show the code-editor presentation below the scene.

## Project structure

```text
src/
  App.jsx                 # Canvas setup and app/reel composition
  World.jsx                # Main 3D world composition
  main.jsx                 # React entry point and global styles
  audio/                   # Ambient audio
  camera/                  # Camera director and player avatar
  creatures/               # Bees, butterflies, and rabbits
  data/                    # Botanical data and Wikipedia helpers
  flowers/                 # Flower geometry and placement
  garden/                  # Photo-based flower rendering
  night/                   # Day/night reel, effects, grass, and code editor
  shaders/                 # Wind shader effects
  ui/                      # HUD, flower cards, encyclopedia, and quiz
  world/                   # Terrain, atmosphere, and vegetation
public/
  garden/                  # Garden texture atlas
  night/                   # Day/night texture atlases
```

## Notes

- Wikipedia content is fetched at runtime. If the API is unavailable or a page has no suitable image, the app should still provide its locally defined botanical information.
- The project does not require a Wikipedia API key.
- The production build is checked automatically by the GitHub Actions workflow on pushes and pull requests to `main`.

## License

No explicit open-source license is currently declared in this repository. Unless a license is added, normal copyright restrictions apply to reuse and redistribution.
