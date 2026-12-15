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
function bez(x, y, ...parts) {
  return solid(
    curves([
      { type: 'M', x, y },
      ...parts.map(([x1, y1, x2, y2, x, y]) => ({ type: 'C', x1, y1, x2, y2, x, y })),
    ])[0],
  )
}
function motif(kind, x, y, r) {
  let paths = []
  if (kind == 'Heart')
    paths = [bez(0, -0.95, [-2, 0.4, -0.63, 1.45, 0, 0.55], [0.63, 1.45, 2, 0.4, 0, -0.95])]
  if (kind == 'Star')
    paths = [
      Array.from({ length: 10 }, (_, i) => {
        let a = (Math.PI * i) / 5,
          d = i % 2 ? 0.48 : 1
        return [Math.sin(a) * d, Math.cos(a) * d]
      }),
    ]
  return paths.map((p) => solid(p.map(([u, v]) => [x + r * u, y + r * v])))
}
function flake(x, y, r, angle, stroke, double = false) {
  let paths = []
  for (let i = 0; i < 6; i++) {
    let a = angle + (i * Math.PI) / 3
    function line(u, v, U, V) {
      let d = Math.hypot(U - u, V - v),
        p = ((V - v) * 0.04) / d,
        q = ((u - U) * 0.04) / d
      let map = ([m, n]) => [
        x + m * Math.cos(a) - n * Math.sin(a),
        y + n * Math.cos(a) + m * Math.sin(a),
      ]
      paths.push(
        solid(
          [
            [u + p, v + q],
            [U + p, V + q],
            [U - p, V - q],
            [u - p, v - q],
          ].map(map),
        ),
      )
    }
    line(0, 0, 0, r)
    for (let t of double ? [0.22, 0.6] : [0.54])
      for (let k of [-1, 1]) line(0, t * r, k * r * (double ? 0.26 : 0.24), r * (t + 0.15))
  }
  return off(cross(paths), stroke / 2 - 0.04)
}
export function design(s, f, cut = false) {
  clear()
  function shape(...args) {
    return solid(bez(...args).map(([x, y]) => [(x - 490) / 8, (415 - y) / 8]))
  }
  let pad = shape(
    490,
    373,
    [548, 373, 585, 413, 628, 462],
    [671, 510, 721, 520, 718, 627],
    [715, 723, 651, 738, 581, 722],
    [545, 714, 516, 705, 490, 705],
    [464, 705, 435, 714, 399, 722],
    [329, 738, 265, 723, 262, 627],
    [259, 520, 309, 510, 352, 462],
    [395, 413, 432, 373, 490, 373],
  )
  let inside = shape(
    391,
    125,
    [451, 125, 470, 184, 474, 256],
    [477, 314, 447, 370, 395, 360],
    [339, 349, 298, 301, 307, 229],
    [313, 182, 350, 125, 391, 125],
  )
  let outside = shape(
    241,
    266,
    [280, 266, 331, 356, 340, 398],
    [349, 439, 300, 483, 256, 483],
    [195, 483, 166, 421, 169, 369],
    [171, 322, 207, 266, 241, 266],
  )
  let mirror = (p) => solid(p.map(([x, y]) => [-x, y]))
  let pads = cross([pad, inside, mirror(inside), outside, mirror(outside)])
  let edge = off(off(off(pads, 5.2), 1.6), -1.6)
  let scale = s.width / (edge.bounds().max[0] - edge.bounds().min[0])
  let base = edge
  if (s.loop) {
    let r = s.hole / 2 / scale,
      R = r + 2.6 / scale,
      Y = Math.max(39.5, 36 + r)
    let hole = cross([oval(0, Y, r)])
    base = own(
      own(
        edge.add(
          cross([
            oval(0, Y, R),
            solid([
              [-9, 29],
              [9, 29],
              [R * 0.85, Y - 1],
              [-R * 0.85, Y - 1],
            ]),
          ]),
        ),
      ).subtract(hole),
    )
    edge = own(edge.subtract(hole))
  }
  let rim = own(edge.subtract(pads))
  if (s.style == 'Snowflake') {
    for (let [i, fl] of [
      flake(-34, 10.8, 9.8, -0.105, 1.32, true),
      flake(14, 24, 9, 0.14, 1.85),
      flake(-2.4, 3.5, 13.3, -0.19, 1.55, true),
    ].entries()) {
      rim = own(
        rim.add(own(fl.intersect(off(cross([outside, mirror(inside), pad].slice(i, i + 1)), 0.4)))),
      )
    }
  } else if (s.style != 'Ban')
    for (let [u, v] of [
      [-29, 5],
      [-12, 21],
      [12, 21],
      [29, 5],
    ])
      rim = own(rim.add(cross(motif(s.style, u, v, 6))))
  base = own(base.scale(scale))
  let parts = [],
    z = 0
  function put(title, c, color, h) {
    if (cut) c = own(c.intersect(path(-200, -200, [0, -200], [0, 200], [-200, 200])))
    if (c.isEmpty()) return
    parts.push({
      key: title === 'Backing' ? 'base' : title === 'Details' ? 'detail' : 'paw',
      title,
      paths: c.toPolygons(),
      color,
      z,
      h,
    })
    z += h
  }
  put('Backing', base, s.base, s.thick)
  put('Border and decorations', own(own(rim.simplify(0.015)).scale(scale)), s.paw, s.raise)
  z = s.thick
  let ornaments = []
  if (s.heart) ornaments.push(...motif('Heart', 0, -33, 3.3))
  let word = s.name.trim(),
    warn = ''
  if (word) {
    if ([...word].some((ch) => !f.charToGlyphIndex(ch)))
      throw Error('This font lacks a character. Try another font.')
    let paths = curves(f.getPath(word, 0, 0, 30, { features: { liga: true, rlig: true } }).commands)
      .filter((p) => p.length > 2)
      .map((p) => p.map(([x, y]) => [x, -y]))
    if (!paths.length) throw Error('Choose a printable name.')
    if (area(paths.reduce((a, b) => (Math.abs(area(a)) > Math.abs(area(b)) ? a : b))) < 0)
      paths.forEach((p) => p.reverse())
    let name = cross(paths),
      { min, max } = name.bounds(),
      w = max[0] - min[0],
      h = max[1] - min[1]
    let size = s.size,
      k
    function place() {
      k = (Math.min(47 / w, (s.heart ? 13 : 16) / h) * size) / 100
      return off(
        own(
          own(own(name.translate(-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2)).scale(k)).translate(
            0,
            (s.heart ? -20 : -22 - (s.style == 'Snowflake' ? Math.max(0, size - 125) * 0.06 : 0)) +
              s.lift,
          ),
        ),
        s.bold / scale,
      )
    }
    let text = place(),
      safe = off(own(cross([pad]).subtract(rim)), -1)
    if (s.heart) safe = own(safe.subtract(off(cross(motif('Heart', 0, -33, 3.3)), 0.9)))
    if (!own(text.subtract(safe)).isEmpty()) {
      let low = 0,
        high = size
      while (high - low > 1) {
        size = Math.floor((low + high) / 2)
        if (own(place().subtract(safe)).isEmpty()) low = size
        else high = size
      }
      if (!low) throw Error('Reduce the lettering thickness or center it.')
      size = low
      text = place()
      warn = 'Name fitted to ' + size + '% to keep it inside the design.'
    }
    ornaments.push(...text.toPolygons())
    if (h * k * scale < 7 || k * scale < 0.24)
      warn += (warn ? ' ' : '') + 'Fine lettering. Check the strokes in your sliced preview.'
  }
  if (ornaments.length)
    put('Details', own(own(cross(ornaments).simplify(0.012)).scale(scale)), s.detail, s.top)
  z = Math.max(z, s.thick + s.raise)
  let { min, max } = base.bounds()
  const bed = bedSize(s),
    height = max[1] - min[1]
  const bedError = !bed
    ? 'Enter a bed width and depth from 1 to 5000 mm.'
    : s.width > bed.width || height > bed.depth
      ? 'Ornament exceeds the bed. Reduce its width or choose a larger bed.'
      : ''
  const palette = [...new Set(parts.map((p) => p.color.toUpperCase()))]
  for (const part of parts) part.slot = 1 + palette.indexOf(part.color.toUpperCase())
  return {
    cut,
    loose: [],
    bed,
    bedError,
    parts,
    palette,
    width: s.width,
    height,
    cy: (max[1] + min[1]) / 2,
    z,
    warn,
  }
}
