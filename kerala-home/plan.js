// Three plans, in metres. x runs east from the front wall, y runs south from the north wall.
// Rooms:     name, x, y, w, d, colour, label x, label y
// Walls:     along x?, face, thickness, start, end, openings [kind, start, length, hinge at far end?, swing side]
// Furniture: kind, x, y, w, d. The 3D model, the floor plans and the collisions all read these lists.
export const SF = 10.7639
export const ft = m => { const i = Math.round(m * 39.3701); return `${Math.floor(i / 12)}′${i % 12}″` }
// The stairs, both bathrooms, the main bedroom and the upper floor are one block, placed by sy, its inner north edge.
const block = sy => ({
  rooms: [['Main bedroom', .2, sy, 3, 2.9, 'room', 1.2, sy + .35], ['Shared bath', 3.3, sy, 1.2, 2.9, 'wet', 3.9, sy + 1.25], ['Stairs', 4.6, sy, 1.9, 2.9, 'room', 0, 0]],
  walls: [[0, 0, .2, sy - .2, sy + 3.1, [['win', sy + .8, 1.3]]], [1, sy - .2, .2, 0, 5.55, [['door', 2.2, .9, 0, 1], ['door', 3.55, .7, 1, 1]]],
    [0, 3.2, .1, sy, sy + 2.9, [['slide', sy + 1.05, .7, 0, -1]]], [0, 4.5, .1, sy, sy + 2.9, []], [0, 6.5, .1, sy, sy + 2.9, []]],
  south: [['win', 1, 1.4], ['vent', 3.6, .6]],
  furn: [['bed', .35, sy + 1.05, 1.5, 1.8], ['ward', 2.6, sy + 2.05, .55, .8], ['wc', 3.7, sy + 2.25, .4, .6], ['basin', 4.12, sy + .75, .36, .34]],
  U: [['Upper bedroom', .2, sy, 3, 2.9, 'room', 1.5, sy + .45], ['Lobby', 3.3, sy, 1.2, .95, 'room', 3.9, sy + .5], ['Upper bath', 3.3, sy + 1.05, 1.2, 1.85, 'wet', 3.9, sy + 1.5], ['Stairs', 4.6, sy, 1.9, 2.9, 'room', 0, 0]],
  UW: [[1, sy - .2, .2, 0, 6.7, [['win', 1, 1.2], ['door', 3.5, .8, 1, -1]]], [1, sy + 2.9, .2, 0, 6.7, [['win', 1, 1.4], ['vent', 3.6, .6], ['win', 5, 1.1]]],
    [0, 0, .2, sy - .2, sy + 3.1, [['win', sy + .5, 1.9]]], [0, 6.5, .2, sy - .2, sy + 3.1, [['win', sy + .9, 1]]],
    [0, 3.2, .1, sy, sy + 2.9, [['door', sy + .08, .8, 0, -1], ['slide', sy + 1.4, .7, 0, -1]]], [1, sy + .95, .1, 3.3, 4.6, []], [0, 4.5, .1, sy + .95, sy + 2.9, []]],
  UF: [['bed', .35, sy + 1.05, 1.5, 1.8], ['ward', 2.6, sy + 2.25, .55, .6], ['wc', 3.7, sy + 2.25, .4, .6]] })
const kitchen = (x0, x1, sy) => [['hob', x1 - .57, sy + 1.05, .57, 1.85], ['sink', x0, sy + 2.33, x1 - x0 - .57, .57]]
const upstairs = sy => [[6.05, sy - 1.45], [6.05, sy + 2.45], [5.08, sy + 2.45], [5.08, sy + .5], [3.9, sy + .47], [2.3, sy + .5], [3.9, sy + .47], [3.9, sy - 1.1], [1.4, Math.max(1, sy - 2.5)]]
const a = block(4.7), c = block(3.1)

export const plans = [{
  name: 'Classic', line: 'Bedroom 2 opens to the living room, the main bedroom to the entrance hall. Their doors are on walls at right angles.',
  w: 9, d: 7.8, sy: 4.7, step: 3, plot: [4.8, 1.2, 15.4, 10.5], car: 5.95, vastu: 'Main door in the 5th of nine parts of the west wall. Pooja unit in the north-east.',
  G: [['Sit-out', 0, 3, 1.4, 1.5, 'out', .7, 3.98], ['Living and dining', 3.3, .2, 5.5, 4.3, 'room', 5.2, 2.6], ['Entrance', 1.6, 3, 1.7, 1.5, 'room', 2.6, 3.7], ['Bedroom 2', .2, .2, 3, 2.7, 'room', 2.35, 1.1], ...a.rooms, ['Kitchen', 6.6, 4.7, 2.2, 2.9, 'room', 7.4, 6.2]],
  GW: [[1, 0, .2, 0, 9, [['win', .9, 1.4], ['win', 4, 1.5], ['win', 6.6, 1.2]]], [1, 7.6, .2, 0, 9, [...a.south, ['win', 7.1, 1.2]]], [0, 0, .2, 0, 3, [['win', .9, 1.3]]],
    [0, 8.8, .2, 0, 7.8, [['win', 1.5, 1.5], ['door', 4.85, .8, 0, -1], ['win', 6.2, 1]]], [0, 1.4, .2, 3, 4.5, [['main', 3.2, 1.1, 0, 1]]], [1, 2.9, .1, 0, 3.3, []], [0, 3.2, .1, .2, 3, [['door', 1.95, .85, 1, -1]]], [1, 4.5, .2, 6.5, 9, [['door', 6.75, .8, 0, 1]]], ...a.walls],
  F: [['bed', .3, .85, 1.4, 1.95], ['ward', 2.55, .25, .6, .5], ['sofa', 4, .25, 1.9, .75], ['table', 4.5, 1.35, .8, .45], ['dining', 6.9, 1.28, 1.35, 1.62], ['pooja', 8.2, .22, .58, .5], ['tv', 4.35, 4.42, 1.1, .05], ...a.furn, ...kitchen(6.6, 8.8, 4.7)],
  route: [[-1.4, 3.75], [1, 3.75], [2.6, 3.72], [4.7, 3.3], [7.15, 3.4], [7.15, 5.6], [7.15, 3.4], [4, 3.3], [3.85, 2.4], [2.3, 2.35], [3.85, 2.4], [3.6, 3.6], [2.65, 3.85], [2.65, 5.2], [2.65, 3.85], [4.8, 3.3], ...upstairs(4.7)] }, {
  name: 'Bedrooms apart', line: 'The living room takes the front, bedroom 2 goes to the quiet back corner. The bedrooms are at opposite ends of the house.',
  w: 9, d: 7.8, sy: 4.7, step: 3, plot: [4.8, 1.2, 15.4, 10.5], car: 5.95, vastu: 'Main door in the 5th of nine parts of the west wall. Pooja unit on the east wall, because bedroom 2 takes the north-east corner.',
  G: [['Sit-out', 0, 3, 1.4, 1.5, 'out', .7, 3.98], ['Living and dining', .2, .2, 5.1, 2.7, 'room', 2.35, 2.3], ['Hall', 1.6, 2.8, 7.2, 1.7, 'room', 3.4, 3.7], ['Bedroom 2', 5.4, .2, 3.4, 2.5, 'room', 6.55, 1.0], ...a.rooms, ['Kitchen', 6.6, 4.7, 2.2, 2.9, 'room', 7.4, 6.2]],
  GW: [[1, 0, .2, 0, 9, [['win', .7, 1.5], ['win', 3.2, 1.5], ['win', 6.1, 1.1]]], [1, 7.6, .2, 0, 9, [...a.south, ['win', 7.1, 1.2]]], [0, 0, .2, 0, 3, [['win', .7, 1.6]]],
    [0, 8.8, .2, 0, 7.8, [['win', .8, 1.2], ['win', 3.0, 1.1], ['door', 4.85, .8, 0, -1], ['win', 6.2, 1]]], [0, 1.4, .2, 2.9, 4.5, [['main', 3.2, 1.1, 0, 1]]], [1, 2.9, .1, 0, 1.6, []], [0, 5.3, .1, .2, 2.8, [['door', 1.8, .8, 1, 1]]], [1, 2.7, .1, 5.3, 8.9, []], [1, 4.5, .2, 6.5, 9, [['door', 6.75, .8, 0, 1]]], ...a.walls],
  F: [['bed', 7.3, .35, 1.45, 1.95], ['ward', 5.45, .25, .6, .5], ['sofa', .4, .25, 1.9, .75], ['table', .95, 1.3, .8, .45], ['dining', 3.3, .4, 1.35, 1.62], ['pooja', 8.25, 3.95, .52, .5], ['tv', .35, 2.83, 1.1, .05], ...a.furn, ...kitchen(6.6, 8.8, 4.7)],
  route: [[-1.4, 3.75], [1, 3.75], [2.6, 3.6], [2.6, 1.9], [2.9, 2.6], [5, 2.5], [5.02, 2.22], [6.3, 2.2], [5.02, 2.25], [5, 3.2], [7.15, 3.25], [7.15, 5.6], [7.15, 3.25], [4.5, 3.4], [2.65, 3.85], [2.65, 5.2], [2.65, 3.85], [4.8, 3.3], ...upstairs(4.7)] }, {
  name: 'Bedrooms in one line', line: 'Both bedrooms sit along the south side with the bath and stairs between them, so their doors face the same way. A slimmer house for a narrow plot.',
  w: 11.4, d: 6.2, sy: 3.1, step: 1.4, plot: [4.2, 1.2, 17.1, 9.5], car: 3.95, vastu: 'Main door in the 4th of nine parts of the west wall. Pooja unit in the north-east.',
  G: [['Sit-out', 0, .2, 1.4, 2.7, 'out', .7, .8], ['Living and dining', 1.6, .2, 9.6, 2.7, 'room', 6.9, .75], ...c.rooms, ['Bedroom 2', 6.6, 3.1, 2.5, 2.9, 'room', 8.3, 3.45], ['Kitchen', 9.2, 3.1, 2, 2.9, 'room', 9.92, 4.6]],
  GW: [[1, 0, .2, 0, 11.4, [['win', 2, 1.3], ['win', 3.9, 1.5], ['win', 8.4, 1.5]]], [1, 6, .2, 0, 11.4, [...c.south, ['win', 7.3, 1.3], ['win', 9.5, 1.1]]],
    [0, 11.2, .2, 0, 6.2, [['win', 1, 1.3], ['door', 3.25, .8, 0, -1], ['win', 4.6, 1]]], [0, 1.4, .2, .2, 2.9, [['win', .45, .9], ['main', 1.6, 1.1, 0, 1]]], [1, 2.9, .2, 6.5, 11.4, [['door', 6.75, .8, 0, 1], ['door', 9.3, .8, 0, 1]]], [0, 9.1, .1, 3.1, 6, []], ...c.walls],
  F: [['sofa', 3.7, .25, 1.9, .75], ['table', 4.25, 1.2, .8, .45], ['dining', 8.3, .25, 1.35, 1.62], ['pooja', 10.6, .22, .58, .5], ['tv', 4.35, 2.82, 1.1, .05], ['bed', 7.6, 4.1, 1.4, 1.85], ['ward', 6.65, 5.2, .55, .75], ...c.furn, ...kitchen(9.2, 11.2, 3.1)],
  route: [[-1.4, 2.15], [1, 2.15], [2.65, 2.15], [2.65, 3.6], [2.65, 2.15], [4.7, 2.2], [5.3, 1.93], [6.2, 1.75], [7.15, 1.8], [7.2, 2.3], [7.15, 4], [7.15, 2.3], [9.7, 2.3], [9.7, 4], [9.7, 2.3], [7.3, 2.2], ...upstairs(3.1)] }]
plans.forEach((p, i) => { const b = i == 2 ? c : a; Object.assign(p, { id: i + 1, U: b.U, UW: b.UW, UF: b.UF, uw: 6.7, ud: 3.3, begin: [-p.plot[0] - 2.2, p.step + .75], ga: p.w * p.d * SF, ua: 6.7 * 3.3 * SF }) })
