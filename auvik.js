import { own, path, disk, diff, off, union, scale, move } from './geometry'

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
  const place = (c) => move(scale(c, 0.024), -36, -2.1)
  return [place(union(A, u, v, i, k)), place(arch)]
}

let art
export function auvikArt() {
  if (art) return art
  const [word, arch] = logo()
  const pair = (c) => union(c, own(c.mirror([1, 0])))
  const star = (x, y, r) =>
    move(
      scale(
        path(
          0,
          -1,
          [0.19, -0.22],
          [0.86, 0],
          [0.19, 0.22],
          [0, 1],
          [-0.19, 0.22],
          [-0.86, 0],
          [-0.19, -0.22],
        ),
        r,
      ),
      x,
      -y,
    )
  const sparkle = pair(
    union(star(15.4, 20.4, 3.45), star(20.8, 24, 2.2), disk(19.6, 18.6, 0.85), disk(11, 16, 0.7)),
  )
  const seal = disk(0, 37, 33)
  const cap = off(path(-6, 2, [6, 2], [6, 7], [-6, 7]), 2)
  const grooves = union(
    ...[-4, -2, 0, 2, 4].map((x) =>
      off(path(x - 0.26, 2.25, [x + 0.26, 2.25], [x + 0.26, 4.7], [x - 0.26, 4.7]), 0.23),
    ),
  )
  const crown = diff(off(cap, -1), union(grooves, seal))
  const stripe = path(-24, 47, [-11, 45.4, 11, 45.4, 24, 47], [24, 60], [12, 63.8, -12, 63.8, -24, 60])
  const tails = pair(
    path(20, 50, [26, 50, 32, 46, 37, 47], [33, 54], [37, 59], [32, 59, 29, 60, 22, 63]),
  )
  const ribbon = union(off(stripe, 0.8), tails)
  const base = union(seal, cap, off(ribbon, 0.85))
  const ring = diff(disk(0, 37, 31.65), disk(0, 37, 30.55))
  const field = diff(disk(0, 37, 29.85), off(ribbon, 0.35))
  const hem = diff(stripe, off(stripe, -0.85))
  const folds = pair(path(25.8, 51, [34.3, 48.5], [31.3, 54], [34.1, 57.7], [25.8, 60.2]))
  const trim = union(crown, diff(ring, off(ribbon, 0.35)), hem)
  const face = diff(ribbon, off(stripe, 0.1))
  const banner = union(off(stripe, -0.85), diff(face, folds))
  // Gold trim and plum face meet at the inset. Keep the fine logo raised on white.
  art = [base, trim, arch, field, word, sparkle, banner].map((c) => own(c.simplify(0.006)).toPolygons())
  return art
}
