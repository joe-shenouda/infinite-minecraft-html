# Infinite Minecraft-like World

Project page: [www.shenouda.nl/infinite-minecraft-html](https://www.shenouda.nl/infinite-minecraft-html/).


[![OpenSSF Scorecard](https://raw.githubusercontent.com/joe-shenouda/joe-shenouda/main/assets/badges/scorecard-infinite-minecraft-html.svg)](https://securityscorecards.dev/viewer/?uri=github.com/joe-shenouda/infinite-minecraft-html)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[![Live demo](https://img.shields.io/badge/Live%20demo-online-2ea44f?style=flat-square)](https://joe-shenouda.github.io/infinite-minecraft-html/)

This project demonstrates an infinite, procedurally generated, Minecraft-like world using **Three.js** and **Simplex Noise**. The world features blocks of grass, dirt, and stone, with adjustable terrain height and rendering distance.

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Code Overview](#code-overview)
- [Customization](#customization)
- [Contributing](#contributing)
- [License](#license)

<img src="https://i.postimg.cc/HTZRYYHB/Schermafbeelding-2024-07-01-111824.png" alt="Banner" style="width:100%;">

![Infinite Minecraft-like World screenshot](screenshot.png)


## Demo

Check out the live demo [here](https://joe-shenouda.github.io/infinite-minecraft-html/).

## Features

- Infinite, procedurally generated terrain with block textures generated in-page (no external texture URL)
- Smooth camera controls with WASD and pointer lock; you spawn above an open spot in the terrain
- Four block types to build with: grass, dirt, stone and wood (keys `1`–`4`, shown in the hotbar)
- Left click places the selected block, right click removes one; `R` resets your saved edits
- Edits are saved in `localStorage` and restored on the next visit
- Adjustable render distance for performance optimization; chunk meshing stops at the chunk's highest block
- Real-time chunk generation and disposal based on player position
- Three.js r128, PointerLockControls and simplex-noise are vendored in `vendor/`, so the page runs offline without a CDN

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/joe-shenouda/infinite-minecraft-html.git
   ```
2. Navigate to the project directory:
   ```bash
   cd infinite-minecraft-html
   ```
3. Open `index.html` directly in your web browser (double-click it) or serve the folder with any static web server. No build step and no network connection are needed because the libraries live in `vendor/`.

## Usage

- **Move**: Use `W`, `A`, `S`, `D` to move forward, left, backward, and right respectively.
- **Look Around**: Click to lock the pointer and look around.
- **Select block**: Press `1` (grass), `2` (dirt), `3` (stone) or `4` (wood). The hotbar at the bottom shows the current block.
- **Place Block**: Left-click to place the selected block.
- **Remove Block**: Right-click to remove a block.
- **Fly Up**: Press `Space` to move up.
- **Fly Down**: Press `Shift` to move down.
- **Reset world**: Press `R` to clear your placed and removed blocks and reload the default terrain.

## Saving and resetting your world

Only your edits (placed blocks and removed blocks) are stored, as a small JSON object under the `infinite-minecraft-edits-v1` key in `localStorage`. Generated terrain is never stored, which keeps the save tiny. When a chunk is generated or rebuilt, your edits are applied on top of the terrain, so blocks you placed or removed stay that way as you fly around and after you reload the page. `R` clears the saved edits and reloads. If `localStorage` is unavailable (for example in some private windows) the world still works for the current session.

## Code Overview

### Initialization

The scene, camera, renderer, and controls are initialized in the `init()` function. The initial chunks are generated and event listeners are set up for window resize, mouse click, and keyboard input.

### Chunk Generation

Chunks are generated using Simplex Noise to create varying terrain heights. The `generateChunk()` function is responsible for creating the geometry and mesh for each chunk.

### Controls

The `PointerLockControls` are used to manage the camera's movement and locking mechanism. Movement is handled by adjusting the camera's position based on key inputs.

### Block Manipulation

Blocks can be placed and removed using the mouse buttons. The `placeBlock()` and `removeBlock()` functions handle these actions and update the chunks accordingly.

### Real-time Updates

The `animate()` function continuously updates the scene, checks player movement, and generates or removes chunks as needed.

## Customization

- **Render Distance**: Adjust the `renderDistance` variable to change how many chunks are rendered around the player.
- **Terrain Height**: Modify the `chunkHeight` variable to change the maximum height of the terrain.
- **Movement Speed**: Change the `moveSpeed` variable to adjust how fast the player moves.

## Roadmap

- **More blocks and a recipe bar:** expand beyond grass, dirt, stone and wood with simple crafting.
- **Biomes and caves:** add simplex-noise biomes (desert, snow, forest) and carved cave layers while keeping chunk meshing bounded.
- **Day/night and lighting:** a moving sun, simple shadows and a fog toggle for performance tuning.
- **Shareable seeds:** encode the world seed and edits in the URL so a world can be shared and replayed.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request with your changes. Ensure that your code follows the existing style and include tests where applicable.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

Built by Joe Shenouda (Cyber-Consult.org) with ❤️ using [Three.js](https://threejs.org/) and [Simplex Noise](https://github.com/jwagner/simplex-noise.js).
