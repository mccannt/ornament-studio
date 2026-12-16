import { auvikArt } from './auvik'
import { bedSize } from './settings'
import {
  own,
  clear,
  area,
  solid,
  oval,
  curves,
  cross,
  off,
  union,
  diff,
  move,
  scale,
  letters,
  center,
  path,
  disk,
} from './geometry'
// Side profile in mm. Each inlay occupies the same 3–4 mm layer.
function drawBus() {
  const round = (x, y, w, h, r) =>
    off(path(x + r, y + r, [x + w - r, y + r], [x + w - r, y + h - r], [x + r, y + h - r]), r)
  const body = path(
    3,
    55,
    [3, 45],
    [3, 40, 6, 39, 16, 38],
    [21, 27],
    [22, 24, 25, 24, 29, 24],
    [99, 24],
    [106, 24, 108, 27, 108, 34],
    [108, 56],
    [106, 58],
    [5, 58],
  )
  const tires = union(disk(20, 59, 11), disk(90, 59, 11))
  const hubs = union(disk(20, 59, 6), disk(90, 59, 6))
  const caps = union(disk(20, 59, 3.1), disk(90, 59, 3.1))
  const arches = own(diff(off(tires, 3.3), off(tires, 1)).intersect(body))
  const glass = union(
    path(
      20,
      38,
      [24, 29],
      [25, 28, 26, 28, 27, 28],
      [32, 28],
      [32, 39],
      [21, 39],
      [20, 39, 20, 39, 20, 38],
    ),
    ...Array.from({ length: 6 }, (_, i) => round(36 + i * 11.6, 28, 9.3, 11, 1.4)),
  )
  const bumpers = union(round(1, 53, 7, 4, 1.3), round(102, 53, 8, 4, 1.3))
  const lights = union(disk(7, 46, 2.25), round(103, 41, 3, 6, 1))
  const stripes = union(round(17, 41.5, 83, 1.7, 0.65), round(31, 55.5, 48, 1.7, 0.65))
  const paint = diff(
    body,
    union(off(glass, 1.25), off(tires, 4.3), off(bumpers, 1), off(lights, 0.9), stripes),
  )
  const fir = path(
    15,
    16,
    [22, 14, 31, 11, 38, 6],
    [42, 3, 44, 6, 40, 10],
    [47, 8, 53, 5, 58, 2],
    [63, -1, 65, 2, 61, 7],
    [70, 6, 77, 3, 83, 1],
    [90, -1, 87, 5, 84, 9],
    [88, 13, 88, 18, 84, 22],
    [24, 22],
    [18, 22, 11, 19, 15, 16],
  )
  const baubles = union(disk(30, 16.8, 1.85), disk(50, 13, 2), disk(68, 17.5, 2), disk(79, 8.7, 1.9))
  const branches = union(
    path(39, 22, [43, 20, 46, 17, 46, 14], [47, 17, 45, 20, 43, 22]),
    path(58, 22, [61, 18, 62, 14, 61, 11], [64, 14, 64, 18, 62, 22]),
  )
  const green = diff(fir, union(off(baubles, 0.85), branches))
  const trim = union(caps, glass, arches, bumpers, lights, baubles)
  const yellow = union(paint, diff(hubs, off(caps, 0.95)))
  const base = union(tires, off(union(body, bumpers, fir), 2), round(80, 12, 18, 7, 1.8))
  return [base, yellow, green, trim].map((c) => own(c.simplify(0.015)).toPolygons())
}
// Broadside profile. X runs from the left ramp tip to the right, Y down from the mast.
function drawFerry() {
  const box = (x, y, w, h) => path(x, y, [x + w, y], [x + w, y + h], [x, y + h])
  const mirror = (c) => move(own(c.mirror([1, 0])), 172, 0)
  const pair = (c) => union(c, mirror(c))
  const rail = (x, y, w, h, n) =>
    union(
      box(x, y, w, 1.5),
      box(x, y + h - 1.5, w, 1.5),
      ...Array.from({ length: n + 1 }, (_, i) => box(x + ((w - 1.3) * i) / n, y, 1.3, h)),
    )
  const mast = union(
    box(89, 1, 2, 15),
    disk(90, 1.4, 1.4),
    box(86, 3, 8, 1.5),
    box(85, 8, 10, 1.5),
    box(93, 5, 1.6, 11),
    box(82, 15, 16, 1.5),
    box(84, 15, 1.5, 6),
    box(95, 15, 1.5, 6),
  )
  const cabin = path(77, 20, [79, 18], [101, 18], [103, 20], [99, 30], [81, 30])
  const windows = union(
    path(80, 22, [85, 22], [86, 28], [82.5, 28]),
    box(87.5, 22, 5, 6),
    path(95, 22, [100, 22], [97.5, 28], [94, 28]),
  )
  const bridge = union(
    rail(64, 30, 52, 7, 8),
    box(63, 34.5, 54, 3),
    path(63, 35, [69, 35], [59, 56], [54, 56]),
    path(69, 36, [74, 36], [82, 53], [77, 53]),
    path(110, 36, [116, 36], [125, 54], [120, 54]),
    box(116, 29, 1.6, 9),
  )
  const decks = union(
    rail(27, 51, 46, 10, 5),
    rail(45, 46, 27, 7, 4),
    rail(135, 51, 13, 10, 2),
    rail(82, 46, 41, 7, 6),
    rail(121, 46, 13, 7, 2),
  )
  const fenders = union(off(box(47, 57, 5, 1.5), 1.3), off(box(142, 58, 3, 1.2), 1.3))
  const ramp = path(0, 44, [17, 44], [27, 56], [30, 66], [16, 66])
  const ramps = pair(ramp)
  const hull = path(
    22,
    54,
    [72, 54],
    [72, 52],
    [135, 52],
    [135, 54],
    [150, 54],
    [145, 66],
    [136, 66],
    [134, 68],
    [30, 68],
    [28, 66],
  )
  const panel = box(73, 52, 62, 15)
  const wreath = union(
    ...Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8
      return disk(90 + 4.8 * Math.cos(a), 34 + 4.8 * Math.sin(a), 1.92)
    }),
  )
  const bow = union(
    path(
      90,
      39,
      [84, 34, 83, 42, 89, 40],
      [86, 44],
      [88.8, 43],
      [90, 40],
      [91.2, 43],
      [94, 44],
      [91, 40],
      [97, 42, 96, 34, 90, 39],
    ),
    disk(90, 39, 1.25),
  )
  const berries = union(disk(90, 29.4, 0.95), disk(85.5, 33, 0.95), disk(94.5, 33, 0.95))
  const accents = union(bow, berries)
  const green = diff(wreath, off(accents, 0.45))
  const white = diff(
    union(mast, diff(cabin, windows), bridge, decks, fenders),
    union(off(panel, 0.45), disk(90, 34, 7.35), off(bow, 0.65), off(ramps, 0.6)),
  )
  const red = union(
    accents,
    diff(hull, union(off(white, 0.6), off(ramps, 0.75), box(45, 54, 12, 3), box(141, 54, 10, 5))),
  )
  // Raised strakes and stiffeners use the same filament as the surfaces beneath them.
  const ribs = pair(
    union(
      box(3, 44.6, 13.5, 1.4),
      box(12, 57, 13, 1.5),
      ...[4, 9, 14].map((x) => path(x, 45, [x + 1.7, 45], [x + 9.7, 56], [x + 8, 56])),
    ),
  )
  const trim = union(
    box(32, 65, 39, 1.3),
    box(73, 52.6, 61, 1.25),
    box(73, 65.7, 61, 1.25),
    box(73, 53, 1.3, 13),
    box(132.7, 53, 1.3, 13),
    box(36, 62, 1.8, 3.5),
    box(60, 62, 1.8, 3.5),
  )
  const base = off(
    union(
      mast,
      cabin,
      bridge,
      decks,
      hull,
      ramps,
      disk(90, 34, 7),
      bow,
      box(82, 15, 16, 5),
      box(86, 40, 8, 7),
      box(64, 30, 52, 7),
      box(27, 51, 120, 9),
      box(45, 46, 27, 7),
      box(82, 46, 52, 7),
    ),
    2,
  )
  return [base, red, green, white, ramps, ribs, trim].map((c) => own(c.simplify(0.012)).toPolygons())
}
let truckArt, busArt, ferryArt
function drawTruck(font) {
  const cab = path(
    7,
    49,
    [8, 36, 14, 30, 24, 31],
    [29, 20, 30, 17, 39, 17],
    [46, 17],
    [50, 17, 52, 19, 52, 24],
    [52, 52],
    [7, 52],
  )
  const window = path(
    30,
    31,
    [33, 24, 34, 21, 38, 21],
    [45, 21],
    [47, 21, 47.5, 22, 47.5, 23.5],
    [47.5, 31],
    [47.5, 32.5, 47, 33, 45, 33],
    [31, 33],
    [29, 33, 29.5, 32, 30, 31],
  )
  const seam = path(25, 48, [25, 32, 28, 20, 36, 20], [37, 20], [30, 22, 26, 32, 26, 48])
  const bed = path(53, 36, [83, 36], [85, 51], [53, 51])
  const lamp = disk(10, 40.3, 2.2, 4.4, -0.65)
  const bumper = path(
    2,
    53,
    [2, 49, 4, 47, 8, 47],
    [15, 35, 29, 36, 34, 52],
    [52, 52],
    [57, 36, 72, 35, 80, 47],
    [86, 47],
    [89, 47, 90, 56, 86, 56],
    [80, 56],
    [76, 56, 78, 45, 67, 45],
    [59, 45, 57, 51, 57, 54],
    [57, 57, 55, 57, 53, 57],
    [34, 57],
    [30, 57, 30, 56, 30, 54],
    [29, 42, 13, 42, 11, 54],
    [10, 58, 2, 57, 2, 53],
  )
  const rail = off(path(53, 35, [82, 35], [82, 36], [53, 36]), 2.1)
  const tree = path(
    40,
    24,
    [45, 12, 30, 8, 37, 6],
    [45, 8, 52, 4, 55, 2],
    [59, 0, 58, 7, 50, 9],
    [61, 10, 69, 1, 70, 6],
    [71, 9, 67, 13, 63, 14],
    [74, 15, 83, 6, 82, 12],
    [82, 17, 78, 19, 75, 20],
    [81, 21, 90, 18, 88, 24],
    [86, 28, 80, 29, 76, 28],
    [82, 33],
    [82, 36],
    [46, 36],
  )
  const needles = union(
    path(58, 33, [61, 29, 61, 25, 60, 23], [60, 28, 57, 31, 54, 33]),
    path(46, 19, [48, 15, 48, 13, 46, 11], [47, 15, 45, 17, 44, 19]),
  )
  const balls = union(disk(58, 15, 2.4), disk(69, 23, 2.4), disk(64, 29.5, 2.4))
  const tires = union(disk(20, 58, 12), disk(67, 58, 12))
  const hubs = union(disk(20, 58, 5.3), disk(67, 58, 5.3))
  const sign = (word, x, y, w) => {
    let a = letters(font, word)
    return move(own(off(own(a.c.scale([w / a.w, 6 / a.h])), 0.07).rotate(6)), x, -y)
  }
  const script = union(
    sign('Farm', 39.3, 37.3, 16.7),
    sign('Fresh', 41.1, 44.2, 18.1),
    path(35, 50, [38, 47, 47, 49, 50, 46.6], [48, 50, 40, 48.6, 35.5, 51]),
  )
  const trim = union(bumper, rail, window, balls, diff(lamp, move(lamp, 0.85, -0.4)), script)
  const red = union(
    hubs,
    diff(
      union(cab, bed),
      union(
        off(tires, 1.6),
        disk(8, 46, 2.5),
        off(union(window, lamp, bumper, rail), 0.82),
        seam,
        script,
      ),
    ),
  )
  const green = diff(tree, union(off(union(cab, rail, balls), 0.85), needles))
  const base = union(tires, off(union(tree, cab, bed, bumper, rail, lamp), 2))
  return [base, red, green, trim]
    .map((c) => own(c.scale([0.99855, 1])).simplify(0.018))
    .map((c) => {
      let p = c.toPolygons()
      c.delete()
      return p
    })
}
// Reeds Point Pub. Draw one half of the bow, mirror it, then cut the
// colour regions from front to back to leave black keylines between them.
let pubArt
function drawPub(font) {
  const box = (x, y, w, h) => path(x, y, [x + w, y], [x + w, y + h], [x, y + h])
  const pair = (c) => union(c, move(own(c.mirror([1, 0])), 1250, 0))
  const loop = path(555, 176, [438, 61, 322, 71, 286, 205], [244, 355, 396, 309, 555, 266])
  const fold = path(555, 237, [453, 195, 314, 202, 304, 274], [334, 220, 456, 221, 555, 252])
  const knot = off(box(601, 170, 48, 85), 25)
  const tails = pair(
    path(
      195,
      482,
      [203, 403, 287, 342, 340, 310],
      [516, 290],
      [420, 344, 335, 414, 291, 514],
      [273, 447],
      [253, 449, 212, 468, 195, 482],
    ),
  )
  const bow = union(knot, pair(diff(loop, fold)), diff(tails, off(pair(loop), 15)))
  const ribbon = path(
    131,
    995,
    [265, 926, 393, 922, 512, 946],
    [596, 963, 654, 963, 738, 946],
    [857, 922, 985, 926, 1119, 995],
    [1047, 1054],
    [1070, 1082, 1094, 1124, 1098, 1156],
    [1043, 1124, 996, 1115, 958, 1108],
    [777, 1235, 473, 1235, 292, 1108],
    [254, 1115, 207, 1124, 152, 1156],
    [156, 1124, 180, 1082, 203, 1054],
  )
  const sign = path(
    144,
    696,
    [144, 687, 147, 685, 156, 684],
    [413, 644, 837, 644, 1094, 684],
    [1103, 685, 1106, 687, 1106, 696],
    [1106, 838],
    [1106, 846, 1102, 849, 1095, 850],
    [781, 878, 469, 878, 155, 850],
    [148, 849, 144, 846, 144, 838],
  )
  const border = off(sign, 15)
  const frame = disk(625, 738, 492, 481)
  const oval = disk(625, 713, 390, 444)
  const field = own(disk(625, 704, 339, 327).intersect(box(200, 350, 850, 385)))
  const mast = union(box(625, 308, 16, 112), box(610, 325, 46, 11))
  const wheelhouse = diff(
    union(box(560, 402, 140, 35), path(574, 429, [686, 429], [678, 465], [583, 465])),
    union(
      ...Array.from({ length: 5 }, (_, i) => box(568 + i * 25, 412, 17, 17)),
      path(586, 438, [674, 438], [669, 456], [592, 456]),
    ),
  )
  const hull = path(
    337,
    600,
    [351, 582],
    [354, 545],
    [463, 545],
    [477, 483],
    [536, 483],
    [544, 542],
    [568, 542],
    [575, 567],
    [708, 567],
    [720, 524],
    [738, 524],
    [740, 484],
    [814, 484],
    [814, 508],
    [835, 508],
    [838, 545],
    [886, 545],
    [903, 595],
    [922, 609, 904, 638, 881, 620],
    [865, 607, 857, 605, 850, 605],
    [850, 633],
    [706, 624, 661, 582, 536, 616],
    [359, 641],
    [338, 621, 330, 612, 337, 600],
  )
  const ship = union(
    hull,
    wheelhouse,
    mast,
    box(803, 414, 11, 99),
    box(493, 458, 286, 12),
    box(493, 462, 15, 35),
    box(764, 462, 15, 35),
    box(490, 483, 296, 12),
    box(580, 463, 102, 25),
    box(410, 512, 71, 10),
    ...Array.from({ length: 4 }, (_, i) => box(410 + 19 * i, 519, 9, 30)),
  )
  const mask = union(off(border, 14), off(ribbon, 15), off(bow, 14), off(pair(loop), 14))
  const red = union(bow, ribbon, diff(frame, union(mask, off(oval, 16))))
  const blue = union(sign, diff(oval, union(mask, off(field, 11), mast)))
  const white = union(
    diff(border, sign),
    diff(field, union(off(border, 14), ship)),
    box(486, 508, 12, 31),
    box(514, 508, 13, 31),
  )
  const base = off(union(frame, border, ribbon, knot, pair(loop), tails, box(477, 202, 296, 192)), 16)
  const label = letters(font, 'Reeds Point Pub')
  const title = move(scale(label.c, Math.min(901 / label.w, 130 / label.h)), 625, -760)
  return [base, red, blue, white, title].map((c) =>
    own(move(scale(c, 70 / 1136), (-625 * 70) / 1136, (84 * 70) / 1136).simplify(0.009)).toPolygons(),
  )
}
export function design(s, f, signFont, cut = false) {
  clear()
  const team = s.vehicle === 'Auvik',
    pub = s.vehicle === 'Reeds Point Pub',
    ferry = s.vehicle === 'Cable ferry',
    bus = s.vehicle === 'School bus'
  const art = team
    ? auvikArt()
    : pub
      ? (pubArt ??= drawPub(signFont))
      : ferry
        ? (ferryArt ??= drawFerry())
        : bus
          ? (busArt ??= drawBus())
          : (truckArt ??= drawTruck(signFont))
  let k = s.height / 70,
    hole
  let [base, truck, tree, detail, ramp, ribs, trim] = art.map((p) => scale(cross(p), k))
  if (s.loop != 'None') {
    let ribbon = s.loop == 'Ribbon',
      r = ribbon ? 5.5 : 3.5,
      x = (team || pub ? 0 : ferry ? 90 : 55) * k,
      y = (pub ? 4.5 * k : 0) - (r - 1.6 + s.push)
    let tab = disk(x, y, r)
    hole = disk(x, y, ribbon ? 2.5 : 1.5)
    // Carry the loop into the sloping crown even at maximum pull-out.
    if (bus || ferry || pub || team) {
      const w = r - 0.5
      tab = union(tab, path(x - w, y, [x + w, y], [x + w, 9 * k], [x - w, 9 * k]))
    }
    base = diff(union(base, tab), hole)
    truck = diff(truck, hole)
    tree = diff(tree, hole)
    detail = diff(detail, hole)
  }
  let word =
    s.mode == 'None'
      ? ''
      : s.mode == 'Name'
        ? s.name.trim()
        : s.mono
            .trim()
            .toUpperCase()
            .slice(0, s.style == 'Single' ? 1 : 3)
  let plate,
    text,
    outline,
    warn = ''
  if (word) {
    let m = letters(f, word),
      factor = s.size / 63
    if (s.mode == 'Monogram') {
      let x = 0,
        items = [...word].map((ch, i) => {
          let a = letters(f, ch),
            q = ((s.style == 'Classic' && i !== 1 && word.length == 3 ? 6.7 : 10) * k * factor) / a.h
          let c = move(scale(a.c, q), x + (a.w * q) / 2, 0)
          x += a.w * q + s.spacing
          return c
        })
      m = center(union(...items))
      text = m.c
    } else text = scale(m.c, Math.min((ferry ? 55 : 38) / m.w, 10 / m.h) * k * factor)
    if (team) {
      const line = center(off(text, s.bold))
      const fit = Math.min(1, (40 * k) / line.w, (10.6 * k) / line.h)
      text = move(scale(line.c, fit), 0, -54 * k)
    } else if (pub) {
      const line = center(off(scale(text, 1.06), s.bold))
      // Keep descenders and the black outline on the curved ribbon at every size.
      const safe = off(truck, -0.32 * k)
      let fit = Math.min(1, (38 * k) / line.w, (11.3 * k) / line.h)
      for (let i = 0; i < 24; i++) {
        text = move(scale(line.c, fit), 0, -60.4 * k)
        outline = off(text, 0.72 * k)
        if (diff(outline, safe).isEmpty()) break
        fit *= 0.95
      }
    } else if (ferry) {
      const line = center(off(text, s.bold))
      text = move(
        scale(line.c, Math.min(1, (55 * k) / line.w, (10.8 * k) / line.h)),
        103.5 * k,
        -59.6 * k,
      )
    } else if (bus) {
      // The clear panel between the arches and stripes spans x=35.3–74.7, y=43.2–55.5.
      const line = center(off(text, s.bold))
      const fit = Math.min(1, (38 * k) / line.w, (11 * k) / line.h)
      text = move(scale(line.c, fit), 55 * k, -49.35 * k)
    } else {
      text = move(off(text, s.bold), 44 * k + s.dx, -62.2 * k - center(text).h / 2 - s.dy)
      plate = off(text, s.margin)
      if (hole) {
        plate = diff(plate, hole)
        text = diff(text, hole)
      }
      // Recess a short tongue under the running board for centered plates.
      if (s.margin > 0 && Math.abs(s.dx) < 6 * k && s.dy <= 0 && s.dy >= -6 * k) {
        const tab = scale(
          path(37, 56, [51, 56], [47, 60, 50, 66, 47, 66], [41, 66], [38, 66, 41, 60, 37, 56]),
          k,
        )
        base = union(base, tab)
      }
      truck = diff(truck, plate)
      tree = diff(tree, plate)
      detail = diff(detail, plate)
      base = diff(base, plate)
    }
  } else if (bus && s.mode === 'None') {
    const label = letters(signFont, 'SCHOOL BUS')
    truck = diff(
      truck,
      move(scale(label.c, Math.min(37 / label.w, 7 / label.h) * k), 55 * k, -49.35 * k),
    )
  }
  let full = plate ? union(base, plate) : base
  let islands = full
    .decompose()
    .map(own)
    .sort((a, b) => b.area() - a.area())
  if (islands.length > 1)
    warn =
      bus || ferry || pub || team
        ? 'Loose pieces in red. Tuck in the hanger.'
        : 'Loose pieces in red. Move the name closer, widen the plate or tuck in the hanger.'
  const {
      min: [x, y],
      max: [a, b],
    } = full.bounds(),
    width = a - x,
    height = b - y,
    parts = []
  let half = cut
    ? path(x - 2, -b - 2, [(x + a) / 2, -b - 2], [(x + a) / 2, -y + 2], [x - 2, -y + 2])
    : null
  function add(key, title, c, z, h) {
    if (!c) return
    if (cut) c = own(c.intersect(half))
    if (c.isEmpty()) return
    let slot = +s[key]
    parts.push({
      key,
      title,
      slot,
      color: s['c' + slot],
      z,
      h,
      paths: move(c, -(a + x) / 2, 0).toPolygons(),
    })
  }
  if (team) {
    add('base', 'Backing and ribbon', base, 0, 3)
    add('base', 'Name banner', trim, 3, 1)
    add('truck', 'Gold trim', truck, 3, 1)
    add('detail', 'Logo background', detail, 3, 1)
    add('tree', 'Auvik arches', tree, 4, 0.8)
    add('base', 'Auvik wordmark', ramp, 4, 0.8)
    add('truck', 'Sparkles', ribs, 4, 0.8)
  } else {
    add('base', pub ? 'Outline and ferry' : ferry ? 'Outline and backing' : 'Base and tires', base, 0, 3)
    add('plate', 'Name plate', plate, 0, 4)
    add('truck', pub ? 'Bow and ribbon' : s.vehicle, truck, 3, 1)
    if (!pub) add('ramp', 'Loading ramps', ramp, 3, 1)
    add('tree', pub ? 'Oval and banner' : ferry ? 'Wreath' : 'Tree', tree, 3, 1)
    add(
      'detail',
      pub ? 'Background and border' : ferry ? 'Wheelhouse and rails' : 'Trim and lettering',
      detail,
      3,
      1,
    )
    if (pub) add('detail', 'Reeds Point Pub', ramp, 4, 0.6)
    add('ramp', 'Ramp ribs', ribs, 4, 0.6)
    add('truck', 'Hull trim', trim, 4, 0.6)
    add('base', 'Name outline', outline, 4, 0.4)
  }
  add('text', 'Name', text, pub ? 4.4 : 4, s.top)
  const bed = bedSize(s),
    bedError = !bed
      ? 'Enter bed dimensions from 1 to 5000 mm.'
      : width > bed.width || height > bed.depth
        ? 'Ornament exceeds the bed. Reduce its size or select a larger bed.'
        : ''
  return {
    vehicle: s.vehicle,
    cut,
    bed,
    bedError,
    parts,
    width,
    height,
    cy: (b + y) / 2,
    z: Math.max(...parts.map((p) => p.z + p.h)),
    warn,
    loose: islands.slice(1).flatMap((c) => move(c, -(a + x) / 2, 0).toPolygons()),
    palette: Array.from({ length: Math.max(...parts.map((p) => p.slot)) }, (_, i) =>
      s['c' + (i + 1)].toUpperCase(),
    ),
  }
}
