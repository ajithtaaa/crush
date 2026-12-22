import { ft } from './plan.js'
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
  if (!a || n == 'Entrance' || n == 'Hall') return a ? T(a, b, n, .17) : ''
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
const draw = L => L.map(([k, x, y, w, d]) => ({
  bed: () => bed(x, y, w, d), ward: () => B(x, y, w, d), sofa: () => B(x, y, w, d, .1), table: () => B(x, y, w, d), basin: () => B(x, y, w, d, .1), wc: () => wc(x + w / 2, y + d),
  tv: () => R(x, y, w, .05, 'var(--ink)'), pooja: () => R(x, y, w, d, 'var(--out)') + T(x + w / 2, y > 3 ? y - .07 : y + d + .18, 'Pooja', .15),
  dining: () => B(x, y + .4, w, d - .8) + [.15, .8].map(a => B(x + a, y + .02, .38, .32) + B(x + a, y + d - .34, .38, .32)).join('') + T(x + w / 2, y + d / 2 + .06, 'Dining', .17),
  hob: () => B(x, y, w, d) + C(x + .3, y + .2, .11, 'var(--tile)') + C(x + .3, y + .53, .11, 'var(--tile)'), sink: () => B(x, y, w, d) + B(x + w - .85, y + .1, .6, .36) })[k]()).join('')
const flight2 = sy => [0, 1, 2, 3, 4].map(i => L(4.6, sy + 2 - i * .25, 5.55, sy + 2 - i * .25)).join('')
export function groundPlan(P, bare) {
  const { G, GW, F, w, d, sy, step } = P
  let o = rooms(G) + R(5.5, sy - .2, 1.05, .22, 'var(--room)') + GW.map(wall).join('') + GW.map(open).join('')
  for (let i = 0; i <= 12; i++) o += L(5.6, sy - 1 + i * .25, 6.5, sy - 1 + i * .25)
  o += flight2(sy) + L(5.6, sy - 1, 5.6, sy + 2) + draw(F)
  if (bare) return svg(o, P.name, `-.1 -.1 ${w + .2} ${d + .2}`)
  o += L(6.05, sy - .95, 6.05, sy + 1.8, 'var(--tile)', .04) + `<path d="M5.93 ${sy + 1.62}L6.05 ${sy + 1.85}L6.17 ${sy + 1.62}" fill="none" stroke="var(--tile)" stroke-width=".04"/>` + T(6.05, sy - 1.1, 'Up') + T(5.08, sy + .5, 'Store', .16) + T(5.08, sy + .7, 'under', .16)
  const e = step + .75; o += G.map(lab).join('') + L(-.55, e, 1.25, e, 'var(--tile)', .045) + `<path d="M1.08 ${e - .12}L1.3 ${e}L1.08 ${e + .12}" fill="none" stroke="var(--tile)" stroke-width=".045"/>`
  return svg(o + dim(0, -.3, w, -.3, `${ft(w)} · ${w.toFixed(1)} m`) + dim(-.7, 0, -.7, d, `${ft(d)} · ${d.toFixed(1)} m`) + north(w + .6, .8), 'Ground floor plan', `-1.1 -.75 ${w + 2.2} ${d + .95}`)
}
export function upperPlan(P) {
  const { U, UW, UF, w, d, sy } = P
  let o = R(0, 0, w, d, 'var(--out)', 'stroke="var(--fur)" stroke-width=".08"') + rooms(U) + R(4.45, sy, .2, .95, 'var(--room)') + UW.map(wall).join('') + UW.map(open).join('')
  for (let i = 4; i <= 12; i++) o += L(5.6, sy - 1 + i * .25, 6.5, sy - 1 + i * .25)
  o += flight2(sy) + L(5.58, sy, 5.58, sy + 2, 'var(--wall)', .06) + T(5.08, sy + .55, 'Landing', .16) + L(5.08, sy + 1.9, 5.08, sy + .7, 'var(--tile)', .04) + draw(UF)
  o += T(w / 2, sy - 2.3, 'Open terrace', .28, 'font-weight="700"') + T(w / 2, sy - 1.95, 'Glass rail on the front side, room to extend later')
  return svg(o + U.map(lab).join('') + dim(0, d + .45, 6.7, d + .45, `${ft(6.7)} · 6.7 m`) + dim(-.3, sy - .2, -.3, d, `${ft(3.3)} · 3.3 m`) + north(w + .6, .8), 'Upper floor plan', `-1.1 -.2 ${w + 2.2} ${d + .85}`)
}
