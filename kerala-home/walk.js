// Who can stand where in a plan: collisions, floor heights and room names. Metres, same axes as plan.js.
export const F0 = .45, F1 = 3.6, R = .2
const isDoor = k => ['main', 'door', 'slide'].includes(k)
const solid = W => W.flatMap(([h, a, t, s, e, os]) => { const out = []; let at = s
  for (const [, p, l] of os.filter(o => isDoor(o[0])).sort((i, j) => i[1] - j[1])) { out.push([at, p]); at = p + l }
  out.push([at, e]); return out.filter(([p, q]) => q > p).map(([p, q]) => h ? [p, a, q - p, t] : [a, p, t, q - p]) })
const things = F => F.filter(f => f[0] != 'tv').map(f => f.slice(1))
export const make = P => {
  const { w: W, d: D, sy, step: st, plot: [px, py, pw, pd], car } = P, s2 = sy + 2
  const block = [[...solid(P.GW), ...things(P.F), [5.55, sy - 1, .05, 3], [6.5, sy - 1, .05, 1],
    [-px, -py, pw, .12], [-px, pd - py - .12, pw, .12], [pw - px - .12, -py, .12, pd], [-px, -py, .12, py + st], [-px, st + 1.5, .12, pd - py - st - 1.5], [-px, st - .05, 1.45, .1],
    [-px + .25, car, 3.75, 1.6], [W + .3, -.7, 1, 1], [-px + .65, -.65, .3, .3]],
  [...solid(P.UW), ...things(P.UF), [5.55, sy, .05, 2], [0, 0, W, .1], [W - .1, 0, .1, D], [6.7, D - .1, W - 6.7, .1], [0, 0, .1, sy - .2], [7.2, D - 1.4, 1, 1]]]
  const hit = (lv, x, y, r = R) => x < -px - 4.7 || x > pw - px + 1.5 || y < -9 || y > 14 || block[lv].some(([a, b, w, d]) => { const p = x - Math.max(a, Math.min(x, a + w)), q = y - Math.max(b, Math.min(y, b + d)); return p * p + q * q < r * r })
  // The two flights share one landing; crossing its middle changes level.
  const level = (lv, x, y) => x > 4.6 && x < 6.5 && y > s2 && y < sy + 2.9 ? (x < 5.575 ? 1 : 0) : lv
  const height = (lv, x, y) => {
    if (lv) return x > 4.6 && x < 5.58 && y > sy + 1 ? F1 - (Math.min(y, s2) - sy - 1) * .875 : F1
    if (x > 5.57 && x < 6.5 && y > sy - 1 && y < sy + 2.9) return F0 + Math.min(1, (y - sy + 1) / 3) * 2.275
    if (x >= 0 && x <= W && y >= 0 && y <= D) return F0
    if (y > st && y < st + 1.5 && x > -.9 && x < 0) return F0 * (x + .9) / .9
    if (y > sy + .05 && y < sy + 1.05 && x > W && x < W + .6) return F0 * (W + .6 - x) / .6
    return .02 }
  const room = (lv, x, y) => { const r = (lv ? P.U : P.G).find(q => x >= q[1] - .1 && x <= q[1] + q[3] + .1 && y >= q[2] - .1 && y <= q[2] + q[4] + .1); return r ? r[0] : lv ? 'Open terrace' : x < -px ? 'Road' : 'Garden' }
  return { hit, level, height, room } }
