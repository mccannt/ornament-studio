import { thumbnail } from './thumbnail'
import { M, own, clear, solid, cross } from './geometry'
import { zipSync, strToU8 } from 'fflate'
import { design as vehicles } from './vehicles'
import { design as pine } from './pine'
import { design as paw } from './paw'
export { start, font } from './geometry'

export function design(s, fonts, cut = false) {
  const font = fonts.get(s.type).parsed
  const sign =
    s.vehicle === 'Truck' ? 'Lobster' : s.vehicle === 'Reeds Point Pub' ? 'Bree Serif' : 'Lilita One'
  const m =
    s.vehicle === 'Ribbon Pine'
      ? pine(s, font, cut)
      : s.vehicle === 'PawPrints'
        ? paw(s, font, cut)
        : vehicles(s, font, fonts.get(sign).parsed, cut)
  return { ...m, vehicle: s.vehicle }
}
function meshed(m) {
  if (m.status() != 'NoError' || m.isEmpty())
    throw Error('Could not build this shape. Try a different font.')
  let { vertProperties: v, triVerts: t } = m.getMesh()
  return { v, t }
}
export function output(model, stl, useSlots = false) {
  if (model.bedError) throw Error(model.bedError)

  clear()
  try {
    let solids = model.parts.map((p) => {
      if (p.key != 'bead') return own(own(cross(p.paths).extrude(p.h)).translate(0, 0, p.z))
      // Revolve a quarter ellipse with a short straight skirt and flat underside.
      const pearls = p.paths.map((ring) => {
        const { min, max } = cross([solid(ring.slice())]).bounds(),
          radius = (max[0] - min[0]) / 2
        const profile = [
          [0, 0],
          [radius, 0],
        ]
        for (let i = 0; i <= 12; i++) {
          const a = (i * Math.PI) / 24
          profile.push([i === 12 ? 0 : radius * Math.cos(a), 0.32 + (p.h - 0.32) * Math.sin(a)])
        }
        return own(own(cross([profile]).revolve(48)).translate(min[0] + radius, min[1] + radius, p.z))
      })
      return own(M.union(pearls))
    })
    if (stl) {
      let body = own(M.union(solids)),
        { v, t } = meshed(body)
      let data = new Uint8Array(84 + (t.length / 3) * 50),
        view = new DataView(data.buffer)
      view.setUint32(80, t.length / 3, true)
      for (let i = 0; i < t.length; i += 3) {
        let a = 3 * t[i],
          b = 3 * t[i + 1],
          c = 3 * t[i + 2],
          n = [0, 1, 2].map((j) => {
            let k = (j + 1) % 3,
              l = (j + 2) % 3
            return (
              (v[b + k] - v[a + k]) * (v[c + l] - v[a + l]) -
              (v[b + l] - v[a + l]) * (v[c + k] - v[a + k])
            )
          })
        let d = Math.hypot(...n) || 1
        ;[
          ...n.map((x) => x / d),
          ...v.slice(a, a + 3),
          ...v.slice(b, b + 3),
          ...v.slice(c, c + 3),
        ].forEach((x, j) => view.setFloat32(84 + (i / 3) * 50 + j * 4, x, true))
      }
      return data
    }
    // Standard multipart model. Keep filament hints scoped to parts and never
    // serialize the preview bed, slicing settings or a printer profile.
    let components = '',
      objects = '',
      config = ''
    // Explicit Materials Extension colors on every face also work when the
    // slicer ignores the object's default material or part-level slot hint.
    const colors = model.palette.map((color) => '<m:color color="' + color + '"/>').join('')
    solids.forEach((m, i) => {
      let { v, t } = meshed(m),
        id = i + 1,
        p = model.parts[i]
      objects +=
        '<object id="' +
        id +
        '" type="model" name="' +
        p.title +
        '" pid="9" pindex="' +
        (p.slot - 1) +
        '"><mesh><vertices>'
      for (let j = 0; j < v.length; j += 3)
        objects += '<vertex x="' + v[j] + '" y="' + v[j + 1] + '" z="' + v[j + 2] + '"/>'
      objects += '</vertices><triangles>'
      const index = p.slot - 1
      // Native Bambu facet paint takes precedence over color matching. Use it
      // only for a user who wants to map directly to existing filament numbers.
      const codes = ['4', '8', '0C', '1C', '2C', '3C']
      const native = useSlots ? ' paint_color="' + codes[index] + '"' : ''
      const paint = native + ' pid="9" p1="' + index + '" p2="' + index + '" p3="' + index + '"'
      for (let j = 0; j < t.length; j += 3)
        objects +=
          '<triangle v1="' + t[j] + '" v2="' + t[j + 1] + '" v3="' + t[j + 2] + '"' + paint + '/>'
      objects += '</triangles></mesh></object>'
      components += '<component objectid="' + id + '"/>'
      config +=
        '<part id="' +
        id +
        '" subtype="normal_part"><metadata key="name" value="' +
        p.title +
        '"/><metadata key="extruder" value="' +
        p.slot +
        '"/></part>'
    })
    let xml = (s) => strToU8('<?xml version="1.0" encoding="UTF-8"?>' + s)
    let preview = thumbnail(model)
    return zipSync({
      'Metadata/thumbnail.png': preview,
      '[Content_Types].xml': xml(
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="png" ContentType="image/png"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>',
      ),
      '_rels/.rels': xml(
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/><Relationship Target="/Metadata/thumbnail.png" Id="rel1" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/thumbnail"/></Relationships>',
      ),
      '3D/3dmodel.model': xml(
        '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02"><metadata name="Application">Ornament Studio</metadata><metadata name="Designer">Ornament Studio</metadata><resources><m:colorgroup id="9">' +
          colors +
          '</m:colorgroup>' +
          objects +
          '<object id="10" type="model" name="' +
          model.vehicle +
          ' ornament"><components>' +
          components +
          '</components></object></resources><build><item objectid="10" transform="1 0 0 0 1 0 0 0 1 0 ' +
          -model.cy +
          ' 0"/></build></model>',
      ),
      'Metadata/model_settings.config': xml(
        '<config><object id="10"><metadata key="name" value="' +
          model.vehicle +
          ' ornament"/><metadata key="extruder" value="1"/>' +
          config +
          '</object></config>',
      ),
    })
  } finally {
    clear()
  }
}
export function bySlot(model) {
  const files = {}
  for (let slot of new Set(model.parts.map((p) => p.slot))) {
    let parts = model.parts.filter((p) => p.slot == slot)
    files[
      model.vehicle.replaceAll(' ', '-') +
        '-slot-' +
        slot +
        '-' +
        model.palette[slot - 1].slice(1) +
        '.stl'
    ] = output({ ...model, parts }, true)
  }
  return zipSync(files)
}
