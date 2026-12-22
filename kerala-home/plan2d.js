import { G, U, GW, UW, ft } from './plan.js'
const R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`
const L = (x, y, a, b, c = 'var(--fur)', w = .025) => `<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none"/>`
const T = (x, y, s, z = .2, e = '') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="var(--ink)" ${e}>${s}</text>`
const B = (x, y, w, h, r = .05) => R(x, y, w, h, 'none', `rx="${r}" stroke="var(--fur)" stroke-width=".025"`)
const C = (x, y, r, c = 'var(--fur)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width=".025"/>`
const col = { out: 'var(--out)', wet: 'var(--wet)', room: 'var(--room)' }
const leaf = (h, f, p, q, d) => { // hinge p, latch q, on face f
  const l = Math.abs(q - p), z = f + d * l, at = (a, b) => h ? `${a} ${b}` : `${b} ${a}`
  const sweep = (h ? 1 : 0) ^ (q > p ? 1 : 0) ^ (d > 0 ? 1 : 0) ? 1 : 0
  return `<path d="M${at(p, f)}L${at(p, z)}" stroke="var(--tile)" stroke-width=".045"/><path d="M${at(p, z)}A${l} ${l} 0 0 ${sweep ? 1 : 0} ${at(q, f)}" fill="none" stroke="var(--tile)" stroke-width=".018"/>`
}
const wall = ([h, a, t, s, e]) => h ? R(s, a, e - s, t, 'var(--wall)') : R(a, s, t, e - s, 'var(--wall)')
const open = ([h, a, t, , , os]) => os.map(([k, s, l, e, d]) => {
  let o = h ? R(s, a - .01, l, t + .02, 'var(--room)') : R(a - .01, s, t + .02, l, 'var(--room)')
  const ln = (c, w, p, q, m) => h ? L(p, m, q, m, c, w) : L(m, p, m, q, c, w)
  if (k == 'win' || k == 'vent') return o + [.02, t / 2, t - .02].map(m => ln('var(--wall)', .025, s, s + l, a + m)).join('')
  const f = d > 0 ? a + t : a
  if (k == 'slide') return o + ln('var(--tile)', .05, s - .1, s + l, f + d * .05)
  if (k == 'main') return o + leaf(h, f, s, s + l / 2, d) + leaf(h, f, s + l, s + l / 2, d)
  return o + (e ? leaf(h, f, s + l, s, d) : leaf(h, f, s, s + l, d))
}).join('')
const lab = ([n, x, y, w, d, c, a, b]) => {
  if (!a || n == 'Entrance') return a ? T(a, b, n, .17) : ''
  const small = w < 1.5, z = small ? .165 : .22, s = n.replace(/^(Shared|Upper) bath/, 'Bath')
  return T(a, b, s, z, 'font-weight="700"') + T(a, b + z * 1.15, ft(w) + ' ×', z * .92, small ? '' : 'visibility="hidden"') + (small ? T(a, b + z * 2.2, ft(d), z * .92) : T(a, b + z * 1.15, `${ft(w)} × ${ft(d)}`, z * .92) + T(a, b + z * 2.2, `${w.toFixed(1)} × ${d.toFixed(1)} m`, z * .85, 'opacity=".75"'))
}
const bed = (x, y, w, h) => B(x, y, w, h) + B(x + .1, y + h - .42, w / 2 - .15, .32) + B(x + w / 2 + .05, y + h - .42, w / 2 - .15, .32)
const wc = (x, y) => B(x - .19, y - .2, .38, .2) + `<ellipse cx="${x}" cy="${y - .4}" rx=".16" ry=".22" fill="none" stroke="var(--fur)" stroke-width=".025"/>`
const dim = (x, y, a, b, s) => x == a ? L(x, y, x, b, 'var(--mute)') + L(x - .08, y, x + .08, y, 'var(--mute)') + L(x - .08, b, x + .08, b, 'var(--mute)') + `<g transform="translate(${x - .1} ${(y + b) / 2}) rotate(-90)">${T(0, 0, s)}</g>`
  : L(x, y, a, y, 'var(--mute)') + L(x, y - .08, x, y + .08, 'var(--mute)') + L(a, y - .08, a, y + .08, 'var(--mute)') + T((x + a) / 2, y - .1, s)
const north = (x, y) => `<path d="M${x} ${y - .45}L${x + .19} ${y + .15}L${x} ${y + .03}L${x - .19} ${y + .15}Z" fill="var(--tile)"/>` + T(x, y - .53, 'N', .26, 'font-weight="700"')
const rooms = a => a.map(r => R(r[1], r[2], r[3], r[4], col[r[5]])).join('')
const svg = (b, t, vb) => `<svg viewBox="${vb}" role="img" aria-label="${t}">${b}</svg>`
export function groundPlan() {
  let o = rooms(G) + R(5.5, 4.5, 1.05, .22, 'var(--room)') + GW.map(wall).join('') + GW.map(open).join('')
  for (let i = 0; i <= 12; i++) o += L(5.6, 3.7 + i * .25, 6.5, 3.7 + i * .25)
  for (let i = 0; i <= 4; i++) o += L(4.6, 6.7 - i * .25, 5.55, 6.7 - i * .25)
  o += L(5.6, 3.7, 5.6, 6.7) + L(6.05, 3.75, 6.05, 6.5, 'var(--tile)', .04) + `<path d="M5.93 6.32L6.05 6.55L6.17 6.32" fill="none" stroke="var(--tile)" stroke-width=".04"/>` + T(6.05, 3.6, 'Up') + T(5.08, 5.2, 'Store', .16) + T(5.08, 5.4, 'under', .16)
  o += bed(.3, .85, 1.4, 1.95) + bed(.35, 5.75, 1.5, 1.8) + B(2.6, 6.75, .55, .8) + B(3.6, .3, 1.9, .7, .1) + B(3.4, 1.15, .7, 1.4, .1) + B(4.5, 1.25, .8, .45)
  o += B(6.9, 1.7, 1.35, .8) + [7.05, 7.7].map(x => B(x, 1.3, .38, .32) + B(x, 2.58, .38, .32)).join('') + T(7.57, 2.17, 'Dining', .18) + R(8.2, .22, .58, .5, 'var(--out)') + T(8.49, .92, 'Pooja', .16)
  o += `<path d="M8.25 5.75V7.05H6.62" fill="none" stroke="var(--fur)" stroke-width=".025"/>` + C(8.52, 5.95, .11, 'var(--tile)') + C(8.52, 6.28, .11, 'var(--tile)') + T(8.07, 6.0, 'Hob', .15) + B(7.35, 7.13, .6, .36) + T(7.1, 7.38, 'Sink', .15) + wc(3.9, 7.55) + B(4.12, 5.45, .35, .32, .1)
  o += G.map(lab).join('') + L(-.55, 3.75, 1.25, 3.75, 'var(--tile)', .045) + `<path d="M1.08 3.63L1.3 3.75L1.08 3.87" fill="none" stroke="var(--tile)" stroke-width=".045"/>`
  return svg(o + dim(0, -.3, 9, -.3, `${ft(9)} · 9.0 m`) + dim(-.7, 0, -.7, 7.8, `${ft(7.8)} · 7.8 m`) + north(9.6, .8), 'Ground floor plan', '-1.1 -.75 11.2 8.75')
}
export function upperPlan() {
  let o = R(0, 0, 9, 7.8, 'var(--out)', 'stroke="var(--fur)" stroke-width=".08"') + rooms(U) + R(4.45, 4.7, .2, .95, 'var(--room)') + UW.map(wall).join('') + UW.map(open).join('')
  for (let i = 4; i <= 12; i++) o += L(5.6, 3.7 + i * .25, 6.5, 3.7 + i * .25)
  for (let i = 0; i <= 4; i++) o += L(4.6, 6.7 - i * .25, 5.55, 6.7 - i * .25)
  o += L(5.58, 4.7, 5.58, 6.7, 'var(--wall)', .06) + T(5.08, 5.25, 'Landing', .16) + L(5.08, 6.6, 5.08, 5.4, 'var(--tile)', .04)
  o += bed(.35, 5.75, 1.5, 1.8) + B(2.6, 6.95, .55, .6) + wc(3.9, 7.55) + T(4.5, 2.1, 'Open terrace', .28, 'font-weight="700"') + T(4.5, 2.45, 'Clothes drying, water tank, room to extend later') + T(7.85, 6.2, 'Kitchen roof')
  return svg(o + U.map(lab).join('') + dim(0, 8.25, 6.7, 8.25, `${ft(6.7)} · 6.7 m`) + dim(-.3, 4.5, -.3, 7.8, `${ft(3.3)} · 3.3 m`) + north(9.6, .8), 'Upper floor plan', '-1.1 -.2 11.2 8.65')
}
