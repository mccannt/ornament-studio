export const beds = {
  standard: [256, 256],
  mini: [180, 180],
  large: [325, 320],
}

export function bedSize(s) {
  const [width, depth] =
    s.bed === 'custom' ? [Number(s.bedWidth), Number(s.bedDepth)] : beds[s.bed] || beds.standard
  if (![width, depth].every((n) => Number.isFinite(n) && n >= 1 && n <= 5000)) return null
  return { width, depth }
}

const defaultName = 'James'

// Older PawPrints versions automatically saved the sample name on first open.
export function pawPreferences(saved) {
  if (!saved || saved.sampleVersion || saved.name !== 'Blue') return saved
  return { ...saved, name: defaultName }
}

const hauler = {
  vehicle: 'Truck',
  bed: 'standard',
  bedWidth: 220,
  bedDepth: 220,
  name: defaultName,
  mode: 'Name',
  mono: 'CLM',
  style: 'Classic',
  spacing: 0,
  type: 'Pacifico',
  size: 63,
  bold: 0,
  dx: 0,
  dy: 0,
  margin: 1.6,
  height: 70,
  top: 1,
  loop: 'Ribbon',
  push: 0,
  base: 1,
  truck: 3,
  tree: 2,
  detail: 4,
  text: 4,
  plate: 1,
  c1: '#1d1d1d',
  c2: '#289214',
  c3: '#fd437f',
  c4: '#fefefe',
  c5: '#e90201',
  c6: '#fdd804',
  unit: 'mm',
}
const pine = {
  bed: 'standard',
  bedWidth: 220,
  bedDepth: 220,
  unit: 'mm',
  name: defaultName,
  mode: 'Name',
  mono: 'EML',
  style: 'Classic',
  spacing: 0,
  type: 'Grand Hotel',
  size: 92,
  bold: 0.16,
  dx: 0,
  dy: 0,
  height: 100,
  top: 1.8,
  loop: 'Ribbon',
  push: 0,
  branch: 'Classic',
  topper: 'Bow',
  pearls: true,
  base: 1,
  tree: 2,
  ribbon: 3,
  trunk: 4,
  bead: 1,
  text: 1,
  c1: '#FFF1DA',
  c2: '#F19BA6',
  c3: '#E3AC50',
  c4: '#AF7252',
  c5: '#BCA0DB',
  c6: '#488666',
}
const paw = {
  bed: 'standard',
  bedWidth: 220,
  bedDepth: 220,
  name: defaultName,
  type: 'Mountains of Christmas',
  size: 100,
  bold: 0.1,
  lift: 0,
  style: 'Snowflake',
  heart: false,
  base: '#884800',
  paw: '#ffffff',
  detail: '#ffffff',
  width: 90,
  thick: 2.4,
  raise: 1,
  top: 1,
  hole: 5.5,
  loop: true,
}
export const designs = [
  { id: 'truck', title: 'Christmas Truck', category: 'Christmas', tint: '#f8ddd6', defaults: hauler },
  {
    id: 'pine',
    title: 'Ribbon Pine',
    category: 'Christmas',
    tint: '#d8eae1',
    defaults: { ...pine, vehicle: 'Ribbon Pine' },
  },
  {
    id: 'paw',
    title: 'PawPrints',
    category: 'Pets',
    tint: '#f6e6c9',
    defaults: { ...paw, unit: 'mm', mode: 'Name', vehicle: 'PawPrints' },
  },
  {
    id: 'bus',
    title: 'School Bus',
    category: 'Christmas',
    tint: '#e6e4f7',
    defaults: { ...hauler, vehicle: 'School bus', c3: '#ffc329', text: 1 },
  },
  {
    id: 'ferry',
    title: 'Cable Ferry',
    category: 'Local',
    tint: '#d8e8f5',
    defaults: { ...hauler, vehicle: 'Cable ferry', c3: '#93253b', ramp: 3, height: 45 },
  },
  {
    id: 'pub',
    title: 'Reeds Point Pub',
    category: 'Business',
    tint: '#f6dfe5',
    defaults: {
      ...hauler,
      vehicle: 'Reeds Point Pub',
      height: 85,
      c1: '#171717',
      c2: '#103fa4',
      c3: '#ed101a',
      c4: '#ffffff',
    },
  },
  {
    id: 'auvik',
    title: 'Auvik Laptop',
    category: 'Business',
    tint: '#e5dffa',
    defaults: {
      ...hauler,
      vehicle: 'Auvik',
      height: 84,
      c1: '#381a3a',
      c2: '#8f78fa',
      c3: '#efb947',
      c4: '#ffffff',
    },
  },
]

// Each design has its own state. Decode the older vehicle switcher's
// shared settings once, including colours for vehicles that weren't active.
export function fromHauler(d, prefs) {
  if (!prefs || d.id === 'auvik') return null
  const vehicle = d.defaults.vehicle
  const prior = prefs.vehicle || 'Truck'
  const pub = 'Reeds Point Pub'
  const ferry = 'Cable ferry'
  const returning = prior === pub ? prefs.returnTo : null
  const source = { ...prefs, ...returning }
  const active = source.vehicle || 'Truck'
  if (vehicle === pub) return prior === pub ? prefs : { ...d.defaults, ...prefs.pubSettings }
  const other = source.finishes?.[vehicle]
  const legacy =
    source.otherColor && vehicle !== active
      ? { c3: source.otherColor, truck: source.otherSlot, text: source.otherText }
      : null
  const finish = vehicle === active ? source : other || legacy || {}
  const s = { ...source, vehicle }
  for (const key of ['c3', 'truck', 'text']) s[key] = finish[key] ?? d.defaults[key]
  if ((active === ferry) !== (vehicle === ferry)) s.height = source.otherHeight ?? d.defaults.height
  if (vehicle === ferry) {
    if (source.otherHeight === undefined && s.height === 70) s.height = 45
    if (!source.classicFerry && s.c3 === '#dc3541') s.c3 = d.defaults.c3
    if (!source.classicFerry && s.ramp === 1) s.ramp = 3
  }
  return s
}
