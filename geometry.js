import init from 'manifold-3d'
import ot from 'opentype.js'
import wasmBinary from './node_modules/manifold-3d/manifold.wasm'
let C,
  M,
  garbage = []
export async function start() {
  let m = await init({ wasmBinary })
  m.setup()
  C = m.CrossSection
  M = m.Manifold
}
const own = (x) => (garbage.push(x), x)
function clear() {
  garbage.forEach((o) => o.delete())
  garbage = []
}
export const font = (b) => ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
const area = (p) =>
  p.reduce((s, [x, y], i) => {
    let [a, b] = p[(i + 1) % p.length]
    return s + x * b - y * a
  }, 0)
const solid = (p) => (area(p) < 0 ? p.reverse() : p)
const oval = (x, y, w, h = w, r = 0) =>
  Array.from({ length: 108 }, (_, i) => {
    let a = (i * Math.PI) / 54,
      u = w * Math.cos(a),
      v = h * Math.sin(a)
    return [x + u * Math.cos(r) - v * Math.sin(r), y + v * Math.cos(r) + u * Math.sin(r)]
  })
function curves(cmd) {
  let paths = [],
    p = [],
    a,
    b
  for (let { type, x, y, x1, y1, x2, y2 } of cmd) {
    if (type == 'M') {
      paths.push((p = [[x, y]]))
    }
    if (type == 'L') p.push([x, y])
    if (type == 'Q' || type == 'C') {
      let n = Math.min(40, Math.max(type == 'C' ? 18 : 5, Math.ceil(Math.hypot(a - x, b - y) / 0.55)))
      for (let i = 1; i <= n; i++) {
        let t = i / n,
          s = 1 - t
        p.push(
          type == 'Q'
            ? [s * s * a + 2 * s * t * x1 + t * t * x, s * s * b + 2 * s * t * y1 + t * t * y]
            : [
                s ** 3 * a + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t ** 3 * x,
                s ** 3 * b + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t ** 3 * y,
              ],
        )
      }
    }
    a = x
    b = y
  }
  return paths
}
const cross = (p) => own(new C(p)),
  off = (c, d) => own(c.offset(d, 'Round', 2, 48))
const union = (...cc) => own(C.union(cc)),
  diff = (a, b) => own(a.subtract(b)),
  move = (a, x, y) => own(a.translate(x, y)),
  scale = (a, k) => own(a.scale(k))
function letters(f, word) {
  if ([...word].some((ch) => !f.charToGlyphIndex(ch)))
    throw Error('This font lacks a character. Try another font.')
  let p = curves(f.getPath(word, 0, 0, 30, { features: { liga: true, rlig: true } }).commands)
    .filter((a) => a.length > 2)
    .map((a) => a.map(([x, y]) => [x, -y]))
  if (!p.length) throw Error('Enter printable letters.')
  if (area(p.reduce((a, b) => (Math.abs(area(a)) > Math.abs(area(b)) ? a : b))) < 0)
    p.forEach((a) => a.reverse())
  return center(cross(p))
}
function center(c) {
  const {
    min: [x, y],
    max: [a, b],
  } = c.bounds()
  return { c: move(c, -(x + a) / 2, -(y + b) / 2), w: a - x, h: b - y }
}
// Profile coordinates are measured down from the top in millimeters.
const path = (x, y, ...seg) =>
  cross([
    solid(
      curves([
        { type: 'M', x, y },
        ...seg.map((p) =>
          p.length == 2
            ? { type: 'L', x: p[0], y: p[1] }
            : { type: 'C', x1: p[0], y1: p[1], x2: p[2], y2: p[3], x: p[4], y: p[5] },
        ),
      ])[0].map(([x, y]) => [x, -y]),
    ),
  ])
const disk = (x, y, r, h = r, angle = 0) => cross([oval(x, -y, r, h, angle)])
export {
  M,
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
}
