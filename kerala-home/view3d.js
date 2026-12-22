import * as T from 'three'
import { OrbitControls } from './lib/OrbitControls.js'
import { G, U, GW, UW, ft } from './plan.js'
import { F0, F1, hit, level, height, room, begin, route } from './walk.js'
export function start(box, labels) {
  const small = innerWidth < 700
  const r = new T.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; box.prepend(r.domElement)
  const sc = new T.Scene(); sc.background = new T.Color('#bfdcea'); sc.fog = new T.Fog('#bfdcea', 45, 110)
  const cam = new T.PerspectiveCamera(42, 1, .1, 200), ctl = new OrbitControls(cam, r.domElement)
  ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = 3; ctl.maxDistance = 42
  sc.add(new T.HemisphereLight('#e6f3ff', '#7d8a5c', 1.5))
  const sun = new T.DirectionalLight('#fff0d4', 3.1); sun.position.set(-13, 17, 13); sun.target.position.set(4, 0, 4); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .015; sc.add(sun, sun.target)
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o })
  const m = { wall: M('#f6f2e7'), low: M('#a45a3f'), wood: M('#6d4128'), door: M('#8a5534'), glass: M('#9cc9d4', { roughness: .1, metalness: .2, transparent: true, opacity: .55 }), floor: M('#d9c7ad', { roughness: .5 }), wet: M('#a9c9d3', { roughness: .4 }), out: M('#b5654a', { roughness: .6 }), slab: M('#ded8ca'), grass: M('#7fa65a'), road: M('#6f7376'), pave: M('#c9bda9'), bed: M('#f4f4f0'), cloth: M('#33705c'), sofa: M('#4f7480'), steel: M('#c7ccd0', { metalness: .6, roughness: .35 }), black: M('#2b3032'), leaf: M('#3f8a49', { side: T.DoubleSide }), trunk: M('#8b7355'), car: M('#b9322b', { roughness: .3, metalness: .2 }), counter: M('#3b4044', { roughness: .3 }), brass: M('#c99a3b', { metalness: .7, roughness: .3 }) }
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#b84a2d'; c.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `hsl(${12 + (i * 3 + j * 5) % 5},${55 + (i * 7 + j) % 9}%,${41 + (i * 5 + j * 3) % 9}%)`; c.fillRect(i * 32, j * 32, 29, 28); c.fillStyle = 'rgba(60,15,5,.55)'; c.fillRect(i * 32, j * 32 + 28, 32, 4); c.fillRect(i * 32 + 29, j * 32, 3, 32) }
  const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const tile = new T.MeshStandardMaterial({ map: tx, roughness: .8, side: T.DoubleSide })
  // box from plan coordinates: x, y (south), base height, width, depth, height
  const bx = (g, x, y, z, w, d, h, mat) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.set(x + w / 2, z + h / 2, y + d / 2); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  const cy = (g, x, y, z, a, h, mat, b = a) => { const o = new T.Mesh(new T.CylinderGeometry(b, a, h, 24), mat); o.position.set(x, z + h / 2, y); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  const quad = (g, p, u) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => p[i]), 3)); q.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => u[i]), 2)); q.computeVertexNormals(); const o = new T.Mesh(q, tile); o.castShadow = o.receiveShadow = true; g.add(o) }
  const doors = []
  const walls = (g, W, z, H, live) => { for (const [h, a, t, s, end, os] of W) {
    const seg = (p, q, lo, hi) => { hi = Math.min(hi, H); if (q - p > .001 && hi > lo) h ? bx(g, p, a, z + lo, q - p, t, hi - lo, m.wall) : bx(g, a, p, z + lo, t, q - p, hi - lo, m.wall) }
    const thin = (p, q, lo, hi, off, th, mat) => { hi = Math.min(hi, H); if (hi > lo) h ? bx(g, p, a + off, z + lo, q - p, th, hi - lo, mat) : bx(g, a + off, p, z + lo, th, q - p, hi - lo, mat) }
    let at = s
    for (const [k, p, l, e, d] of [...os].sort((i, j) => i[1] - j[1])) {
      const win = k == 'win', vent = k == 'vent', lo = win ? .9 : vent ? 1.6 : 0, hi = win ? 2.2 : 2.1, q = p + l, mid = t / 2 - .03
      seg(at, p, 0, H); seg(p, q, 0, lo); seg(p, q, hi, H); at = q
      thin(p, p + .06, lo, hi, -.02, t + .04, m.wood); thin(q - .06, q, lo, hi, -.02, t + .04, m.wood)
      if (H > hi) thin(p, q, hi - .06, hi, -.02, t + .04, m.wood)
      if (lo) { thin(p - .04, q + .04, lo, lo + .05, -.04, t + .08, m.wood); thin(p, q, lo, hi, t / 2 - .01, .02, m.glass); const n = win ? 3 : 2; for (let i = 1; i < n; i++) thin(p + l * i / n - .02, p + l * i / n + .02, lo, hi, mid, .06, m.wood); if (win) thin(p, q, lo + .9, lo + .94, mid, .06, m.wood) }
      else if (live) hang(g, h, a + t / 2, z, k, p + .06, l - .12, e, d)
      else if (H > hi || k == 'main') { thin(p + .06, q - .06, .02, hi - .06, mid, .05, m.door); if (k == 'main') { thin(p + l / 2 - .015, p + l / 2 + .015, 0, hi - .06, mid - .02, .08, m.wood); thin(p + l / 2 - .12, p + l / 2 - .07, 1, 1.12, mid - .04, .12, m.brass) } }
    }
    seg(at, end, 0, H) } }
  const hang = (g, h, a, z, k, p, l, e, d) => { // a door leaf on a pivot, opened when the person comes near
    const one = (hx, u, w) => { const v = new T.Group(), b = new T.Mesh(new T.BoxGeometry(h ? w : .05, 2, h ? .05 : w), m.door); b.position.set(h ? u * w / 2 : 0, 1.02, h ? 0 : u * w / 2); b.castShadow = true; v.add(b)
      for (const y of [.55, 1.45]) { const q = new T.Mesh(new T.BoxGeometry(h ? w * .66 : .07, .7, h ? .07 : w * .66), m.wood); q.position.copy(b.position); q.position.y = y; v.add(q) }
      const n = new T.Mesh(new T.SphereGeometry(.035, 12, 8), m.brass); n.scale.set(1, 1, 1); n.position.set(h ? u * w * .88 : .06, 1, h ? .06 : u * w * .88); v.add(n)
      v.position.set(h ? hx : a, z, h ? a : hx); g.add(v); doors.push({ v, h, k, z, o: 0, x: h ? p + l / 2 : a, y: h ? a : p + l / 2, to: (h ? -u : u) * d * 1.5, l, base: v.position.clone() }) }
    if (k == 'main') { one(p, 1, l / 2); one(p + l, -1, l / 2) } else e ? one(p + l, -1, l) : one(p, 1, l) }
  const floors = (g, a, z) => a.forEach(q => { if (q[0] != 'Stairs' || z < 1) bx(g, q[1], q[2], z - .02, q[3], q[4], .035, { room: m.floor, wet: m.wet, out: m.out }[q[5]]) })
  const bed = (g, x, y, z, w, d) => { bx(g, x, y, z, w, d, .3, m.wood); bx(g, x + .03, y + .03, z + .3, w - .06, d - .06, .2, m.bed); bx(g, x + .02, y + .02, z + .5, w - .04, d * .55, .04, m.cloth); bx(g, x + .1, y + d - .45, z + .5, w / 2 - .15, .33, .1, m.bed); bx(g, x + w / 2 + .05, y + d - .45, z + .5, w / 2 - .15, .33, .1, m.bed); bx(g, x, y + d - .05, z, w, .05, .9, m.wood) }
  const wc = (g, x, y, z) => { bx(g, x - .2, y - .2, z, .4, .2, .75, m.bed); cy(g, x, y - .42, z, .13, .4, m.bed, .19) }
  const furnG = g => { const z = F0 + .015
    bed(g, .3, .85, z, 1.4, 1.95); bed(g, .35, 5.75, z, 1.5, 1.8); bx(g, 2.6, 6.75, z, .55, .8, 1.4, m.wood)
    bx(g, 3.6, .3, z, 1.9, .7, .42, m.sofa); bx(g, 3.6, .25, z, 1.9, .18, .8, m.sofa); bx(g, 3.4, 1.15, z, .7, 1.4, .42, m.sofa); bx(g, 3.35, 1.15, z, .18, 1.4, .8, m.sofa); bx(g, 4.5, 1.25, z, .8, .45, .38, m.wood)
    bx(g, 6.9, 1.7, z + .7, 1.35, .8, .05, m.wood); for (const x of [6.95, 8.12]) for (const y of [1.75, 2.38]) bx(g, x, y, z, .07, .07, .7, m.wood)
    for (const x of [7.05, 7.7]) { bx(g, x, 1.3, z, .38, .32, .45, m.door); bx(g, x, 1.28, z + .45, .38, .05, .45, m.door); bx(g, x, 2.58, z, .38, .32, .45, m.door); bx(g, x, 2.87, z + .45, .38, .05, .45, m.door) }
    bx(g, 8.2, .22, z, .58, .5, 1, m.wood); cy(g, 8.49, .47, z + 1, .07, .3, m.brass, .03)
    bx(g, 8.25, 5.75, z, .53, 1.83, .82, m.door); bx(g, 6.62, 7.05, z, 1.63, .53, .82, m.door); bx(g, 8.23, 5.75, z + .82, .56, 1.84, .05, m.counter); bx(g, 6.62, 7.03, z + .82, 1.63, .56, .05, m.counter)
    for (const y of [5.95, 6.28]) cy(g, 8.52, y, z + .87, .11, .04, m.black); bx(g, 7.35, 7.13, z + .865, .6, .36, .02, m.steel)
    wc(g, 3.9, 7.55, z); bx(g, 4.12, 5.45, z + .75, .36, .34, .12, m.bed)
    bx(g, .04, 3.05, z, .3, .35, .42, m.wood) }
  const furnU = g => { bed(g, .35, 5.75, F1 + .015, 1.5, 1.8); bx(g, 2.6, 6.95, F1 + .015, .55, .6, 1.4, m.wood); wc(g, 3.9, 7.55, F1 + .015) }
  const fans = []
  const decor = g => { const z = F0
    bx(g, 1, 4.36, z, .9, .14, .5, m.wood); bx(g, 4.35, 4.42, z + .95, 1.05, .05, .6, m.black)
    bx(g, 4.15, 1.05, z + .012, 2, 1.6, .015, m.cloth); bx(g, 4.3, .19, z + 2.35, .9, .03, .35, m.brass)
    const frame = (x, y, h, w, d, c) => { bx(g, x, y, h, w, d, .6, m.wood); bx(g, x + (w < .1 ? .015 : .05), y + (d < .1 ? .015 : .05), h + .05, w < .1 ? .03 : w - .1, d < .1 ? .03 : d - .1, .5, c) }
    frame(.19, 5, F1 + 1.45, .04, .4, m.sofa); frame(3.3, 1.5, z + 1.35, .04, .8, m.out); frame(6.05, .18, z + 1.4, .45, .04, m.sofa)
    const cur = (x, y, w, d, b) => { for (let i = 0; i < 5; i++) { const t = i * .05; w ? (bx(g, x + t, y, b + .75, .035, .05, 1.6, m.cloth), bx(g, x + w - t, y, b + .75, .035, .05, 1.6, m.cloth)) : (bx(g, x, y + t, b + .75, .05, .035, 1.6, m.cloth), bx(g, x, y + d - t, b + .75, .05, .035, 1.6, m.cloth)) } }
    cur(.95, .24, 1.5, 0, z); cur(3.95, .24, 1.6, 0, z); cur(6.55, .24, 1.3, 0, z); cur(.95, 7.5, 1.5, 0, z); cur(.24, .85, 0, 1.4, z); cur(.24, 5.45, 0, 1.4, z); cur(.95, 7.5, 1.5, 0, F1); cur(.24, 5.45, 0, 1.4, F1)
    bx(g, 6.62, 7.2, z + 1.6, 0.45, .36, .7, m.door)
    for (const [x, y, h] of [[4.9, 2.3, z + 3], [1.7, 1.6, z + 3], [1.7, 6.2, z + 3], [1.7, 6.2, F1 + 2.88]]) { cy(g, x, y, h - .4, .02, .4, m.steel); const f = new T.Group(); f.position.set(x, h - .42, y); f.add(new T.Mesh(new T.CylinderGeometry(.1, .1, .08, 16), m.steel)); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.55, .012, .12), m.wood), q = new T.Group(); b.position.x = .35; q.rotation.y = i * 2.094; q.add(b); f.add(q) } g.add(f); fans.push(f) } }
  // 18 risers of 175 mm: 13 up to the landing, then 5
  const stairs = (g, max) => { const s = .175; for (let i = 0; i < 12; i++) { const h = (i + 1) * s; if (h <= max) bx(g, 5.6, 3.7 + i * .25, F0 + Math.max(0, h - .33), .9, .25, h - Math.max(0, h - .33), m.floor) }
    const L = 13 * s; if (L <= max) bx(g, 4.6, 6.7, F0 + L - .15, 1.9, .9, .15, m.floor)
    for (let i = 0; i < 4; i++) { const h = L + (i + 1) * s; if (h <= max) bx(g, 4.6, 6.45 - i * .25, F0 + h - .33, .95, .25, .33, m.floor) } }
  // site: 10.5 x 15.4 m plot, house 4.8 m from the road
  const site = new T.Group(); sc.add(site)
  bx(site, -45, -45, -.4, 100, 100, .38, m.grass); bx(site, -4.8, -1.2, -.1, 15.4, 10.5, .12, M('#8fb565')); bx(site, -10, -45, -.05, 4.4, 100, .06, m.road)
  for (let i = -40; i < 50; i += 4) bx(site, -7.85, i, .012, .12, 1.8, .01, m.bed)
  bx(site, -4.8, 3, .02, 4.4, 1.5, .03, m.pave); bx(site, -4.8, 5.5, .02, 4.6, 2.6, .03, m.pave)
  const cw = (x, y, w, d) => { bx(site, x, y, 0, w, d, 1.1, m.wall); bx(site, x - .04, y - .04, 1.1, w + .08, d + .08, .07, m.low) }
  cw(-4.8, -1.2, 15.4, .12); cw(-4.8, 9.18, 15.4, .12); cw(10.48, -1.2, .12, 10.5); cw(-4.8, -1.2, .12, 4.2); cw(-4.8, 4.5, .12, .9); cw(-4.8, 8.2, .12, 1.1)
  for (let i = 0; i < 9; i++) bx(site, -4.7 + i * .15, 2.98, .1, .06, .05, .95, m.wood); bx(site, -4.7, 2.98, .9, 1.3, .06, .06, m.wood); for (let i = 0; i < 16; i++) bx(site, -4.78, 5.45 + i * .17, .1, .05, .06, .95, m.wood)
  cy(site, 9.8, -.2, 0, .5, .8, m.low); cy(site, 9.8, -.2, .8, .4, .01, m.black); bx(site, -3.6, 0, 0, 2, 1, .06, m.slab)
  bx(site, -4.5, 5.95, .3, 3.9, 1.6, .55, m.car); bx(site, -3.7, 6.05, .85, 2.1, 1.4, .5, m.black); for (const x of [-3.8, -1.4]) for (const y of [5.98, 7.52]) { const w = cy(site, x, y, .03, .3, .18, m.black); w.rotation.x = Math.PI / 2; w.position.y = .33 }
  const trees = new T.Group(); sc.add(trees)
  const palm = (x, y, h) => { cy(trees, x, y, 0, .17, h, m.trunk, .1); for (let i = 0; i < 11; i++) { const a = i * .571, n = [], id = []; for (let k = 0; k <= 7; k++) { const t = k / 7, R = 2.3 * t, z = h + .75 * t - 1.9 * t * t, w = .3 * Math.sin(Math.PI * (t * .88 + .1)); for (const s of [-1, 0, 1]) n.push(x + Math.cos(a) * R - Math.sin(a) * w * s, z - Math.abs(s) * .13, y + Math.sin(a) * R + Math.cos(a) * w * s); if (k) for (const j of [0, 1]) { const b = (k - 1) * 3 + j; id.push(b, b + 1, b + 3, b + 1, b + 4, b + 3) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(n, 3)); q.setIndex(id); q.computeVertexNormals(); const o = new T.Mesh(q, m.leaf); o.castShadow = true; trees.add(o) } }
  palm(-4, -.5, 5.4); palm(12.6, 3, 7.5); palm(12.4, 8.5, 6.6); palm(3, 11.5, 7); palm(5, -4, 7.2); palm(-1, -3.6, 6)
  const bush = (x, y, s) => { const o = new T.Mesh(new T.IcosahedronGeometry(s, 1), m.leaf); o.position.set(x, s * .7, y); o.castShadow = true; site.add(o) }
  for (const [x, y, s] of [[-.45, .5, .32], [-.45, 1.2, .38], [-.45, 2, .3], [-1, 8.8, .32], [1, 8.8, .3], [3, 8.8, .33], [5, 8.8, .3], [2, -.75, .28], [5, -.75, .3]]) bush(x, y, s)
  // base shared by every view
  const base = new T.Group(); sc.add(base); bx(base, -.08, -.08, 0, 9.16, 7.96, F0 - .02, m.low); floors(base, G, F0)
  for (let i = 0; i < 3; i++) bx(base, -.3 * (i + 1), 3, 0, .3, 1.5, F0 - .15 * i - .02 - (i ? 0 : .13), m.out); bx(base, 8.9, 4.75, 0, .7, 1, .25, m.low)
  const full = new T.Group(), cutG = new T.Group(), cutU = new T.Group(); sc.add(full, cutG, cutU)
  const lower = (g, live) => { walls(g, GW, F0, 3, live); bx(g, 0, 0, F0 + 3, 9, 4.7, .15, m.slab); bx(g, 0, 4.7, F0 + 3, 4.6, 3.1, .15, m.slab); bx(g, 4.6, 4.7, F0 + 3, .95, 1, .15, m.slab); bx(g, 6.5, 4.7, F0 + 3, 2.5, 3.1, .15, m.slab); bx(g, 4.6, 7.6, F0 + 3, 1.9, .2, .15, m.slab)
    const i = [[0, 0], [9, 0], [9, 7.8], [0, 7.8]], o = [[-.75, -.75], [9.75, -.75], [9.75, 8.55], [-.75, 8.55]]
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, ax = k % 2, u = p => p[ax] * 1.1; quad(g, [[o[k][0], 3.28, o[k][1]], [o[n][0], 3.28, o[n][1]], [i[n][0], 3.68, i[n][1]], [i[k][0], 3.68, i[k][1]]], [[u(o[k]), 0], [u(o[n]), 0], [u(i[n]), .95], [u(i[k]), .95]]) }
    const pp = (x, y, w, d) => { bx(g, x, y, F1, w, d, .85, m.wall); bx(g, x - .03, y - .03, F1 + .85, w + .06, d + .06, .06, m.low) }
    pp(0, 0, 9, .1); pp(8.9, 0, .1, 7.8); pp(6.7, 7.7, 2.3, .1); pp(0, 0, .1, 2.9)
    bx(g, .02, 2.9, F1 + .85, .07, 1.6, .06, m.wood); for (let k = 0; k < 11; k++) bx(g, .035, 3 + k * .14, F1, .04, .04, .85, m.wood) }
  lower(full, true); walls(full, UW, F1, 2.9, true); floors(full, U, F1 + .02); furnG(full); furnU(full); stairs(full, 9)
  bx(full, .1, 4.6, F1 + 2.88, 6.5, 3.1, .06, m.slab); bx(full, 5.55, 4.7, F1, .05, 1, .85, m.wood); bx(full, 5.56, 3.7, F0, .04, 1, .9, m.wood); bx(full, 6.5, 3.7, F0, .04, 1, .9, m.wood)
  decor(full)
  // gable roof, ridge running west to east
  const e0 = -.65, e1 = 7.3, mid = 6.15, w = 2.3, k = .53, zr = F1 + 2.9 + 1.65 * k + .06, ze = zr - w * k
  for (const s of [-1, 1]) quad(full, [[e0, ze, mid + s * w], [e1, ze, mid + s * w], [e1, zr, mid], [e0, zr, mid]], [[0, 0], [8.7, 0], [8.7, 2.8], [0, 2.8]])
  const rg = cy(full, 3.3, mid, 0, .09, 8, m.low); rg.rotation.z = Math.PI / 2; rg.position.y = zr
  for (const x of [0, 6.5]) { const sh = new T.Shape([new T.Vector2(-1.65, 0), new T.Vector2(1.65, 0), new T.Vector2(0, 1.65 * k)]), o = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }), m.wall); o.rotation.y = Math.PI / 2; o.position.set(x, F1 + 2.9, mid); o.castShadow = true; full.add(o) }
  for (let i = 0; i < 4; i++) bx(full, -.03, 5.75 + i * .02, F1 + 3 + i * .11, .06, .8 - i * .04, .06, m.wood)
  for (const s of [-1, 1]) { const o = bx(full, 0, 0, 0, .06, Math.hypot(w, w * k), .16, m.wood); o.position.set(e0, (zr + ze) / 2 - .06, mid + s * w / 2); o.rotation.x = s * Math.atan(k) }
  cy(full, 7.7, 6.9, F1, .5, 1.05, m.black)
  walls(cutG, GW, F0, 1.35); furnG(cutG); stairs(cutG, 1.6)
  lower(cutU); floors(cutU, U, F1 + .02); walls(cutU, UW, F1, 1.35); furnU(cutU); stairs(cutU, 9); bx(cutU, 5.55, 4.7, F1, .05, 1, .85, m.wood); cy(cutU, 7.7, 6.9, F1, .5, 1.05, m.black)
  // labels
  const mk = (a, z, v) => a.filter(q => q[0] != 'Entrance').map(q => { const d = document.createElement('div'); d.innerHTML = `<b>${q[0]}</b>${q[0] == 'Stairs' || q[0] == 'Lobby' ? '' : `<br>${ft(q[3])} × ${ft(q[4])}`}`; labels.append(d); return { d, v, p: new T.Vector3(q[1] + q[3] / 2, z, q[2] + q[4] / 2) } })
  const tags = [...mk(G, F0 + 1, 'ground'), ...mk(U, F1 + 1, 'upper'), ...mk([['Terrace', 0, 0, 9, 4.5]], F1 + .3, 'upper')]
  const V = { outside: [[-11.5, 6.2, 15.5], [3.6, 2.7, 4]], ground: [[2.2, 14, 13.5], [4.5, .4, 4]], upper: [[-1.2, 14, 15.5], [4.2, 3.4, 4.7]] }
  // the person: shirt and a white mundu
  const man = new T.Group(), limb = []; sc.add(man)
  { const skin = M('#9a6645'), shirt = M('#2f6fa3'), mundu = M('#f7f3e6'), ball = (x, y, z, a, mat, sy = 1) => { const o = new T.Mesh(new T.SphereGeometry(a, 20, 14), mat); o.position.set(x, y, z); o.scale.y = sy; o.castShadow = true; man.add(o); return o }
    const tube = (g, x, y, z, a, b, h, mat) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 18), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }
    tube(man, 0, .6, 0, .16, .2, .72, mundu).scale.z = 1.15; tube(man, 0, .26, 0, .203, .205, .035, m.brass).scale.z = 1.15; const tor = tube(man, 0, 1.18, 0, .2, .155, .5, shirt); tor.scale.x = .68
    ball(0, 1.42, 0, .19, shirt, .45).scale.x = .7; tube(man, 0, 1.49, 0, .05, .055, .12, skin); ball(0, 1.63, 0, .105, skin, 1.2); ball(-.018, 1.675, 0, .112, m.black, 1); ball(.1, 1.62, 0, .02, skin)
    for (const s of [-1, 1]) { const l = new T.Group(); l.position.set(0, .5, s * .09); tube(l, 0, -.2, 0, .055, .045, .46, skin); const f = new T.Mesh(new T.BoxGeometry(.24, .06, .09), m.wood); f.position.set(.05, -.46, 0); f.castShadow = true; l.add(f); man.add(l)
      const a = new T.Group(); a.position.set(0, 1.4, s * .24); tube(a, 0, -.12, 0, .06, .05, .28, shirt); tube(a, 0, -.37, 0, .04, .033, .28, skin); const n = new T.Mesh(new T.SphereGeometry(.045, 10, 8), skin); n.position.y = -.53; a.add(n); man.add(a); limb.push([l, s, .42], [a, -s, .5]) } }
  const lamps = [[4.9, 2.4, F0 + 2.4], [7.6, 5.6, F0 + 2.4], [1.8, 1.6, F0 + 2.3], [1.8, 6, F0 + 2.3], [2, 6, F1 + 2.3], [5.3, 6, F1 + 1.9]].map(([x, y, z]) => { const l = new T.PointLight('#ffe2b8', 6, 6, 1.6); l.position.set(x, z, y); sc.add(l); return l })
  const P = { x: begin[0], y: begin[1], z: .02, lv: 0, a: 0, tilt: 0, gait: 0, mv: 0, leg: 0, tour: false, body: false }, key = {}, joy = { x: 0, y: 0 }
  let back = 3.2, tell = () => {}
  const reset = () => { Object.assign(P, { x: begin[0], y: begin[1], z: .02, lv: 0, a: 0, tilt: 0, leg: 0, tour: false }); back = 3.2 }
  const go = (dx, dy) => { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .05)); for (let i = 0; i < n; i++) { if (!hit(P.lv, P.x + dx / n, P.y)) P.x += dx / n; if (!hit(P.lv, P.x, P.y + dy / n)) P.y += dy / n; P.lv = level(P.lv, P.x, P.y) } }
  const turn = (to, by) => { const d = Math.atan2(Math.sin(to - P.a), Math.cos(to - P.a)); P.a += Math.max(-by, Math.min(by, d)); return Math.abs(d) }
  function step(dt) {
    let f = (key.w || key.arrowup ? 1 : 0) - (key.s || key.arrowdown ? 1 : 0) - joy.y, s = (key.d ? 1 : 0) - (key.a ? 1 : 0), t = (key.arrowright ? 1 : 0) - (key.arrowleft ? 1 : 0) + joy.x * .8
    if (P.tour && (Math.abs(f) + Math.abs(s) + Math.abs(t) > .05)) { P.tour = false; tell('free') }
    const ox = P.x, oy = P.y
    if (P.tour) { const [x, y] = route[P.leg], D = Math.hypot(x - P.x, y - P.y), d = turn(Math.atan2(y - P.y, x - P.x), dt * 2.1); P.tilt *= 1 - Math.min(1, dt * 2)
      if (D > .04 && d < .5) { const v = Math.min(D, dt * 1.35 * (1 - d)); go(Math.cos(P.a) * v * .15 + (x - P.x) / D * v * .85, Math.sin(P.a) * v * .15 + (y - P.y) / D * v * .85) }
      if (Math.hypot(x - P.x, y - P.y) < .1 && ++P.leg == route.length) { P.tour = false; tell('done') } }
    else { P.a += t * dt * 1.9; const v = 1.7 * dt * (key.shift ? 1.7 : 1), n = Math.max(1, Math.hypot(f, s)); f /= n; s /= n; if (f || s) go((Math.cos(P.a) * f - Math.sin(P.a) * s) * v, (Math.sin(P.a) * f + Math.cos(P.a) * s) * v) }
    const far = Math.hypot(P.x - ox, P.y - oy); P.gait += far * 4.6; P.mv += ((far > .001 ? 1 : 0) - P.mv) * Math.min(1, dt * 8); P.z += (height(P.lv, P.x, P.y) - P.z) * Math.min(1, dt * 14)
    for (const q of doors) { const near = Math.abs(q.z - P.z) < 1.2 && Math.hypot(q.x - P.x, q.y - P.y) < 1.25; q.o += ((near ? 1 : 0) - q.o) * Math.min(1, dt * 4.5); if (q.k == 'slide') q.v.position[q.h ? 'x' : 'z'] = q.base[q.h ? 'x' : 'z'] - q.o * q.l * .92; else q.v.rotation.y = q.to * q.o }
    man.position.set(P.x, P.z, P.y); man.rotation.y = -P.a; for (const [g, s, k] of limb) g.rotation.z = Math.sin(P.gait) * s * k * P.mv
    // the camera follows outside, and moves to the person's eyes at the door
    const want = P.body || (P.lv == 0 && P.x < .2) ? (P.lv == 0 && P.x < 0 ? 3.2 : 2.1) : 0; back += (want - back) * Math.min(1, dt * 2.6)
    const cx = Math.cos(P.a), cy = Math.sin(P.a), eye = P.z + 1.56 + Math.sin(P.gait * 2) * .012 * P.mv; let b = 0; while (b < back && !hit(P.lv, P.x - cx * (b + .05), P.y - cy * (b + .05), .12)) b += .05
    b = Math.min(b, back); man.visible = b > .75; if (!man.visible) b = 0
    const up = Math.tan(P.tilt); cam.position.set(P.x - cx * b, eye + b * .16, P.y - cy * b); cam.lookAt(P.x + cx * 3, eye + up * 3 - b * .04, P.y + cy * 3) }
  let view, goal = null
  const set = (v, jump) => { view = v; const w = v == 'walk'; full.visible = w || v == 'outside'; cutG.visible = v == 'ground'; cutU.visible = v == 'upper'; trees.visible = full.visible; man.visible = w; ctl.enabled = !w; lamps.forEach(l => l.visible = w)
    cam.fov = w ? (box.clientWidth < box.clientHeight ? 78 : 66) : 42; cam.updateProjectionMatrix(); goal = null; if (w) return
    doors.forEach(q => { q.o = 0; q.v.rotation.y = 0; q.v.position.copy(q.base) })
    const [p, t] = V[v], k = box.clientWidth / box.clientHeight < 1 ? 1.45 : 1; goal = { t: new T.Vector3(...t), p: new T.Vector3(...p).sub(new T.Vector3(...t)).multiplyScalar(k).add(new T.Vector3(...t)) }; if (jump || matchMedia('(prefers-reduced-motion:reduce)').matches) { cam.position.copy(goal.p); ctl.target.copy(goal.t); goal = null } }
  ctl.addEventListener('start', () => goal = null)
  const size = () => { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h); cam.aspect = w / h; if (view == 'walk') cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix() }
  new ResizeObserver(size).observe(box); set('walk'); size(); step(.001)
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (view != 'walk' || !on || !/^(w|a|s|d|shift|arrow.*)$/.test(k)) return; key[k] = true; if (k != 'shift') e.preventDefault() })
  addEventListener('keyup', e => delete key[e.key.toLowerCase()]); addEventListener('blur', () => { for (const k in key) delete key[k] })
  let drag = null; const el = r.domElement
  el.addEventListener('pointerdown', e => { if (view == 'walk') { drag = [e.pointerId, e.clientX, e.clientY]; el.setPointerCapture(e.pointerId) } })
  el.addEventListener('pointermove', e => { if (view != 'walk' || !drag || drag[0] != e.pointerId) return; const dx = e.clientX - drag[1], dy = e.clientY - drag[2]; drag = [e.pointerId, e.clientX, e.clientY]; if (P.tour) { if (Math.abs(dx) + Math.abs(dy) < 3) return; P.tour = false; tell('free') } P.a -= dx * .0055; P.tilt = Math.max(-1, Math.min(1, P.tilt + dy * .004)) })
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => drag = null)
  const q = new T.Vector3(); let on = true, last = 0; new IntersectionObserver(e => on = e[0].isIntersecting).observe(box)
  r.setAnimationLoop(now => { const dt = Math.min(.06, (now - last) / 1000); last = now; if (!on) return
    for (const f of fans) f.rotation.y += dt * 5
    if (view == 'walk') { step(dt); tell('room', room(P.lv, P.x, P.y)) } else { if (goal) { cam.position.lerp(goal.p, .07); ctl.target.lerp(goal.t, .07); if (cam.position.distanceTo(goal.p) < .03) goal = null } ctl.update() }
    r.render(sc, cam)
    for (const { d, v, p } of tags) { const s = v == view; d.hidden = !s; if (s) { q.copy(p).project(cam); d.style.transform = `translate(-50%,-50%) translate(${(q.x + 1) / 2 * box.clientWidth}px,${(1 - q.y) / 2 * box.clientHeight}px)` } } })
  return { set, reset, step, P, joy, listen: f => tell = f, tour: () => { reset(); P.tour = true } }
}
