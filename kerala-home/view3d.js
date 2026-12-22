import * as T from 'three'
import { OrbitControls } from './lib/OrbitControls.js'
import { ft } from './plan.js'
import { F0, F1, make } from './walk.js'
export function start(box, labels, PL) {
  const { G, U, GW, UW, F, UF, w: W0, d: D0, sy, step: st, plot: [px, py, pw, pd], car, begin, route } = PL, { hit, level, height, room } = make(PL), uy = sy - .2, C = W0 / 2
  const r = new T.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; box.prepend(r.domElement)
  const sc = new T.Scene(); sc.background = new T.Color('#bfdcea'); sc.fog = new T.Fog('#bfdcea', 45, 110)
  const cam = new T.PerspectiveCamera(42, 1, .1, 200), ctl = new OrbitControls(cam, r.domElement)
  ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = 3; ctl.maxDistance = 42
  sc.add(new T.HemisphereLight('#e6f3ff', '#7d8a5c', 1.5))
  const sun = new T.DirectionalLight('#fff0d4', 3.1); sun.position.set(-13, 17, 13); sun.target.position.set(4, 0, 4); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .015; sc.add(sun, sun.target)
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o })
  const m = { wall: M('#f6f2e7'), low: M('#565c61'), wood: M('#5a3a28'), frame: M('#2c3135', { roughness: .5 }), door: M('#8a5534'), glass: M('#9cc9d4', { roughness: .1, metalness: .2, transparent: true, opacity: .55 }), floor: M('#d9c7ad', { roughness: .5 }), wet: M('#a9c9d3', { roughness: .4 }), out: M('#8d8a83', { roughness: .6 }), slab: M('#ded8ca'), grass: M('#7fa65a'), road: M('#6f7376'), pave: M('#c9bda9'), bed: M('#f4f4f0'), cloth: M('#33705c'), sofa: M('#4f7480'), steel: M('#c7ccd0', { metalness: .6, roughness: .35 }), black: M('#2b3032'), leaf: M('#3f8a49', { side: T.DoubleSide }), trunk: M('#8b7355'), car: M('#b9322b', { roughness: .3, metalness: .2 }), counter: M('#3b4044', { roughness: .3 }), brass: M('#c99a3b', { metalness: .7, roughness: .3 }) }
  const strip = document.createElement('canvas'); strip.width = 128; strip.height = 64; const c = strip.getContext('2d')
  for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(${25 + i * 3 % 5},${42 + i * 7 % 9}%,${35 + i * 5 % 11}%)`; c.fillRect(i * 16, 0, 16, 64); c.fillStyle = 'rgba(30,14,6,.6)'; c.fillRect(i * 16, 0, 2, 64) }
  const tx = new T.CanvasTexture(strip); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; m.clad = new T.MeshStandardMaterial({ map: tx, roughness: .6 }); m.rail = M('#bfe0e6', { roughness: .05, transparent: true, opacity: .32 })
  // box from plan coordinates: x, y (south), base height, width, depth, height
  const bx = (g, x, y, z, w, d, h, mat) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.set(x + w / 2, z + h / 2, y + d / 2); o.castShadow = o.receiveShadow = !mat.transparent; if (mat == m.clad) { const n = Math.max(w, d), u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n * 1.1) } g.add(o); return o }
  const cy = (g, x, y, z, a, h, mat, b = a) => { const o = new T.Mesh(new T.CylinderGeometry(b, a, h, 24), mat); o.position.set(x, z + h / 2, y); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  const doors = []
  const walls = (g, W, z, H, live) => { for (const [h, a, t, s, end, os] of W) {
    const seg = (p, q, lo, hi) => { hi = Math.min(hi, H); if (q - p > .001 && hi > lo) h ? bx(g, p, a, z + lo, q - p, t, hi - lo, m.wall) : bx(g, a, p, z + lo, t, q - p, hi - lo, m.wall) }
    const thin = (p, q, lo, hi, off, th, mat) => { hi = Math.min(hi, H); if (hi > lo) h ? bx(g, p, a + off, z + lo, q - p, th, hi - lo, mat) : bx(g, a + off, p, z + lo, th, q - p, hi - lo, mat) }
    let at = s
    for (const [k, p, l, e, d] of [...os].sort((i, j) => i[1] - j[1])) {
      const win = k == 'win', vent = k == 'vent', lo = win ? .9 : vent ? 1.6 : 0, hi = win ? 2.2 : 2.1, q = p + l, mid = t / 2 - .03
      seg(at, p, 0, H); seg(p, q, 0, lo); seg(p, q, hi, H); at = q
      thin(p, p + .06, lo, hi, -.02, t + .04, m.frame); thin(q - .06, q, lo, hi, -.02, t + .04, m.frame)
      if (H > hi) thin(p, q, hi - .06, hi, -.02, t + .04, m.frame)
      if (lo) { thin(p - .04, q + .04, lo, lo + .05, -.04, t + .08, m.frame); thin(p, q, lo, hi, t / 2 - .01, .02, m.glass); const n = win ? 3 : 2; for (let i = 1; i < n; i++) thin(p + l * i / n - .02, p + l * i / n + .02, lo, hi, mid, .06, m.frame); if (win) thin(p, q, lo + .9, lo + .94, mid, .06, m.frame) }
      else if (live) hang(g, h, a + t / 2, z, k, p + .06, l - .12, e, d)
      else if (H > hi || k == 'main') { thin(p + .06, q - .06, .02, hi - .06, mid, .05, m.door); if (k == 'main') { thin(p + l / 2 - .015, p + l / 2 + .015, 0, hi - .06, mid - .02, .08, m.frame); thin(p + l / 2 - .12, p + l / 2 - .07, 1, 1.12, mid - .04, .12, m.brass) } }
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
  const put = (g, L, z) => { for (const [k, x, y, w, d] of L) {
    if (k == 'bed') bed(g, x, y, z, w, d)
    if (k == 'ward') bx(g, x, y, z, w, d, 2, m.wood)
    if (k == 'wc') wc(g, x + w / 2, y + d, z)
    if (k == 'basin') bx(g, x, y, z + .75, w, d, .12, m.bed)
    if (k == 'sofa') { bx(g, x, y, z, w, d, .42, m.sofa); bx(g, x, y, z, w, .2, .8, m.sofa); for (const q of [x, x + w - .15]) bx(g, q, y, z, .15, d, .58, m.sofa); bx(g, x + .1, y + d + .05, z, w - .2, 1.1, .015, m.cloth) }
    if (k == 'table') bx(g, x, y, z, w, d, .38, m.wood)
    if (k == 'tv') { bx(g, x, y, z + .95, w, d, .62, m.black); }
    if (k == 'pooja') { bx(g, x, y, z, w, d, 1, m.wood); cy(g, x + w / 2, y + d / 2, z + 1, .07, .3, m.brass, .03) }
    if (k == 'dining') { const ty = y + .4, td = d - .8; bx(g, x, ty, z + .7, w, td, .05, m.wood); for (const a of [x + .05, x + w - .12]) for (const b of [ty + .05, ty + td - .12]) bx(g, a, b, z, .07, .07, .7, m.wood)
      for (const a of [x + .15, x + .8]) { bx(g, a, y + .03, z, .38, .34, .45, m.door); bx(g, a, y, z + .45, .38, .05, .45, m.door); bx(g, a, y + d - .37, z, .38, .34, .45, m.door); bx(g, a, y + d - .05, z + .45, .38, .05, .45, m.door) } }
    if (k == 'hob') { bx(g, x, y, z, w, d, .82, m.door); bx(g, x - .02, y, z + .82, w + .02, d, .05, m.counter); for (const b of [.2, .53]) cy(g, x + .3, y + b, z + .87, .11, .04, m.black) }
    if (k == 'sink') { bx(g, x, y, z, w, d, .82, m.door); bx(g, x, y - .02, z + .82, w, d + .02, .05, m.counter); bx(g, x + w - .85, y + .1, z + .865, .6, .36, .02, m.steel); bx(g, x, y + .2, z + 1.55, .5, .36, .75, m.door) } } }
  const furnG = g => put(g, F, F0 + .015), furnU = g => put(g, UF, F1 + .015)
  const fans = []
  const mid = n => { const q = G.find(r => r[0] == n); return [q[1] + q[3] / 2, q[2] + q[4] / 2] }, liv = mid('Living and dining'), b1 = mid('Main bedroom'), b2 = mid('Bedroom 2'), kit = mid('Kitchen')
  const decor = g => { const z = F0
    const cur = (x, y, w, d, b) => { for (let i = 0; i < 5; i++) { const t = i * .05; w ? (bx(g, x + t, y, b + .75, .035, .05, 1.6, m.cloth), bx(g, x + w - t, y, b + .75, .035, .05, 1.6, m.cloth)) : (bx(g, x, y + t, b + .75, .05, .035, 1.6, m.cloth), bx(g, x, y + d - t, b + .75, .05, .035, 1.6, m.cloth)) } }
    for (const [k, p, l] of GW[0][5]) if (k == 'win') cur(p - .05, .24, l + .1, 0, z)
    cur(.95, sy + 2.8, 1.5, 0, z); cur(.24, sy + .75, 0, 1.4, z); cur(.95, sy + 2.8, 1.5, 0, F1); cur(.24, sy + .45, 0, 2, F1)
    for (const [x, y, h] of [[...liv, z + 3], [...b1, z + 3], [...b2, z + 3], [...b1, F1 + 2.88]]) { cy(g, x, y, h - .4, .02, .4, m.steel); const f = new T.Group(); f.position.set(x, h - .42, y); f.add(new T.Mesh(new T.CylinderGeometry(.1, .1, .08, 16), m.steel)); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.55, .012, .12), m.wood), q = new T.Group(); b.position.x = .35; q.rotation.y = i * 2.094; q.add(b); f.add(q) } g.add(f); fans.push(f) } }
  // 18 risers of 175 mm: 13 up to the landing, then 5
  const stairs = (g, max) => { const s = .175; for (let i = 0; i < 12; i++) { const h = (i + 1) * s; if (h <= max) bx(g, 5.6, sy - 1 + i * .25, F0 + Math.max(0, h - .33), .9, .25, h - Math.max(0, h - .33), m.floor) }
    const L = 13 * s; if (L <= max) bx(g, 4.6, sy + 2, F0 + L - .15, 1.9, .9, .15, m.floor)
    for (let i = 0; i < 4; i++) { const h = L + (i + 1) * s; if (h <= max) bx(g, 4.6, sy + 1.75 - i * .25, F0 + h - .33, .95, .25, .33, m.floor) } }
  // site
  const site = new T.Group(), L = -px, N = -py; sc.add(site)
  bx(site, -45, -45, -.4, 100, 100, .38, m.grass); bx(site, L, N, -.1, pw, pd, .12, M('#8fb565')); bx(site, L - 5.2, -45, -.05, 4.4, 100, .06, m.road)
  for (let i = -40; i < 50; i += 4) bx(site, L - 3.05, i, .012, .12, 1.8, .01, m.bed)
  bx(site, L, st, .02, px - .4, 1.5, .03, m.pave); bx(site, L, car - .45, .02, px - .2, 2.6, .03, m.pave)
  const cw = (x, y, w, d) => { bx(site, x, y, 0, w, d, 1.1, m.wall); bx(site, x - .04, y - .04, 1.1, w + .08, d + .08, .07, m.low) }, g0 = car - .55, g1 = car + 2.25
  cw(L, N, pw, .12); cw(L, N + pd - .12, pw, .12); cw(L + pw - .12, N, .12, pd); cw(L, N, .12, py + st); cw(L, st + 1.5, .12, g0 - st - 1.5); cw(L, g1, .12, N + pd - g1)
  for (let i = 0; i < 9; i++) bx(site, L + .1 + i * .15, st - .02, .1, .06, .05, .95, m.low); bx(site, L + .1, st - .02, .9, 1.3, .06, .06, m.low); for (let i = 0; i < 16; i++) bx(site, L + .02, g0 + .05 + i * .17, .1, .05, .06, .95, m.low)
  cy(site, W0 + .8, -.2, 0, .5, .8, m.low); cy(site, W0 + .8, -.2, .8, .4, .01, m.black); bx(site, L + 1.2, 0, 0, 2, 1, .06, m.slab)
  bx(site, L + .25, car, .3, 3.7, 1.6, .55, m.car); bx(site, L + 1, car + .1, .85, 2, 1.4, .5, m.black); for (const x of [L + .95, L + 3.2]) for (const y of [car + .03, car + 1.57]) { const w = cy(site, x, y, .03, .3, .18, m.black); w.rotation.x = Math.PI / 2; w.position.y = .33 }
  const trees = new T.Group(); sc.add(trees)
  const palm = (x, y, h) => { cy(trees, x, y, 0, .17, h, m.trunk, .1); for (let i = 0; i < 11; i++) { const a = i * .571, n = [], id = []; for (let k = 0; k <= 7; k++) { const t = k / 7, R = 2.3 * t, z = h + .75 * t - 1.9 * t * t, w = .3 * Math.sin(Math.PI * (t * .88 + .1)); for (const s of [-1, 0, 1]) n.push(x + Math.cos(a) * R - Math.sin(a) * w * s, z - Math.abs(s) * .13, y + Math.sin(a) * R + Math.cos(a) * w * s); if (k) for (const j of [0, 1]) { const b = (k - 1) * 3 + j; id.push(b, b + 1, b + 3, b + 1, b + 4, b + 3) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(n, 3)); q.setIndex(id); q.computeVertexNormals(); const o = new T.Mesh(q, m.leaf); o.castShadow = true; trees.add(o) } }
  palm(L + .8, -.5, 5.4); palm(W0 + 3.6, 3, 7.5); palm(W0 + 3.4, D0 + .7, 6.6); palm(3, D0 + 3.7, 7); palm(5, -4, 7.2); palm(-1, -3.6, 6)
  const bush = (x, y, s) => { const o = new T.Mesh(new T.IcosahedronGeometry(s, 1), m.leaf); o.position.set(x, s * .7, y); o.castShadow = true; site.add(o) }
  for (let y = .3; y < st - .5; y += .7) bush(-.45, y, .34); for (let x = 1; x < W0; x += 2) bush(x, D0 + .7, .31)
  // plinth and steps, shared by every view
  const base = new T.Group(); sc.add(base); bx(base, -.08, -.08, 0, W0 + .16, D0 + .16, F0 - .02, m.low); floors(base, G, F0)
  for (let i = 0; i < 3; i++) bx(base, -.3 * (i + 1), st, 0, .3, 1.5, [.3, .28, .13][i], m.out); bx(base, W0 - .1, sy + .05, 0, .7, 1, .25, m.low)
  const full = new T.Group(), cutG = new T.Group(), cutU = new T.Group(); sc.add(full, cutG, cutU)
  const lower = (g, live) => { walls(g, GW, F0, 3, live)
    for (const [x, y, w, d] of [[0, 0, W0, sy], [0, sy, 4.6, 3.1], [4.6, sy, .95, 1], [6.5, sy, W0 - 6.5, 3.1], [4.6, sy + 2.9, 1.9, .2]]) bx(g, x, y, F0 + 3, w, d, .15, m.slab)
    // flat concrete sunshade: deep over the entrance, slim on the other sides
    bx(g, -.95, -.5, 3.42, .95, D0 + 1, .16, m.wall); bx(g, 0, -.5, 3.42, W0 + .5, .5, .12, m.wall); bx(g, 0, D0, 3.42, W0 + .5, .5, .12, m.wall); bx(g, W0, 0, 3.42, .5, D0, .12, m.wall); bx(g, -.98, -.5, 3.42, .03, D0 + 1, .16, m.low)
    bx(g, -.9, st - .16, .02, .14, .14, 3.4, m.low); bx(g, -.03, sy - .1, F0, .03, .75, 2.97, m.clad); bx(g, -.03, sy + 2.25, F0, .03, .75, 2.97, m.clad)
    const pp = (x, y, w, d) => { bx(g, x, y, F1, w, d, .85, m.wall); bx(g, x - .03, y - .03, F1 + .85, w + .06, d + .06, .06, m.low) }
    pp(0, 0, W0, .1); pp(W0 - .1, 0, .1, D0); pp(6.7, D0 - .1, W0 - 6.7, .1)
    bx(g, .03, .1, F1 + .05, .025, uy - .1, .85, m.rail); bx(g, .01, .1, F1 + .9, .06, uy - .1, .05, m.low); for (let y = .1; y < uy; y += 1) bx(g, .01, y, F1, .06, .05, .9, m.low) }
  lower(full, true); walls(full, UW, F1, 2.9, true); floors(full, U, F1 + .02); furnG(full); furnU(full); stairs(full, 9)
  bx(full, .1, sy - .1, F1 + 2.88, 6.5, 3.1, .06, m.slab); bx(full, 5.55, sy, F1, .05, 1, .85, m.wood); bx(full, 5.56, sy - 1, F0, .04, 1, .9, m.wood); bx(full, 6.5, sy - 1, F0, .04, 1, .9, m.wood)
  decor(full)
  // modern flat roof: a slab with a dark edge, a low parapet, and a picture frame round the front window
  { const z = F1 + 2.94, d = 3.3; bx(full, -.85, uy - .45, z, 8, d + .9, .16, m.wall); bx(full, -.88, uy - .48, z + .16, 8.06, d + .96, .07, m.low); bx(full, 0, uy, z + .23, 6.7, d, .3, m.wall)
    const a = uy + .5, e = uy + 2.8; for (const y of [a, e]) bx(full, -.4, y, F1 + .72, .42, .1, 1.68, m.wall); bx(full, -.4, a, F1 + .62, .42, e - a + .1, .1, m.wall); bx(full, -.4, a, F1 + 2.4, .42, e - a + .1, .1, m.wall)
    bx(full, -.035, uy, F1, .035, .5, 2.94, m.clad); bx(full, -.035, uy + 2.9, F1, .035, .4, 2.94, m.clad); for (let i = 0; i < 6; i++) bx(full, 5.1 + i * .16, D0, F1 + .3, .05, .12, 2.6, m.clad)
    cy(full, 5.6, uy + 1.7, z + .23, .5, 1.05, m.black) }
  walls(cutG, GW, F0, 1.35); furnG(cutG); stairs(cutG, 1.6)
  lower(cutU); floors(cutU, U, F1 + .02); walls(cutU, UW, F1, 1.35); furnU(cutU); stairs(cutU, 9); bx(cutU, 5.55, sy, F1, .05, 1, .85, m.wood)
  const mk = (a, z, v) => a.filter(q => !['Entrance', 'Hall'].includes(q[0])).map(q => { const d = document.createElement('div'); d.innerHTML = `<b>${q[0]}</b>${q[0] == 'Stairs' || q[0] == 'Lobby' ? '' : `<br>${ft(q[3])} × ${ft(q[4])}`}`; labels.append(d); return { d, v, p: new T.Vector3(q[1] + q[3] / 2, z, q[2] + q[4] / 2) } })
  const tags = [...mk(G, F0 + 1, 'ground'), ...mk(U, F1 + 1, 'upper'), ...mk([['Terrace', 0, 0, W0, uy]], F1 + .3, 'upper')]
  const V = { outside: [[-12.5, 5.8, D0 + 6.5], [C - 1.2, 2.9, D0 / 2]], ground: [[C - 2.3, 14, D0 + 5.7], [C, .4, D0 / 2]], upper: [[C - 5.7, 14, D0 + 7.7], [C - .3, 3.4, D0 / 2 + .8]] }
  // the person: shirt and a white mundu
  const man = new T.Group(), limb = []; sc.add(man)
  { const skin = M('#9a6645'), shirt = M('#2f6fa3'), mundu = M('#f7f3e6'), ball = (x, y, z, a, mat, sy = 1) => { const o = new T.Mesh(new T.SphereGeometry(a, 20, 14), mat); o.position.set(x, y, z); o.scale.y = sy; o.castShadow = true; man.add(o); return o }
    const tube = (g, x, y, z, a, b, h, mat) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 18), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }
    tube(man, 0, .6, 0, .16, .2, .72, mundu).scale.z = 1.15; tube(man, 0, .26, 0, .203, .205, .035, m.brass).scale.z = 1.15; const tor = tube(man, 0, 1.18, 0, .2, .155, .5, shirt); tor.scale.x = .68
    ball(0, 1.42, 0, .19, shirt, .45).scale.x = .7; tube(man, 0, 1.49, 0, .05, .055, .12, skin); ball(0, 1.63, 0, .105, skin, 1.2); ball(-.018, 1.675, 0, .112, m.black, 1); ball(.1, 1.62, 0, .02, skin)
    for (const s of [-1, 1]) { const l = new T.Group(); l.position.set(0, .5, s * .09); tube(l, 0, -.2, 0, .055, .045, .46, skin); const f = new T.Mesh(new T.BoxGeometry(.24, .06, .09), m.wood); f.position.set(.05, -.46, 0); f.castShadow = true; l.add(f); man.add(l)
      const a = new T.Group(); a.position.set(0, 1.4, s * .24); tube(a, 0, -.12, 0, .06, .05, .28, shirt); tube(a, 0, -.37, 0, .04, .033, .28, skin); const n = new T.Mesh(new T.SphereGeometry(.045, 10, 8), skin); n.position.y = -.53; a.add(n); man.add(a); limb.push([l, s, .42], [a, -s, .5]) } }
  const lamps = [[...liv, F0 + 2.4], [...kit, F0 + 2.4], [...b2, F0 + 2.3], [...b1, F0 + 2.3], [...b1, F1 + 2.3], [5.3, sy + 1.3, F1 + 1.9]].map(([x, y, z]) => { const l = new T.PointLight('#ffe2b8', 6, 6, 1.6); l.position.set(x, z, y); sc.add(l); return l })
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
