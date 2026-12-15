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
// Profiles use millimeters in a 100 mm ornament, with Y measured from the top.
const reflect = (c) => own(c.mirror([1, 0]))
function pine(textured) {
  const classic = textured
    ? null
    : path(
        0,
        8,
        [5, 19, 10, 27, 18, 33],
        [24, 37, 20, 43, 12, 41],
        [15, 46, 21, 50, 26, 53],
        [31, 57, 28, 62, 22, 61],
        [24, 66, 29, 70, 33, 73],
        [41, 80, 29, 85, 19, 81],
        [26, 91, 14, 95, 0, 81],
      )
  const needles = textured
    ? path(
        0,
        8,
        [3, 18, 11, 21, 6, 22],
        [13, 25, 17, 31, 10, 29],
        [17, 35, 23, 32, 20, 38],
        [19, 41, 15, 41, 12, 40],
        [21, 44, 24, 51, 18, 48],
        [28, 51, 30, 55, 23, 55],
        [32, 57, 28, 63, 17, 60],
        [29, 64, 29, 68, 24, 67],
        [32, 70, 36, 75, 29, 74],
        [43, 80, 32, 84, 21, 80],
        [28, 88, 18, 86, 15, 84],
        [17, 91, 9, 91, 0, 81],
      )
    : classic
  return union(needles, reflect(needles))
}
function bow() {
  const wing = path(
    0,
    9,
    [5, 3, 14, -3, 17, 5],
    [20, 12, 14, 14, 9, 13],
    [15, 16, 18, 24, 13, 22],
    [9, 21, 5, 16, 0, 12],
  )
  const hole = path(3, 9.7, [6, 7, 12, 3, 13, 7], [14, 10, 9, 10, 3, 9.7])
  const holes = union(hole, reflect(hole))
  return { face: diff(union(wing, reflect(wing), disk(0, 10, 3.4, 3.1)), holes), holes }
}
function star() {
  const outline = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 6.4 : 13.3
    return [r * Math.sin(a), r * Math.cos(a) - 11]
  })
  return { face: off(cross([solid(outline)]), 1.15) }
}
function lettering(s, f, word, k) {
  if (s.mode != 'Monogram') return letters(f, word)
  let x = 0
  const items = [...word].map((ch, i) => {
    let a = letters(f, ch),
      q = (s.style == 'Classic' && i !== 1 && word.length == 3 ? 13 : 20) / a.h
    let c = move(scale(a.c, q), x + (a.w * q) / 2, 0)
    x += a.w * q + s.spacing / k
    return c
  })
  return center(union(...items))
}
export function design(s, f, cut = false) {
  clear()
  let tree = pine(s.branch == 'Textured')
  const ornament = s.topper == 'Bow' ? bow() : star()
  let topper = ornament.face
  let trunk = off(path(-4.6, 78, [4.6, 78], [4.6, 96.8], [-4.6, 96.8]), 0.65)
  let base = union(off(union(tree, trunk), 2.75), topper)
  if (ornament.holes) base = diff(base, ornament.holes)
  const bounds = base.bounds(),
    k = s.height / (bounds.max[1] - bounds.min[1])
  base = scale(base, k)
  trunk = scale(diff(trunk, tree), k)
  tree = scale(diff(tree, topper), k)
  topper = scale(topper, k)
  if (s.loop != 'None') {
    const ribbon = s.loop == 'Ribbon',
      outer = ribbon ? 5.5 : 3.5,
      inner = ribbon ? 2.5 : 1.5
    const attach = s.topper == 'Bow' ? 6.9 * k : -3.45 * k
    const y = attach - outer + 1.4 - s.push
    const tab = union(
      disk(0, y, outer),
      path(-outer, y, [outer, y], [outer, attach + 2.2], [-outer, attach + 2.2]),
    )
    const hole = disk(0, y, inner)
    base = diff(union(base, tab), hole)
    topper = diff(topper, hole)
    tree = diff(tree, hole)
  }
  let text,
    warn = ''
  const word =
    s.mode == 'None'
      ? ''
      : s.mode == 'Name'
        ? s.name.trim()
        : s.mono
            .trim()
            .toUpperCase()
            .slice(0, s.style == 'Single' ? 1 : 3)
  const beads = s.pearls
    ? [
        [0, 31],
        [-17, 76],
        [18, 74],
      ].map(([x, y]) => disk(x * k, y * k, 2.15 * k))
    : []
  const pearl = beads.length ? union(...beads) : null
  if (word) {
    const m = lettering(s, f, word, k),
      safe = off(tree, -0.48 * k)
    const region = pearl ? diff(safe, off(pearl, 0.85 * k)) : safe
    const fit = Math.min(44 / m.w, 23 / m.h) * k
    const make = (percent) => move(off(scale(m.c, (fit * percent) / 100), s.bold), s.dx, -59 * k - s.dy)
    let size = s.size
    text = make(size)
    if (!diff(text, region).isEmpty()) {
      let lo = 0,
        hi = size
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2)
        if (diff(make(mid), region).isEmpty()) lo = mid
        else hi = mid
      }
      if (!lo) throw Error('Center the lettering or reduce its thickness.')
      text = make(lo)
      warn = 'Text fitted to ' + lo + '% to stay on the tree.'
    }
    if (center(text).h < 5) warn = 'Small lettering. Check the strokes in your sliced preview.'
  }
  const islands = base
    .decompose()
    .map(own)
    .sort((a, b) => b.area() - a.area())
  if (islands.length > 1) warn = 'Check the hanger connection before printing.'
  const full = base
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
  add('base', 'Backing and border', base, 0, 3.6)
  add('tree', 'Tree', tree, 3.6, 1.8)
  add('trunk', 'Trunk', trunk, 3.6, 1.8)
  add('ribbon', s.topper, topper, 3.6, 3.6)
  add('bead', 'Pearls', pearl, 5.4, 1.8)
  add('text', s.mode, text, 5.4, s.top)
  const bed = bedSize(s),
    bedError = !bed
      ? 'Enter bed dimensions from 1 to 5000 mm.'
      : width > bed.width || height > bed.depth
        ? 'Ornament exceeds the bed. Reduce its size or select a larger bed.'
        : ''
  return {
    cut,
    bed,
    bedError,
    parts,
    width,
    height,
    cy: (b + y) / 2,
    z: text ? 5.4 + s.top : 7.2,
    warn,
    loose: islands.slice(1).flatMap((c) => move(c, -(a + x) / 2, 0).toPolygons()),
    palette: Array.from({ length: Math.max(...parts.map((p) => p.slot)) }, (_, i) =>
      s['c' + (i + 1)].toUpperCase(),
    ),
  }
}
