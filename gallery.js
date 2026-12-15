import { createElement, Heart, ArrowUpRight } from 'lucide'
import { designs } from './settings'
import { design } from './model'
import { paint } from './draw'

export const $ = (id) => document.getElementById(id)
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('studio.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('studio.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
let filter = 'All designs',
  recent = load('recent', [])
const favourites = new Set(load('favourites', []))
export function opened(id) {
  recent = [id, ...recent.filter((x) => x !== id)]
  save('recent', recent)
}
const items = new Map()
export function gallery(fonts) {
  for (const label of ['All designs', ...new Set(designs.map((d) => d.category)), 'Favourites']) {
    const b = document.createElement('button')
    b.textContent = label
    if (label === 'Favourites') b.prepend(createElement(Heart))
    b.onclick = () => {
      filter = label
      render()
    }
    $('categories').append(b)
  }
  for (const d of designs) {
    const card = document.createElement('article')
    card.style.setProperty('--tint', d.tint)
    card.innerHTML =
      '<a href="#' +
      d.id +
      '"><div class=preview><canvas aria-hidden=true></canvas></div><div class=caption><h2>' +
      d.title +
      '</h2></div></a><button class=fav></button>'
    const fav = card.querySelector('.fav')
    fav.append(createElement(Heart))
    fav.onclick = () => {
      if (favourites.has(d.id)) favourites.delete(d.id)
      else favourites.add(d.id)
      save('favourites', [...favourites])
      render()
    }
    card.querySelector('.caption').append(createElement(ArrowUpRight))
    const canvas = card.querySelector('canvas')
    let m
    new ResizeObserver(() => {
      if (!canvas.clientWidth) return
      m ??= design(d.defaults, fonts)
      paint(canvas, m, 0.16, 0, 1, false, true, { gallery: true, tilt: 0.16, yaw: 0 })
    }).observe(canvas)
    items.set(d.id, card)
  }
  $('sort').value = load('sort', 'featured')
  $('sort').onchange = () => {
    save('sort', $('sort').value)
    render()
  }
  render()
}
export function render() {
  const chosen = designs.filter(
    (d) =>
      filter === 'All designs' ||
      filter === d.category ||
      (filter === 'Favourites' && favourites.has(d.id)),
  )
  if ($('sort').value === 'alpha') chosen.sort((a, b) => a.title.localeCompare(b.title))
  const rank = (d) => (recent.includes(d.id) ? recent.indexOf(d.id) : 100)
  if ($('sort').value === 'recent') chosen.sort((a, b) => rank(a) - rank(b))
  for (const b of $('categories').children) b.setAttribute('aria-pressed', b.textContent === filter)
  for (const d of chosen) {
    const button = items.get(d.id).querySelector('.fav'),
      active = favourites.has(d.id)
    button.setAttribute('aria-pressed', active)
    button.setAttribute(
      'aria-label',
      active ? 'Remove ' + d.title + ' from favourites' : 'Add ' + d.title + ' to favourites',
    )
  }
  $('cards').replaceChildren(...chosen.map((d) => items.get(d.id)))
  $('empty').hidden = chosen.length > 0
  $('empty').textContent = 'Select the heart on an ornament to add it to your favourites.'
}
