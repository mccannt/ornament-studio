import { own, path, diff, off, union, scale, move } from './geometry'

// Outlines measured in the supplied 3000 × 2400 artwork. Keep the wordmark
// independent of the customizable font, including the two nested arches.
function logo() {
  const A = diff(
    path(
      477,
      1718,
      [701, 1131],
      [819, 1131],
      [1040, 1718],
      [934, 1718],
      [888, 1588],
      [630, 1588],
      [584, 1718],
    ),
    path(655, 1508, [760, 1221], [863, 1508]),
  )
  const u = path(
    1057,
    1291,
    [1149, 1291],
    [1149, 1543],
    [1149, 1621, 1182, 1656, 1243, 1656],
    [1315, 1656, 1368, 1607, 1368, 1534],
    [1368, 1291],
    [1459, 1291],
    [1459, 1718],
    [1378, 1718],
    [1367, 1658],
    [1336, 1705, 1279, 1735, 1201, 1735],
    [1109, 1735, 1057, 1679, 1057, 1571],
  )
  const v = path(
    1485,
    1291,
    [1581, 1291],
    [1706, 1641],
    [1833, 1291],
    [1929, 1291],
    [1765, 1718],
    [1648, 1718],
  )
  const i = path(1972, 1291, [2064, 1291], [2064, 1718], [1972, 1718])
  const k = path(
    2143,
    1097,
    [2235, 1097],
    [2235, 1470],
    [2394, 1291],
    [2508, 1291],
    [2351, 1460],
    [2523, 1718],
    [2416, 1718],
    [2291, 1522],
    [2235, 1582],
    [2235, 1718],
    [2143, 1718],
  )
  const arch = path(
    1057,
    1185,
    [1057, 906, 1282, 681, 1561, 681],
    [1839, 681, 2064, 906, 2064, 1185],
    [1972, 1185],
    [1972, 1061, 1871, 961, 1747, 961],
    [1623, 961, 1523, 1061, 1523, 1185],
    [1431, 1185],
    [1431, 1010, 1573, 868, 1747, 868],
    [1779, 868, 1810, 873, 1838, 881],
    [1765, 814, 1668, 773, 1561, 773],
    [1333, 773, 1149, 957, 1149, 1185],
  )
  const place = (c) => move(scale(c, 0.0204), -30.6, -2.75)
  return [place(union(A, u, v, i, k)), place(arch)]
}

let art
export function auvikArt() {
  if (art) return art
  const [word, arch] = logo()
  const pair = (c) => union(c, own(c.mirror([1, 0])))
  const rounded = (x, y, w, h, r) =>
    off(path(x + r, y + r, [x + w - r, y + r], [x + w - r, y + h - r], [x + r, y + h - r]), r)
  // A shared backing joins the screen to the keyboard along the hinge.
  const lid = rounded(-30, 4, 60, 40.8, 4.8)
  const deck = off(
    path(
      -27,
      46,
      [27, 46],
      [35.8, 65],
      [35.8, 66, 35, 67, 33.6, 67],
      [-33.6, 67],
      [-35, 67, -35.8, 66, -35.8, 65],
    ),
    3,
  )
  const snow = path(
    0,
    1.35,
    [6, 1.35, 9, 4, 13, 3.2],
    [20, 1.75, 26, 2.5, 28.2, 7.4],
    [29.2, 10.5, 26, 10, 24.4, 9.2],
    [20, 7.2, 18, 10.1, 13.5, 8.3],
    [9, 6.3, 6, 9, 0, 7.3],
    [-6, 6.1, -10, 9.6, -14, 8.2],
    [-19, 6.5, -21, 8.8, -24.9, 9.3],
    [-29, 11.3, -30, 8, -25.6, 6],
    [-18, 1.5, -12, 5, -8, 3.4],
    [-5, 2, -3, 1.35, 0, 1.35],
  )
  const base = union(lid, deck, off(snow, 1.35))
  const bulb = (x, y) =>
    move(path(0, -2.6, [3.6, -2.6, 2, 2.4, 0, 2.9], [-2, 2.4, -3.6, -2.6, 0, -2.6]), x, -y)
  const gold = union(bulb(0, 12), pair(bulb(20, 12)))
  const white = pair(bulb(10, 13.2))
  const sockets = off(union(white, gold), 0.95)
  const cord = pair(path(0, 7.8, [6, 11.5, 14, 11.6, 23, 8.1], [23, 9.3], [15, 12.9, 6, 12.8, 0, 9]))
  const screen = rounded(-25, 13.3, 50, 27.2, 1.6)
  const bezel = diff(off(lid, -1.65), union(off(snow, 1.1), sockets, cord, off(screen, 1.15)))
  const face = union(snow, white, diff(screen, sockets))
  // Both keyboard rows widen toward the viewer, with a central space bar.
  const key = (x, y, w) => {
    const lean = x * 0.045
    return off(
      path(x - w / 2, y, [x + w / 2, y], [x + w / 2 + lean, y + 1.65], [x - w / 2 + lean, y + 1.65]),
      0.49,
    )
  }
  const keys = union(
    ...[-3, -2, -1, 0, 1, 2, 3].map((i) => key(i * 8, 46.6, 5.65)),
    key(0, 50.6, 13.5),
    ...[11.5, 19.2, 26.9].map((x) => pair(key(x, 50.6, 5.5))),
  )
  const lip = path(
    -37,
    65.9,
    [37, 65.9],
    [36.7, 67.7, 35, 68.5, 33, 68.5],
    [-33, 68.5],
    [-35, 68.5, -36.7, 67.7, -37, 65.9],
  )
  const hardware = union(bezel, keys, lip)
  art = [base, gold, arch, face, word, hardware].map((c) => own(c.simplify(0.006)).toPolygons())
  return art
}
