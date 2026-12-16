import { profiles, defaults, colorProject } from './project'
import { start, font, design, output, bySlot } from './model'
import { gallery, opened, render, load, save, $ } from './gallery'
import { designs, fromHauler, pawPreferences } from './settings'
import { paint } from './draw'
import catalog from './fonts'
import {
  LayoutGrid,
  Sun,
  Moon,
  createElement,
  Download,
  BookOpen,
  Box,
  Undo2,
  Redo2,
  Mouse,
  Minus,
  Plus,
  Grid2x2,
  RotateCcw,
  Type,
  Upload,
  FlipVertical2,
  Slice,
  Maximize,
  Sparkles,
  Palette,
  Ruler,
  ChevronDown,
  CircleDot,
  X,
  Snowflake,
  Heart,
  Star,
  Ban,
  Layers,
} from 'lucide'
const icons = {
  LayoutGrid,
  Download,
  BookOpen,
  Box,
  Undo2,
  Redo2,
  Mouse,
  Minus,
  Plus,
  Grid2x2,
  RotateCcw,
  Type,
  Upload,
  FlipVertical2,
  Slice,
  Maximize,
  Sparkles,
  Palette,
  Ruler,
  ChevronDown,
  CircleDot,
  X,
  Snowflake,
  Heart,
  Star,
  Ban,
  Layers,
}
const canvas = document.querySelector('main canvas'),
  dialog = document.querySelector('dialog')

function refreshTheme() {
  const dark = document.documentElement.classList.contains('dark')
  $('theme').replaceChildren(createElement(dark ? Sun : Moon))
  $('theme').setAttribute('aria-pressed', String(dark))
  $('theme').title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}
$('theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  try {
    localStorage.setItem('studio.theme', dark ? 'dark' : 'light')
  } catch {}
  refreshTheme()
  draw()
}
refreshTheme()
const fonts = new Map(),
  sessions = new Map()
let back = [],
  forward = [],
  current,
  initial = designs[0].defaults,
  paw = false,
  pine = false
const defaultTilt = 0.815,
  defaultYaw = 0.56
let s = { ...initial },
  model,
  x = defaultTilt,
  y = defaultYaw,
  zoom = 1,
  closeUp = false,
  cut = false
// Only explicit framing actions change the reference angles for 100% zoom.
let framing = { tilt: x, yaw: y }
function fitView() {
  framing = { tilt: x, yaw: y }
  zoom = 1
  draw()
}
function add(name, b) {
  let parsed = font(b),
    family = name === 'Bree Serif' ? 'FontBree' : 'Font' + fonts.size
  let face = new FontFace(family, b)
  document.fonts.add(face)
  face.load().catch(() => {})
  let opt = new Option(name, name)
  opt.style.fontFamily = family
  $('type').add(opt)
  fonts.set(name, { parsed, family })
}
for (let [name, b] of Object.entries(catalog)) add(name, b)
$('samples').onclick = () => {
  modal('Choose a font', '<div id=examples></div>')
  for (let [name, { family }] of fonts) {
    let b = document.createElement('button')
    b.className = 'format' + (name === s.type ? ' active' : '')
    let span = document.createElement('span')
    span.style.font = '23px ' + family
    span.textContent = (s.mode == 'Monogram' ? s.mono : s.name) || initial.name
    let sub = document.createElement('small')
    sub.textContent = name
    b.append(span, sub)
    b.onclick = () => {
      dialog.close()
      edit('type', name)
    }
    $('examples').append(b)
  }
}
const keys = {
  base: 'Base and tires',
  truck: 'Truck',
  ramp: 'Loading ramps',
  tree: 'Tree',
  detail: 'Trim and lettering',
  text: 'Name',
  plate: 'Name plate',
  bead: 'Pearls',
  trunk: 'Trunk',
  ribbon: 'Topper',
}
const groups = {
  branch: ['branches', 'Classic', 'Textured'],
  topper: ['toppers', 'Bow', 'Star'],
  mode: ['modes', 'Name', 'Monogram', 'None'],
  style: ['styles', 'Classic', 'Block', 'Single'],
  loop: ['loops', 'Ornament', 'Ribbon', 'None'],
}
for (let [key, [box, ...names]] of Object.entries(groups)) {
  for (let name of names) {
    let b = document.createElement('button')
    b.textContent = name
    b.value = name

    if (key == 'loop' && name != 'None')
      b.innerHTML += '<small>' + (name == 'Ribbon' ? '11 · 5 mm hole' : '7 · 3 mm hole') + '</small>'
    b.onclick = () => edit(key, name)
    $(box).append(b)
  }
}
for (let i = 1; i <= 6; i++)
  $('colors').insertAdjacentHTML(
    'beforeend',
    '<label class=color><span></span>Slot ' + i + '<input type=color id=c' + i + '></label>',
  )
for (let [key, title] of Object.entries(keys)) {
  $('parts').insertAdjacentHTML(
    'beforeend',
    '<div class="row field">' +
      title +
      '<button class="push color" id="pick' +
      key +
      '"></button></div>',
  )
  $('pick' + key).onclick = () => picker(key)
}
for (const style of ['Snowflake', 'Heart', 'Star', 'Ban']) {
  const b = document.createElement('button')
  b.append(createElement(icons[style]), style === 'Ban' ? 'None' : style)
  b.value = style
  b.onclick = () => edit('style', style)
  $('decor').append(b)
}
for (const [key, label] of Object.entries({ base: 'Base', paw: 'Border', detail: 'Details' }))
  $('pawColors').insertAdjacentHTML(
    'beforeend',
    '<label class=color><span></span>' + label + '<input type=color id=' + key + '></label>',
  )
function picker(key) {
  if (paw) {
    $(key).click()
    return
  }
  modal(keys[key], '<p>Choose a filament slot</p><div id=slots class=colors></div>')
  for (let i = 1; i <= (['Reeds Point Pub', 'Auvik'].includes(s.vehicle) ? 4 : 6); i++) {
    let b = document.createElement('button')
    b.className = 'color' + (s[key] == i ? ' active' : '')
    b.innerHTML = '<span style="background:' + s['c' + i] + '"></span>Slot ' + i
    b.onclick = () => {
      dialog.close()
      edit(key, i)
    }
    $('slots').append(b)
  }
}
function slider(box, key, label, min, max, step = 1, unit = 'mm') {
  $(box).insertAdjacentHTML(
    'beforeend',
    '<div class="row range field"><label for="' +
      key +
      '">' +
      label +
      '</label><input type=range min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" id="' +
      key +
      '"><output id="' +
      key +
      'Val"></output></div>',
  )
  $(key).dataset.unit = unit
}
slider('letter', 'size', 'Name size', 35, 150, 1, '%')
$('letter').insertAdjacentHTML(
  'beforeend',
  '<details id=more style="border:0;padding:0"><summary style="font-size:13px;color:var(--main)">Adjust lettering <span data-i=ChevronDown></span></summary><div id=extras></div></details>',
)
slider('gap', 'spacing', 'Letter gap', -4, 10, 0.5)
slider('extras', 'dx', 'Left / right', -45, 45, 0.5)
slider('extras', 'dy', 'Up / down', -90, 20, 0.5)
slider('extras', 'margin', 'Name plate', 0, 3, 0.1)
slider('extras', 'bold', 'Thicken', 0, 0.6, 0.05)
slider('extras', 'lift', 'Move up', -3, 3, 0.2)
slider('sizing', 'width', 'Width', 55, 150)
slider('sizing', 'thick', 'Base', 1.6, 5, 0.2)
slider('sizing', 'raise', 'Border', 0.6, 3, 0.2)
slider('holes', 'hole', 'Hole size', 3, 9, 0.5)
slider('sizing', 'height', 'Body height', 45, 110)
slider('sizing', 'top', 'Text layer', 0.4, 4, 0.1)
slider('holes', 'push', 'In / out', -3, 3, 0.1)
const fmt = (n) => (s.unit == 'mm' ? +n.toFixed(2) + ' mm' : +(n / 25.4).toFixed(3) + ' in')
document.querySelectorAll('[data-i]').forEach((el) => {
  el.prepend(createElement(icons[el.dataset.i]))
  if (el.title && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.title)
})
function draw() {
  if (!current) return
  canvas.parentElement.classList.toggle('studio', $('showBed').checked)
  $('bedView').querySelector('span').textContent = closeUp ? 'Fit bed' : 'Close-up'
  if (model) paint(canvas, model, x, y, zoom, $('showBed').checked, closeUp, framing)
  $('zoom').textContent = Math.round(zoom * 100) + '%'
}
function limits(key, label, min, max, step) {
  Object.assign($(key), { min, max, step })
  document.querySelector('label[for="' + key + '"]').textContent = label
}
function configure() {
  $('designTitle').textContent = current.title
  $('name').maxLength = paw ? 24 : 14
  document.querySelector('label[for="name"]').textContent = paw ? 'Pet name' : 'Name'
  $('pinePanel').hidden = !pine
  $('pawPanel').hidden = $('pawColors').hidden = $('pawLoop').hidden = !paw
  for (const id of ['modes', 'colors', 'assign', 'loops']) $(id).hidden = paw
  for (const id of ['lift', 'width', 'thick', 'raise', 'hole']) $(id).parentElement.hidden = !paw
  for (const id of ['height', 'push']) $(id).parentElement.hidden = paw
  limits('size', 'Name size', pine ? 40 : 35, pine ? 120 : 150, 1)
  limits('dx', 'Left / right', pine ? -10 : -45, pine ? 10 : 45, 0.5)
  limits('dy', 'Up / down', pine ? -12 : -90, pine ? 9 : 20, 0.5)
  limits('height', pine ? 'Tree height' : 'Body height', pine ? 60 : 45, pine ? 160 : 110, 1)
  limits('top', paw ? 'Details' : 'Text layer', pine ? 1.8 : 0.4, paw ? 2 : 4, paw || pine ? 0.2 : 0.1)
}
function refresh() {
  const ferry = s.vehicle === 'Cable ferry',
    pub = s.vehicle === 'Reeds Point Pub',
    team = current.id === 'auvik'
  $('colors').classList.toggle('four', pub || team)
  for (const id of ['c5', 'c6']) $(id).parentElement.hidden = pub || team
  for (const id of ['dx', 'dy']) $(id).parentElement.hidden = !pine && s.vehicle !== 'Truck'
  for (const id of ['margin', 'pickplate']) $(id).parentElement.hidden = s.vehicle !== 'Truck'
  $('pickramp').parentElement.hidden = !ferry
  $('picktruck').parentElement.hidden = pine
  $('picktrunk').parentElement.hidden = $('pickribbon').parentElement.hidden = !pine
  $('pickbead').parentElement.hidden = !pine || !s.pearls
  $('picktext').parentElement.hidden = s.mode === 'None'
  $('pickdetail').parentElement.hidden = pine
  for (const b of $('decor').children) {
    b.classList.toggle('active', s.style === b.value)
    b.setAttribute('aria-pressed', s.style === b.value)
  }
  keys.truck = pub ? 'Bow and ribbon' : s.vehicle
  keys.base = pine
    ? 'Backing and border'
    : pub
      ? 'Outline and ferry'
      : ferry
        ? 'Outline and backing'
        : 'Base and tires'
  keys.tree = pub ? 'Oval and banner' : ferry ? 'Wreath' : 'Tree'
  keys.detail = pub
    ? 'Background and pub lettering'
    : ferry
      ? 'Wheelhouse and rails'
      : 'Trim and lettering'
  if (team)
    Object.assign(keys, {
      base: 'Laptop and wordmark',
      truck: 'Gold lights',
      tree: 'Frame, keys and arches',
      detail: 'Screen, snow and lights',
    })
  for (const key in keys) $('pick' + key).parentElement.firstChild.textContent = keys[key]
  for (let [key, val] of Object.entries(s)) {
    let el = $(key)
    if (!el || !el.matches('input,select')) continue
    if (el.type === 'color' && typeof val !== 'string') continue
    if (el.type == 'number' && document.activeElement === el && el.value === String(val)) continue
    if (el.type == 'checkbox') el.checked = val === true
    else if (el.value !== String(val)) el.value = val
    if (el.type == 'range') $(key + 'Val').textContent = el.dataset.unit == '%' ? val + '%' : fmt(val)
    if (el.type == 'color') el.previousElementSibling.style.background = val
  }
  $('customBed').hidden = s.bed !== 'custom'
  $('holes').hidden = paw ? !s.loop : s.loop == 'None'
  $('type').style.fontFamily = fonts.get(s.type).family
  $('count').textContent = s.name.length + ' / ' + $('name').maxLength
  $('customize').hidden = s.mode == 'None'
  $('monobox').hidden = s.mode != 'Monogram'
  $('namebox').hidden = s.mode != 'Name'
  $('tip').textContent =
    s.style == 'Classic'
      ? 'First, last, middle. The family initial is largest.'
      : s.style == 'Single'
        ? 'Uses the first letter.'
        : 'Three equal initials.'
  $('gap').hidden = s.style == 'Single'
  $('top').parentElement.hidden = s.mode == 'None'
  if (!paw)
    for (let key in keys)
      if (key in s)
        $('pick' + key).innerHTML =
          '<span style="background:' + s['c' + s[key]] + '"></span>Slot ' + s[key]
  for (let [key, [box]] of Object.entries(groups))
    for (let b of $(box).children) {
      b.classList.toggle('active', b.value == s[key])
      b.setAttribute('aria-pressed', b.value == s[key])
    }
  $('undo').disabled = !back.length
  $('redo').disabled = !forward.length
  try {
    model = build(cut)
    if (cut) model.z = build(false).z
    $('dimensions').querySelector('span').textContent =
      [model.width, model.height, model.z]
        .map((v) => (s.unit == 'mm' ? +v.toFixed(1) : +(v / 25.4).toFixed(2)))
        .join(' × ') + (s.unit == 'mm' ? ' mm' : ' in')
    const b = model.bed
    $('bedStatus').textContent =
      model.bedError || fmt(b.width) + ' × ' + fmt(b.depth) + ' · Ornament fits'
    $('bedStatus').classList.toggle('invalid', !!model.bedError)
    $('fitText').textContent = pine ? model.warn : ''
    $('notice').textContent = model.bedError || (pine && !model.loose.length ? '' : model.warn)
    if (paw)
      save('paw.auto', {
        ...s,
        sampleVersion: 2,
        type: Object.hasOwn(catalog, s.type) ? s.type : initial.type,
      })
    if (model.bed) save('bed', bedSettings(s))
    $('export').disabled = !!model.bedError
    draw()
  } catch (e) {
    $('notice').textContent = e.message || 'Try another font.'
    $('export').disabled = true
    console.error(e)
  }
}
function build(slice) {
  return design(s, fonts, slice)
}
let last = '',
  time = 0
function edit(key, value) {
  if (key.startsWith('bed') || key === 'reset') {
    closeUp = false
    framing = { tilt: x, yaw: y }
    zoom = 1
  }
  if (
    key == last &&
    Date.now() - time < 650 &&
    [
      'dx',
      'dy',
      'margin',
      'spacing',
      'size',
      'name',
      'mono',
      'bold',
      'height',
      'top',
      'push',
      'bedWidth',
      'bedDepth',
      'c1',
      'c2',
      'c3',
      'c4',
      'c5',
      'c6',
      'width',
      'thick',
      'raise',
      'lift',
      'hole',
      'base',
      'paw',
      'detail',
    ].includes(key)
  ) {
  } else back.push(s)
  if (back.length > 100) back.shift()
  time = Date.now()
  last = key
  forward.length = 0
  s = key == 'reset' ? { ...initial, ...bedSettings(s) } : { ...s, [key]: value }
  refresh()
}
for (let key of new Set(designs.flatMap((d) => Object.keys(d.defaults))))
  if ($(key)?.matches('input,select'))
    $(key).oninput = (e) => {
      let t = e.target
      edit(key, t.type == 'checkbox' ? t.checked : t.type == 'range' ? +t.value : t.value)
    }
$('reset').onclick = () => {
  edit('reset')
  $('home').click()
}
$('undo').onclick = () => {
  last = ''
  forward.push(s)
  s = back.pop()
  refresh()
}
$('redo').onclick = () => {
  last = ''
  back.push(s)
  s = forward.pop()
  refresh()
}
$('upload').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  let file = e.target.files[0]
  if (!file) return
  try {
    let name =
      file.name.replace(/\.[^.]+$/, '') + ' (' + (fonts.size - Object.keys(catalog).length + 1) + ')'
    add(name, new Uint8Array(await file.arrayBuffer()))
    edit('type', name)
  } catch {
    modal('Font unavailable', '<p>Try a static .ttf, .otf or .woff font.</p>')
  }
  e.target.value = ''
}
function magnify(k) {
  zoom = Math.max(0.4, Math.min(closeUp ? 3 : 10, k))
  draw()
}
$('minus').onclick = () => magnify(zoom - 0.1)
$('plus').onclick = () => magnify(zoom + 0.1)
$('front').onclick = () => {
  x = y = 0
  fitView()
}
$('home').onclick = () => {
  drag = null
  closeUp = false
  cut = false
  refresh()
  $('cut').setAttribute('aria-pressed', false)
  $('showBed').checked = true
  x = defaultTilt
  y = defaultYaw
  fitView()
}
$('home').setAttribute('aria-label', 'Reset view')
$('showBed').onchange = draw
$('bedView').onclick = () => {
  closeUp = !closeUp
  fitView()
}
canvas.onwheel = (e) => {
  e.preventDefault()
  magnify(zoom * Math.exp(-e.deltaY * 0.001))
}
// Bambu Studio medium orbit sensitivity, expressed in CSS pixels.
const radiansPerPixel = (0.4 * Math.PI) / 180
let drag,
  points = new Map(),
  pinch
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId, [e.clientX, e.clientY])
  drag = { left: e.clientX, top: e.clientY, tap: true }
  if (points.size > 1) {
    drag = null
    pinch = [distance(), zoom]
  }
}
function distance() {
  let [a, b] = points.values()
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}
canvas.onpointermove = (e) => {
  if (!points.has(e.pointerId)) return
  points.set(e.pointerId, [e.clientX, e.clientY])
  if (points.size > 1) return magnify((pinch[1] * distance()) / Math.max(1, pinch[0]))
  if (!drag) return
  const dx = e.clientX - drag.left,
    dy = e.clientY - drag.top
  if (drag.tap && Math.hypot(dx, dy) <= 4) return
  drag.tap = false
  drag.left = e.clientX
  drag.top = e.clientY
  // Advance the anchor even at either pole so reversing is immediate.
  x = Math.max(0, Math.min(Math.PI, x - dy * radiansPerPixel))
  y -= dx * radiansPerPixel
  draw()
}
canvas.onpointerup = (e) => {
  if (!drag?.tap) return
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.resetTransform()
  let p = canvas.hits?.findLast(
    (p) => p.key && ctx.isPointInPath(p.path, e.offsetX * p.d - p.x, e.offsetY * p.d - p.y),
  )
  ctx.restore()
  if (p) picker(p.key)
}
canvas.onlostpointercapture = (e) => {
  points.delete(e.pointerId)
  drag = null
}
$('flip').onclick = () => {
  x = Math.cos(x) > 0 ? Math.PI : 0
  y = 0
  fitView()
}
$('cut').onclick = () => {
  cut = !cut
  $('cut').setAttribute('aria-pressed', cut)
  refresh()
}
$('full').onclick = () => {
  let expanded = canvas.parentElement.classList.toggle('expanded')
  $('full').setAttribute('aria-pressed', expanded)
  $('full').title = expanded ? 'Exit full screen' : 'Full screen'
}
document.addEventListener('keydown', (e) => {
  if (e.key == 'Escape' && !dialog.open && canvas.parentElement.classList.contains('expanded'))
    $('full').click()
})
$('dimensions').onclick = () => edit('unit', s.unit == 'mm' ? 'inches' : 'mm')
$('dimensions').onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key)) $('dimensions').click()
}
document.addEventListener('keydown', (e) => {
  if (
    !current ||
    dialog.open ||
    !(e.metaKey || e.ctrlKey) ||
    e.key.toLowerCase() !== 'z' ||
    e.target.matches('input,select')
  )
    return
  e.preventDefault()
  $(e.shiftKey ? 'redo' : 'undo').click()
})
new ResizeObserver(draw).observe(canvas)
function modal(title, html) {
  $('title').textContent = title
  $('body').innerHTML = html
  dialog.showModal()
}
$('close').onclick = () => dialog.close()
$('guide').onclick = () =>
  modal(
    'Printing your ornament',
    '<p>Choose a design, edit the lettering and tap a part to change its colour. Select the dimensions to switch units. The grid is spaced at 10 mm.</p>' +
      '<ol><li>Check the hanger and fine lettering in your sliced preview. Print flat with the backing on the bed. Half view only affects inspection.</li>' +
      '<li>For automatic colours, choose the matching printer, nozzle and process. Open the 3MF as a project in Bambu Studio. It uses PLA Basic and can change the active system profiles.</li>' +
      '<li>To keep your current printer and process, choose a model-only export and match colours manually or use numbered slots.</li>' +
      '<li>For separate STLs, unzip and import together as parts of one object. Keep their original positions.</li></ol>',
  )
function layers(m) {
  return m
    ? m.parts
        .map(
          (p) =>
            '<div class="row field"><span style="border:1px solid #0002;width:18px;height:18px;border-radius:50%;background:' +
            p.color +
            '"></span>' +
            p.title.replace('Border and decorations', 'Border') +
            ' <small>' +
            p.color.toUpperCase() +
            '</small><span class=push>' +
            p.z.toFixed(1) +
            ' – ' +
            (p.z + p.h).toFixed(1) +
            ' mm</span></div>',
        )
        .join('')
    : ''
}
let remember = false
$('export').onclick = () => {
  let m = build(false)
  modal(
    'Export ornament',
    '<p>' +
      $('dimensions').innerText +
      ' · Full ornament</p>' +
      (m.warn
        ? '<p style="color:#e65644">' +
          m.warn +
          ' ' +
          (m.loose.length ? 'Export includes all loose pieces.' : '') +
          '</p>'
        : '') +
      '<button class="format active" id=multi><span>3MF · Multicolor<small>Open as a project in Bambu Studio to load your colors.</small></span></button><button class=format id=single><span>STL · Single color<small>All layers in one mesh.</small></span></button><button class=format id=separate><span>STL per color · ZIP<small>One aligned file for each filament slot.</small></span></button><details><summary>Layer heights</summary><div id=layerlist></div></details><label class="row field"><input type=checkbox id=remember>Save settings on download</label><small>On this device only. Names, initials and uploaded fonts are excluded.</small><div id=mapHelp><label class=field>Color handling<select id=handling><option value=project>Bambu project · Keep design colors</option><option value=match>Model only · Match colors manually</option><option value=slots>Model only · Use existing slots</option></select></label><div id=system><label class=field>Printer and nozzle<select id=machine></select></label><label class=field>System process<select id=process></select></label></div><small id=how></small><p>Filament colors</p><div id=legend></div></div><p id=error></p><button class=primary id=save>Download 3MF</button>',
  )
  for (const slot of [...new Set(m.parts.map((p) => p.slot))].sort()) {
    const color = m.palette[slot - 1],
      names = m.parts
        .filter((p) => p.slot == slot)
        .map((p) => p.title)
        .join(', ')
    $('legend').insertAdjacentHTML(
      'beforeend',
      '<div class="row" style="margin:6px 0"><span class=swatch style="flex:none;background:' +
        color +
        '"></span><b>' +
        slot +
        '</b> ' +
        names +
        '<small class=push>' +
        color +
        '</small></div>',
    )
  }
  const printer = paw ? 'pawPrinter-' : pine ? 'pinePrinter-' : 'truckPrinter-'
  const saved =
    load('printer.' + s.bed, null) || legacy(printer + s.bed) || legacy('truckPrinter-' + s.bed) || {}
  for (let name of Object.keys(profiles)) $('machine').add(new Option(name, name))
  $('machine').value = profiles[saved.machine] ? saved.machine : defaults[s.bed] || defaults.standard
  $('machine').onchange = () => {
    const choices = profiles[$('machine').value][3]
    $('process').replaceChildren(...choices.map((n) => new Option(n, n)))
    if (choices.includes(saved.process)) $('process').value = saved.process
  }
  $('machine').onchange()
  $('handling').onchange = () => {
    let mode = $('handling').value
    $('system').hidden = mode != 'project'
    $('how').textContent =
      mode == 'project'
        ? 'Uses the selected system profiles and PLA Basic. Verify the nozzle and materials before slicing.'
        : mode == 'slots'
          ? 'Assigns paint by number using your current filament colors.'
          : 'Match filaments in Bambu Studio. Skip removes the paint.'
  }
  if (['project', 'slots', 'match'].includes(saved.mode)) $('handling').value = saved.mode
  $('handling').onchange()
  $('remember').checked = remember
  if (paw) {
    $('remember').parentElement.hidden = true
    $('remember').parentElement.nextElementSibling.textContent =
      'PawPrints saves this design and pet name on this device automatically.'
  }
  $('layerlist').innerHTML = layers(m)
  let format = 'multi',
    formats = { multi: '3MF', single: 'STL', separate: 'ZIP' }
  for (let key in formats)
    $(key).onclick = () => {
      $(format).classList.remove('active')
      format = key
      $('mapHelp').hidden = key != 'multi'
      $(key).classList.add('active')
      $('save').textContent = 'Download ' + formats[key]
    }
  $('save').onclick = () => {
    try {
      let a = document.createElement('a')
      let label = s.mode == 'None' ? '' : s.mode == 'Name' ? s.name : s.mono
      a.download =
        (label.trim().replace(/[^\p{L}\d -]/gu, '') || 'Ornament') +
        '-' +
        s.vehicle.replaceAll(' ', '-') +
        (format == 'multi' && $('handling').value == 'slots' ? '-Slots.' : '.') +
        formats[format].toLowerCase()
      const project = format == 'multi' && $('handling').value == 'project'
      const machine = $('machine').value,
        process = $('process').value
      let bytes = project
        ? colorProject(m, machine, process)
        : format == 'separate'
          ? bySlot(m)
          : output(m, format == 'single', $('handling').value == 'slots')
      if (format === 'multi') save('printer.' + s.bed, { machine, process, mode: $('handling').value })
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }))
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      remember = $('remember').checked
      try {
        let { name, mono, ...settings } = s
        if (!Object.hasOwn(catalog, settings.type)) settings.type = 'Pacifico'
        if (paw) {
          dialog.close()
          return
        }
        if (remember) localStorage.setItem('studio.prefs.' + current.id, JSON.stringify(settings))
        else localStorage.setItem('studio.prefs.' + current.id, 'false')
      } catch {
        if (remember) {
          $('error').textContent = 'Downloaded. Browser storage is unavailable.'
          return
        }
      }
      dialog.close()
    } catch (e) {
      $('error').textContent = e.message
    }
  }
}
function bedSettings({ bed, bedWidth, bedDepth, unit }) {
  return { bed, bedWidth, bedDepth, unit }
}
function legacy(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
// On GitHub Pages these sites share an origin. Import only compatible preferences.
function previous(d) {
  if (d.id === 'paw') return pawPreferences(load('paw.auto', null) || legacy('pawformWinter'))
  if (d.id === 'pine') return legacy('pinePrefs')
  return fromHauler(d, legacy('truckPrefs'))
}
let lastLettering
function route() {
  const next = designs.find((d) => '#' + d.id === location.hash)
  if (current) {
    if (!pine && !paw) {
      lastLettering = Object.fromEntries(
        ['name', 'mono', 'mode', 'style', 'spacing', 'type', 'size', 'bold'].map((key) => [key, s[key]]),
      )
    }
    sessions.set(current.id, { s, back, forward, remember })
    if (document.querySelector('section.expanded')) $('full').click()
  }
  current = next
  dialog.close()
  document.body.classList.toggle('editing', !!next)
  document.querySelector('main').hidden = $('library').hidden = $('export').hidden = !next
  $('gallery').hidden = !!next
  document.title = next
    ? next.title + ' · Ornament Studio'
    : 'Ornament Studio · Design. Personalize. Print.'
  if (!next) {
    model = null
    render()
    return
  }
  opened(next.id)
  initial = next.defaults
  paw = next.id === 'paw'
  pine = next.id === 'pine'
  const session = sessions.get(next.id)
  const saved = load('prefs.' + next.id, null)
  const old = paw ? previous(next) : (saved ?? previous(next))
  const prefs = Object.fromEntries(
    Object.entries(old || {}).filter(([key]) => Object.hasOwn(initial, key)),
  )
  const state = session?.s || {
    ...initial,
    ...prefs,
    ...(!paw && !pine && !saved ? lastLettering : {}),
    vehicle: initial.vehicle,
  }
  s = { ...state, ...load('bed', {}) }
  if (!fonts.has(s.type)) s.type = initial.type
  back = session?.back || []
  forward = session?.forward || []
  remember = session?.remember ?? !!saved
  last = ''
  configure()
  $('home').click()
  document.querySelector('aside').scrollTop = 0
  window.scrollTo(0, 0)
}
$('changeDesign').onclick = () => (location.hash = 'gallery')
start()
  .then(() => {
    gallery(fonts)
    route()
    window.addEventListener('hashchange', route)
  })
  .catch((e) => {
    $('empty').hidden = false
    $('empty').textContent = e.message
    console.error(e)
  })
