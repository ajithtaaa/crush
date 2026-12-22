// Single source of dimensions, in metres. x runs east from the front wall, y runs south from the north wall.
export const SF = 10.7639
export const ground = { w: 9, d: 7.8 }
export const upper = { x: 0, y: 4.5, w: 6.7, d: 3.3 }
// name, x, y, w, d, colour, label x, label y
export const G = [
  ['Sit-out', 0, 3, 1.4, 1.5, 'out', .7, 4.0],
  ['Living and dining', 3.3, .2, 5.5, 4.3, 'room', 5.3, 2.2],
  ['Entrance', 1.6, 3, 1.7, 1.5, 'room', 2.75, 3.7],
  ['Bedroom 2', .2, .2, 3, 2.7, 'room', 2.35, .75],
  ['Main bedroom', .2, 4.7, 3, 2.9, 'room', 1.2, 5.05],
  ['Shared bath', 3.3, 4.7, 1.2, 2.9, 'wet', 3.9, 5.95],
  ['Stairs', 4.6, 4.7, 1.9, 2.9, 'room', 0, 0],
  ['Kitchen', 6.6, 4.7, 2.2, 2.9, 'room', 7.5, 6.2]]
export const U = [
  ['Upper bedroom', .2, 4.7, 3, 2.9, 'room', 1.5, 5.15],
  ['Lobby', 3.3, 4.7, 1.2, .95, 'room', 3.9, 5.2],
  ['Upper bath', 3.3, 5.75, 1.2, 1.85, 'wet', 3.9, 6.2],
  ['Stairs', 4.6, 4.7, 1.9, 2.9, 'room', 0, 0]]
// along x?, face, thickness, start, end, openings [kind, start, length, hinge at far end?, swing side]
export const GW = [
  [1, 0, .2, 0, 9, [['win', 1, 1.4], ['win', 4, 1.5], ['win', 6.6, 1.2]]],
  [1, 7.6, .2, 0, 9, [['win', 1, 1.4], ['vent', 3.6, .6], ['win', 7.1, 1.2]]],
  [0, 0, .2, 0, 3, [['win', .9, 1.3]]],
  [0, 0, .2, 4.5, 7.8, [['win', 5.5, 1.3]]],
  [0, 8.8, .2, 0, 7.8, [['win', 1.5, 1.5], ['door', 4.85, .8, 0, -1], ['win', 6.2, 1]]],
  [0, 1.4, .2, 3, 4.5, [['main', 3.2, 1.1, 0, 1]]],
  [1, 2.9, .1, 0, 3.3, [['door', 2.2, .9, 1, -1]]],
  [0, 3.2, .1, .2, 3, []],
  [1, 4.5, .2, 0, 5.55, [['door', 2.2, .9, 0, 1], ['door', 3.55, .7, 1, 1]]],
  [1, 4.5, .2, 6.5, 9, [['door', 6.75, .8, 0, 1]]],
  [0, 3.2, .1, 4.7, 7.6, [['slide', 5.75, .7, 0, -1]]],
  [0, 4.5, .1, 4.7, 7.6, []],
  [0, 6.5, .1, 4.7, 7.6, []]]
export const UW = [
  [1, 4.5, .2, 0, 6.7, [['win', 1, 1.2], ['door', 3.5, .8, 1, -1]]],
  [1, 7.6, .2, 0, 6.7, [['win', 1, 1.4], ['vent', 3.6, .6], ['win', 5, 1.1]]],
  [0, 0, .2, 4.5, 7.8, [['win', 5.5, 1.3]]],
  [0, 6.5, .2, 4.5, 7.8, [['win', 5.6, 1]]],
  [0, 3.2, .1, 4.7, 7.6, [['door', 4.78, .8, 0, -1], ['slide', 6.1, .7, 0, -1]]],
  [1, 5.65, .1, 3.3, 4.6, []],
  [0, 4.5, .1, 5.65, 7.6, []]]
export const ft = m => { const i = Math.round(m * 39.3701); return `${Math.floor(i / 12)}′${i % 12}″` }
