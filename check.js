import { colorProject } from './project'
import { start, design, output, bySlot, font } from './model'
import { designs, fromHauler, pawPreferences } from './settings'
import catalog from './fonts'
import { unzipSync, strFromU8 } from 'fflate'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import baseline from './baseline.json'
const digest = (data) => createHash('sha256').update(data).digest('hex')
await start()
const fonts = new Map(Object.entries(catalog).map(([key, data]) => [key, { parsed: font(data) }]))
assert.equal(fonts.size, 46)
fs.mkdirSync('artifacts', { recursive: true })
for (const { id, defaults: s } of designs) {
  const draw = (options = {}, cut = false) => design({ ...s, ...options }, fonts, cut)
  assert.equal(s.name, 'James')
  const m = draw()
  assert(m.parts.some((p) => p.key === (id === 'paw' ? 'detail' : 'text')))
  const original = id === 'pine' ? draw({ name: 'Emma' }) : id === 'paw' ? draw({ name: 'Blue' }) : m
  const stl = output(m, true),
    project = colorProject(m),
    zip = bySlot(m)
  const archive = unzipSync(project),
    xml = strFromU8(archive['3D/3dmodel.model'])
  if (id === 'auvik') {
    assert.deepEqual(m.palette, ['#381A3A', '#8F78FA', '#EFB947', '#FFFFFF'])
    assert.equal(m.parts.length, 7)
    assert(m.parts.some((p) => p.title === 'Frame and keys'))
    assert.equal(m.parts.find((p) => p.key === 'text').z, 3)
    for (const height of [45, 84, 110])
      for (const loop of ['Ribbon', 'Ornament', 'None'])
        for (const push of [-3, 0, 3]) {
          const variant = draw({ height, loop, push, name: 'ChristopherLee', size: 150, bold: 0.6 })
          assert(!variant.warn)
          const points = variant.parts.find((p) => p.key === 'text').paths.flat()
          assert(
            points.every(
              ([x, y]) =>
                Math.abs(x) <= (20.01 * height) / 70 &&
                Math.abs(y + (59 * height) / 70) <= (5.31 * height) / 70,
            ),
          )
        }
  } else {
    assert.equal(digest(original === m ? stl : output(original, true)), baseline[id].stl, id + ' STL')
    const legacyXML =
      original === m ? xml : strFromU8(unzipSync(output(original, false))['3D/3dmodel.model'])
    assert.equal(
      digest(legacyXML.match(/<mesh>.*?<\/mesh>/gs).join('')),
      baseline[id].meshes,
      id + ' 3MF',
    )
    assert.deepEqual(m.palette, baseline[id].palette)
  }
  for (const [ext, data] of Object.entries({ stl, zip, '3mf': project }))
    fs.writeFileSync('artifacts/' + id + '.' + ext, data)
  const config = JSON.parse(strFromU8(archive['Metadata/project_settings.config']))
  assert.deepEqual(config.filament_colour, m.palette)
  assert(!Object.keys(archive).some((n) => n.includes('preset')))
  assert.equal(Object.keys(unzipSync(zip)).length, new Set(m.parts.map((p) => p.slot)).size)
  for (const slots of [false, true]) {
    const files = unzipSync(output(m, false, slots))
    assert(!files['Metadata/project_settings.config'])
    const data = strFromU8(files['3D/3dmodel.model'])
    assert.equal(
      (data.match(/paint_color=/g) || []).length,
      slots ? data.match(/<triangle /g).length : 0,
    )
  }
  assert(draw({}, true).cut)
  assert(!draw({ bed: 'mini' }).bedError)
  assert.throws(() => output(draw({ bed: 'custom', bedWidth: 12 }), true), /bed/)
  if (id === 'pine')
    for (const branch of ['Classic', 'Textured'])
      for (const topper of ['Star', 'Bow'])
        for (const pearls of [true, false]) {
          const tree = draw({ branch, topper, pearls })
          assert.equal(
            tree.parts.some((p) => p.key === 'bead'),
            pearls,
          )
          assert(output(tree, true).length > 84)
        }
  if (id === 'paw') {
    for (const style of ['Snowflake', 'Heart', 'Star', 'Ban'])
      assert(output(draw({ style, heart: true, loop: false }), true).length > 84)
    assert.equal(draw({ detail: '#ffaa00' }).palette.length, 3)
  } else {
    assert(output(draw({ mode: 'None' }), true).length > 84)
    for (const style of ['Classic', 'Block', 'Single'])
      assert(output(draw({ mode: 'Monogram', style }), true).length > 84)
  }
  console.log(id, 'geometry, palette and export checks passed')
}
for (const type of fonts.keys()) {
  for (const { defaults: s } of designs) {
    const m = design({ ...s, type, name: 'Trent' }, fonts)
    assert(m.parts.length > 1 && !m.bedError, type)
  }
}
console.log('46 fonts across seven designs passed')

const ferry = designs.find((d) => d.id === 'ferry')
const saved = {
  vehicle: 'Truck',
  otherHeight: 52,
  finishes: { 'Cable ferry': { truck: 2, text: 1, c3: '#443322' } },
}
assert.equal(fromHauler(ferry, saved).height, 52)
assert.equal(fromHauler(ferry, saved).c3, '#443322')
assert.equal(fromHauler(ferry, { vehicle: 'Cable ferry', height: 70 }).height, 45)
assert.equal(fromHauler(ferry, { vehicle: 'Reeds Point Pub', returnTo: saved }).height, 52)

assert.equal(pawPreferences({ name: 'Blue' }).name, 'James')
assert.equal(pawPreferences({ name: 'Riley' }).name, 'Riley')
assert.equal(pawPreferences({ name: 'Blue', sampleVersion: 2 }).name, 'Blue')
