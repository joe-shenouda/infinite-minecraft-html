import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

function extractWorldScript() {
  const html = read('index.html')
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter((m) => !/application\/ld\+json/i.test(m[0]) && !/G-DYDFW7EL6L/.test(m[0]))
    .map((m) => m[1])
  assert.equal(scripts.length, 1, 'Expected exactly one inline world script')
  return scripts[0]
}

function loadPureEngine() {
  const script = extractWorldScript()
  // Execute everything before init() / animate() in a controlled headless VM with real vendored Three.js + SimplexNoise
  const trimmed = script.replace(/\ninit\(\);\s*animate\(\);\s*$/, '\n')
  const sandbox = {
    Math,
    String,
    Number,
    Array,
    Object,
    Map,
    Set,
    Uint8Array,
    Date,
    JSON,
    URLSearchParams,
    Error,
    Infinity,
    performance: { now: () => 0 },
    console,
    document: { createElement: () => ({ getContext: () => ({}) }) },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    history: { replaceState: () => {} },
    location: { search: '?seed=test-world-42', href: 'https://example.test/?seed=test-world-42' }
  }
  sandbox.window = sandbox
  sandbox.self = sandbox
  vm.createContext(sandbox)
  vm.runInContext(read('vendor/three.min.js'), sandbox)
  vm.runInContext(read('vendor/simplex-noise.min.js'), sandbox)
  vm.runInContext(trimmed, sandbox)
  const bindings = vm.runInContext(`({
    chunkData,
    chunkMeshes,
    setTestContext(mockScene, mockCamera) {
      scene = mockScene;
      camera = mockCamera || camera;
      opaqueMaterial = {};
      translucentMaterial = {};
    },
    BLOCK_AIR,
    BLOCK_GRASS,
    BLOCK_STONE,
    BLOCK_WATER,
    BLOCK_GLASS,
    BLOCK_LOG,
    BLOCK_LEAVES
  })`, sandbox)
  return Object.assign(sandbox, bindings)
}

test('index.html loads local vendored scripts plus only the GA4 tag', () => {
  const html = read('index.html')
  const ga = 'https://www.googletagmanager.com/gtag/js?id=G-DYDFW7EL6L'
  const scriptSrcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1])
  const external = scriptSrcs.filter((src) => /^https?:\/\//i.test(src))
  const local = scriptSrcs.filter((src) => !/^https?:\/\//i.test(src))
  assert.deepEqual(external, [ga], 'only the GA4 script may be external')
  assert.deepEqual(local, [
    'vendor/three.min.js',
    'vendor/PointerLockControls.js',
    'vendor/simplex-noise.min.js',
  ])
  for (const rel of local) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing vendor script: ${rel}`)
  }
})

test('inline world script compiles cleanly and exposes HUD, menu, seed, and hotbar controls', () => {
  const html = read('index.html')
  const script = extractWorldScript()
  assert.doesNotThrow(() => new vm.Script(script, { filename: 'index.html' }))

  for (const token of [
    'id="reset-world-btn"',
    'id="new-seed-btn"',
    'id="seed-label"',
    'id="play-btn"',
    'id="export-world-btn"',
    'id="import-world-btn"',
    'id="hotbar"',
    'id="touch-ui"',
    'id="touch-stick"',
    'id="touch-mine"',
    'id="touch-place"',
    'id="touch-jump"',
    'id="touch-fly"',
    'id="touch-menu-btn"',
    'detectTouchDevice()',
    'touchMode',
    "params.get('seed')",
    'infinite-minecraft-edits-v2:'
  ]) {
    assert.ok(html.includes(token), `Missing expected token ${token}`)
  }
})

test('seeded PRNG produces deterministic SimplexNoise terrain and biomes for identical seeds', () => {
  const eng = loadPureEngine()
  const a1 = new eng.SimplexNoise(eng.createSeededRandom('alpine-42'))
  const a2 = new eng.SimplexNoise(eng.createSeededRandom('alpine-42'))
  const b1 = new eng.SimplexNoise(eng.createSeededRandom('desert-99'))

  let diffCount = 0
  for (let x = -10; x <= 10; x += 5) {
    for (let z = -10; z <= 10; z += 5) {
      const v1 = a1.noise2D(x * 0.01, z * 0.01)
      const v2 = a2.noise2D(x * 0.01, z * 0.01)
      assert.equal(v1, v2, 'identical seeds must produce identical noise')
      if (v1 !== b1.noise2D(x * 0.01, z * 0.01)) diffCount++
    }
  }
  assert.ok(diffCount > 0, 'different seeds must produce distinct terrain')

  // Verify multiple biomes occur across the world
  const seenBiomes = new Set()
  for (let x = -400; x <= 400; x += 40) {
    for (let z = -400; z <= 400; z += 40) {
      seenBiomes.add(eng.getBiome(x, z))
    }
  }
  assert.ok(seenBiomes.size >= 3, `Expected at least 3 distinct biomes, got ${[...seenBiomes].join(', ')}`)
})

test('voxel mesher emits outward-facing CCW triangles on all 6 faces and valid AO values', () => {
  const eng = loadPureEngine()
  assert.equal(eng.vertexAO(false, false, false), 1.0)
  assert.equal(eng.vertexAO(true, true, false), 0.54)
  assert.ok(eng.vertexAO(true, false, false) < 1.0 && eng.vertexAO(true, false, false) > 0.54)

  // Verify outward CCW winding on a single isolated cube (all 6 faces visible)
  const arr = new Uint8Array(16 * 64 * 16)
  arr[eng.localIndex(5, 10, 5)] = eng.BLOCK_GRASS
  eng.chunkData.set('0,0', arr)

  const added = []
  eng.setTestContext({ add: (m) => added.push(m), remove: () => {} })
  eng.meshChunk(0, 0)

  assert.equal(added.length, 1, 'Expected 1 opaque mesh for isolated solid block')
  const pos = added[0].geometry.attributes.position.array
  const norm = added[0].geometry.attributes.normal.array
  assert.equal(pos.length, 6 * 6 * 3, 'Expected 6 faces * 6 vertices * 3 floats')

  // Every triangle's cross product (v1 - v0) x (v2 - v0) must point in the same direction as its normal
  for (let i = 0; i < pos.length; i += 9) {
    const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2]
    const bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2]
    const cx = ay * bz - az * by
    const cy = az * bx - ax * bz
    const cz = ax * by - ay * bx
    const dot = cx * norm[i] + cy * norm[i + 1] + cz * norm[i + 2]
    assert.ok(dot > 0.5, `Triangle at float offset ${i} has inverted winding (dot=${dot})`)
  }
})

test('chunk generation, translucent meshing, 3D DDA raycast, and block editing work end-to-end', () => {
  const eng = loadPureEngine()
  const added = []
  const cam = new eng.THREE.PerspectiveCamera(72, 16 / 9, 0.1, 420)
  eng.setTestContext({ add: (m) => added.push(m), remove: () => {} }, cam)

  let foundTrees = false
  let foundWater = false
  for (let cx = -2; cx <= 2; cx++) {
    for (let cz = -2; cz <= 2; cz++) {
      const arr = eng.buildChunkData(cx, cz)
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] === eng.BLOCK_LOG) foundTrees = true
        if (arr[i] === eng.BLOCK_WATER) foundWater = true
      }
    }
  }
  assert.ok(foundTrees, 'Expected procedural trees to generate within 5x5 chunks')
  assert.ok(foundWater, 'Expected ocean/river water blocks to generate within 5x5 chunks')

  eng.meshChunk(0, 0)
  const entry = eng.chunkMeshes.get('0,0')
  assert.ok(entry && entry.opaque, 'Expected non-empty opaque mesh for chunk 0,0')

  // Place a target stone block at (5, 45, 5), aim straight at its +Z face from (5.5, 45.5, 8.5), and verify DDA hit
  assert.equal(eng.setWorldBlock(5, 45, 5, eng.BLOCK_STONE), true)
  assert.equal(eng.getBlock(5, 45, 5), eng.BLOCK_STONE)
  cam.position.set(5.5, 45.5, 8.5)
  cam.quaternion.set(0, 0, 0, 1) // looking toward -Z
  const hit = eng.raycastVoxel(7)
  assert.deepEqual({ ...hit }, { x: 5, y: 45, z: 5, nx: 0, ny: 0, nz: 1, id: eng.BLOCK_STONE })

  // Mine the block and verify raycast misses
  assert.equal(eng.setWorldBlock(5, 45, 5, eng.BLOCK_AIR), true)
  assert.equal(eng.getBlock(5, 45, 5), eng.BLOCK_AIR)
  assert.equal(eng.raycastVoxel(7), null)
})

test('world JSON export/import round-trips edits safely and rejects invalid blocks', () => {
  const eng = loadPureEngine()
  const raw = eng.serializeWorldExport('alps-7', {
    placed: { '4,20,8': 'brick', '5,20,8': 'glowstone', 'bad-key': 'stone', '1,2,3': 'not_a_block' },
    removed: { '2,15,2': true, 'invalid': true }
  })
  const imported = eng.parseWorldImport(raw)
  assert.equal(imported.seed, 'alps-7')
  assert.deepEqual({ ...imported.edits.placed }, { '4,20,8': 'brick', '5,20,8': 'glowstone' })
  assert.deepEqual({ ...imported.edits.removed }, { '2,15,2': true })
})
