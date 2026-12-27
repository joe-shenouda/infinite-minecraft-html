import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

test('index.html loads only local vendored scripts (zero external CDN scripts)', () => {
  const html = read('index.html')
  const scriptSrcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1])
  assert.deepEqual(scriptSrcs, [
    'vendor/three.min.js',
    'vendor/PointerLockControls.js',
    'vendor/simplex-noise.min.js',
  ])
  for (const rel of scriptSrcs) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing vendor script: ${rel}`)
  }
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(html), false, 'external CDN script detected')
})

test('inline world script compiles cleanly and exposes ?seed= & HUD reset controls', () => {
  const html = read('index.html')
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter((m) => !/application\/ld\+json/i.test(m[0]))
    .map((m) => m[1])
  assert.equal(scripts.length, 1)
  assert.doesNotThrow(() => new vm.Script(scripts[0], { filename: 'index.html' }))

  assert.ok(html.includes('id="reset-world-btn"'))
  assert.ok(html.includes('id="new-seed-btn"'))
  assert.ok(html.includes('id="seed-label"'))
  assert.ok(html.includes("params.get('seed')"))
  assert.ok(html.includes("infinite-minecraft-edits-v2:"))
})

test('seeded PRNG produces deterministic SimplexNoise terrain for identical seeds', () => {
  const html = read('index.html')
  const script = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter((m) => !/application\/ld\+json/i.test(m[0]))[0][1]

  const hashFn = script.match(/function hashSeedString[\s\S]*?\n\}/)[0]
  const prngFn = script.match(/function createSeededRandom[\s\S]*?\n\}/)[0]

  const sandbox = { Math, String }
  sandbox.window = sandbox
  sandbox.self = sandbox
  vm.createContext(sandbox)
  vm.runInContext(read('vendor/simplex-noise.min.js'), sandbox)
  vm.runInContext(`${hashFn}\n${prngFn}\nconst DEFAULT_SEED = '1337';`, sandbox)

  const a1 = new sandbox.SimplexNoise(sandbox.createSeededRandom('alpine-42'))
  const a2 = new sandbox.SimplexNoise(sandbox.createSeededRandom('alpine-42'))
  const b1 = new sandbox.SimplexNoise(sandbox.createSeededRandom('desert-99'))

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
})
