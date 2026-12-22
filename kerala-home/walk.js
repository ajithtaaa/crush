// Who can stand where: collisions, floor heights and the guided route. Metres, same axes as plan.js.
import { G, U, GW, UW } from './plan.js'
export const F0 = .45, F1 = 3.6, R = .2
const isDoor = k => ['main', 'door', 'slide'].includes(k)
const solid = W => W.flatMap(([h, a, t, s, e, os]) => { const out = []; let at = s
  for (const [, p, l] of os.filter(o => isDoor(o[0])).sort((i, j) => i[1] - j[1])) { out.push([at, p]); at = p + l }
  out.push([at, e]); return out.filter(([p, q]) => q > p).map(([p, q]) => h ? [p, a, q - p, t] : [a, p, t, q - p]) })
export const block = [[...solid(GW),
  [.3, .85, 1.4, 1.95], [.35, 5.75, 1.5, 1.8], [2.6, 6.75, .55, .8], [3.6, .25, 1.9, .75], [3.35, 1.15, .75, 1.4], [4.5, 1.25, .8, .45], [6.9, 1.28, 1.35, 1.62], [8.2, .22, .58, .5], [8.23, 5.75, .57, 1.85], [6.6, 7.03, 1.65, .57], [3.7, 6.95, .4, .6], [4.12, 5.45, .36, .34],
  [5.55, 3.7, .05, 3], [6.5, 3.7, .05, 1], // stair sides
  [-4.8, -1.2, 15.4, .12], [-4.8, 9.18, 15.4, .12], [10.48, -1.2, .12, 10.5], [-4.8, -1.2, .12, 4.2], [-4.8, 4.5, .12, 4.8], [-4.8, 2.95, 1.45, .1], // compound wall and open gate
  [-4.5, 5.95, 3.9, 1.6], [9.3, -.7, 1, 1], [-4.15, -.65, .3, .3], [1, 4.36, .9, .14]],
[...solid(UW), [.35, 5.75, 1.5, 1.8], [2.6, 6.95, .55, .6], [3.7, 6.95, .4, .6], [5.55, 4.7, .05, 2],
  [0, 0, 9, .1], [8.9, 0, .1, 7.8], [6.7, 7.7, 2.3, .1], [0, 0, .1, 4.5], [7.2, 6.4, 1, 1]]]
export const hit = (lv, x, y, r = R) => x < -9.5 || x > 12 || y < -9 || y > 14 || block[lv].some(([a, b, w, d]) => { const p = x - Math.max(a, Math.min(x, a + w)), q = y - Math.max(b, Math.min(y, b + d)); return p * p + q * q < r * r })
// The two flights share one landing; crossing its middle changes level.
export const level = (lv, x, y) => x > 4.6 && x < 6.5 && y > 6.7 && y < 7.6 ? (x < 5.575 ? 1 : 0) : lv
export const height = (lv, x, y) => {
  if (lv) return x > 4.6 && x < 5.58 && y > 5.7 ? F1 - (Math.min(y, 6.7) - 5.7) * .875 : F1
  if (x > 5.57 && x < 6.5 && y > 3.7 && y < 7.6) return F0 + Math.min(1, (y - 3.7) / 3) * 2.275
  if (x >= 0 && x <= 9 && y >= 0 && y <= 7.8) return F0
  if (y > 3 && y < 4.5 && x > -.9 && x < 0) return F0 * (x + .9) / .9
  if (y > 4.75 && y < 5.75 && x > 9 && x < 9.6) return F0 * (9.6 - x) / .6
  return .02 }
export const room = (lv, x, y) => { const r = (lv ? U : G).find(q => x >= q[1] - .1 && x <= q[1] + q[3] + .1 && y >= q[2] - .1 && y <= q[2] + q[4] + .1); return r ? r[0] : lv ? 'Open terrace' : x < -4.8 ? 'Road' : 'Garden' }
export const begin = [-7, 3.75]
export const route = [[-1.4, 3.75], [1, 3.75], [2.6, 3.72], [4.7, 3.3], [7.15, 3.4], [7.15, 5.6], [7.15, 3.4], [5, 3.3], [2.65, 3.75], [2.65, 5.2], [2.65, 3.75], [2.65, 2.3], [2.65, 3.75], [4.8, 3.3], [6.05, 3.2], [6.05, 7.15], [5.08, 7.15], [5.08, 5.2], [3.9, 5.17], [2.3, 5.2], [3.9, 5.17], [3.9, 3.6], [1.4, 2.2]]
