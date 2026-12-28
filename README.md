# Infinite Minecraft-like World

**Windows desktop app:** download the desktop build from the [latest release](https://github.com/joe-shenouda/infinite-minecraft-html/releases/latest) (Infinite-Minecraft-Setup-1.2.0.exe installer, plus a portable Infinite-Minecraft.exe). It wraps the same app in a native Tauri window using WebView2. Builds are unsigned while code-signing certificate secrets are not configured, so Windows SmartScreen may show an "Unknown publisher" warning; verify the SHA-256 against SHA256SUMS-desktop.txt.

Project page: [www.shenouda.nl/infinite-minecraft-html](https://www.shenouda.nl/infinite-minecraft-html/).

[![OpenSSF Scorecard](https://raw.githubusercontent.com/joe-shenouda/joe-shenouda/main/assets/badges/scorecard-infinite-minecraft-html.svg)](https://securityscorecards.dev/viewer/?uri=github.com/joe-shenouda/infinite-minecraft-html)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/Live%20demo-online-2ea44f?style=flat-square)](https://www.shenouda.nl/infinite-minecraft-html/play/)

An infinite, procedurally generated **Minecraft-style 3D voxel sandbox** in a **single offline HTML file** built with Three.js and Simplex Noise — featuring multi-biome terrain, oceans, 3D trees, carved caves, baked ambient occlusion, dynamic sunrise/sunset sky, walking/swimming/flying physics, procedural WebAudio sound effects, and shareable world seeds.

![Infinite Minecraft-like World screenshot: a snowy mountain, trees and terraced terrain with the block hotbar](screenshot.png)

![Infinite Minecraft-like World demo: start menu, flying over a mountain at day, sunset and starry night, then the world menu](demo.gif)

## Demo

Play the live demo in your browser: [www.shenouda.nl/infinite-minecraft-html/play](https://www.shenouda.nl/infinite-minecraft-html/play/)

## Features

- **Multi-Biome Infinite World:** Deterministic Simplex Noise generates **Lush Plains**, **Oak Forests**, **Golden Deserts** (with cacti), **Snowy Alpine Peaks** (with conical pines), **Sand Beaches**, **Translucent Oceans**, **3D Carved Caves**, and deep **Gold Ore** veins.
- **Baked Voxel Ambient Occlusion & Procedural Pixel-Art Atlas:** Every block face computes 4-corner Minecraft-style ambient occlusion and directional shading using a 16×16 in-page procedural texture atlas (zero external texture downloads).
- **10 Buildable Blocks + Visual Hotbar:** Build with **Grass**, **Dirt**, **Stone**, **Oak Planks**, **Oak Log**, **Leaves**, **Sand**, **Brick**, **Translucent Glass**, and glowing **Glowstone** via a visual pixel-art hotbar (`1`–`9`, `0`, or mouse wheel) plus **Pick-Block** (`Q` / middle-click).
- **Dynamic Day/Night Sky & Clouds:** Real-time orbiting Sun & Moon, smooth Sunrise / Day / Sunset / Starry Night sky transitions, atmospheric fog (`FogExp2`), and drifting blocky clouds.
- **Walk, Jump, Swim & Fly Physics:** Smooth AABB voxel collision detection, gravity, sprinting, swimming with underwater tint, and instant **Fly Mode** toggle (`F` or double-tap `Space`), plus a crisp 3D **Block Highlight Wireframe** powered by fast DDA voxel raymarching.
- **Procedural WebAudio SFX:** Synthesized block break, block place, footstep, and water-splash sounds with zero external audio files (`M` to mute).
- **Shareable Seeds & Save/Export Builds:** Reproducible `?seed=` URLs, seed-scoped `localStorage` persistence, and 1-click **Export / Import World JSON** to share creations.
- **100% Offline & Zero Build Step:** Three.js r128, `PointerLockControls`, and `simplex-noise` are vendored under `vendor/` — double-click `index.html` or serve statically with zero CDN calls.

- **Mobile / Touch Controls:** On phones and tablets a touch-only layer appears automatically: an on-screen movement joystick, drag-to-look camera, **Mine / Place / Jump / Fly** buttons, the tappable hotbar and a **Menu** button to pause. Touch devices also default to a 3-chunk render distance for smoother framerates.
## Installation

```bash
git clone https://github.com/joe-shenouda/infinite-minecraft-html.git
cd infinite-minecraft-html
# Open index.html directly in your browser, or serve locally:
python3 -m http.server 8080
```

## Controls

| Input | Action |
|---|---|
| `W` `A` `S` `D` | Move forward / left / back / right |
| `Space` | Jump (Walk) / Swim up (Water) / Ascend (Fly) |
| `Shift` | Sprint (Walk) / Descend (Fly) |
| `F` or double-tap `Space` | Toggle Walk / Fly mode |
| `Left Click` | Mine / break targeted block |
| `Right Click` | Place selected block |
| `Middle Click` or `Q` | Pick targeted block type |
| `1`–`9`, `0` or Mouse Wheel | Switch hotbar block |
| `T` | Cycle time of day (Sunrise / Day / Sunset / Night) |
| `M` | Mute / unmute sound effects |
| `H` | Toggle coordinates / biome / FPS HUD |
| `R` | Reset saved edits for current seed |
| `Esc` | Open / close World Menu (Seed, Render Distance, Export/Import JSON) |

### Touch controls (phones and tablets)

On a touch device the overlay shows a single **Tap to Play / Resume** button and switches to the on-screen control layer automatically (portrait and landscape):

| Touch input | Action |
|---|---|
| Left joystick | Move forward / back / strafe (walk or fly) |
| Drag on the view | Look around (yaw and pitch) |
| **Jump** (hold) | Jump in Walk mode, swim up in water, or fly up in Fly mode |
| **Fly** | Toggle Walk / Fly mode; **Down** appears while flying |
| **Mine** | Break the block at the crosshair |
| **Place** | Build the selected block next to the crosshair |
| Tappable hotbar | Select the block to place |
| **Menu** | Pause and reopen the world menu (seed, render distance, export/import) |

## Tests

```bash
node --test tests/smoke.test.mjs
```

Verifies offline vendored scripts (no external CDNs), inline script compilation, deterministic multi-biome generation, mathematical CCW outward triangle winding & ambient occlusion across all 6 voxel faces, and world JSON export/import sanitization.

## License

MIT. See [LICENSE](LICENSE).

---

Built by Joe Shenouda ([www.shenouda.nl](https://www.shenouda.nl)) using [Three.js](https://threejs.org/) and [Simplex Noise](https://github.com/jwagner/simplex-noise.js).
