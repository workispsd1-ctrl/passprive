#!/usr/bin/env node
/**
 * Generates src/app/theme-dark.css — the site-wide dark appearance.
 *
 * The site's colours are written straight into class names (`bg-white`,
 * `text-[#2C2D32]`, `border-gray-100`, …), so instead of adding a dark variant
 * to every element by hand this script:
 *   1. scans src/ for every Tailwind class (Tailwind's own scanner),
 *   2. compiles the colour utilities with the site's real globals.css,
 *   3. re-emits each one under `[data-theme=dark]` with its colour mapped to a
 *      dark counterpart (light surfaces → dark surfaces, dark text → light text,
 *      light borders → dim borders; brand/saturated colours and translucent
 *      overlays are kept).
 *
 * Hand-written `pp-dark:` classes still win (see globals.css), so any screen can
 * fine-tune its dark look. Re-run after adding new colours:  npm run gen:dark
 * (it also runs automatically before `dev` and `build`).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { Scanner } from '@tailwindcss/oxide'
import { compile } from '@tailwindcss/node'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'src/app/theme-dark.css')
const GLOBALS = path.join(root, 'src/app/globals.css')

/* ---------- 1. candidates ---------- */
const COLOR_UTIL = /^-?(bg|text|border(-[xytrblse])?|from|via|to|fill|stroke|ring|outline|divide|decoration|caret|accent|shadow)(-|$)/
const candidates = new Scanner({ sources: [{ base: path.join(root, 'src'), pattern: '**/*', negated: false }] })
  .scan()
  .filter(c => {
    const parts = c.split(':')
    if (parts.slice(0, -1).some(v => v === 'dark' || v === 'pp-dark')) return false
    return COLOR_UTIL.test(parts.at(-1).replace(/^!/, ''))
  })

/* ---------- 2. compile ---------- */
const compiler = await compile(fs.readFileSync(GLOBALS, 'utf8'), { base: path.dirname(GLOBALS), onDependency() {} })
const built = postcss.parse(compiler.build(candidates))

// theme colours: --color-* (Tailwind palette + @theme) and :root custom properties
const vars = new Map()
built.walkDecls(/^--/, d => { if (!vars.has(d.prop)) vars.set(d.prop, d.value) })
for (const file of [path.join(root, 'node_modules/tailwindcss/theme.css'), GLOBALS]) {
  postcss.parse(fs.readFileSync(file, 'utf8')).walkDecls(/^--/, d => {
    if (d.parent?.selector === '.dark') return
    if (!vars.has(d.prop)) vars.set(d.prop, d.value)
  })
}
function resolveVar(name, depth = 0) {
  const v = vars.get(name)
  if (!v || depth > 5) return null
  const m = /^var\((--[\w-]+)\)$/.exec(v.trim())
  return m ? resolveVar(m[1], depth + 1) : v.trim()
}

/* ---------- colour maths (OKLCH) ---------- */
function hexToRgb(hex) {
  let h = hex.slice(1)
  if (h.length <= 4) h = [...h].map(c => c + c).join('')
  const n = [0, 2, 4, 6].map(i => (i < h.length ? parseInt(h.slice(i, i + 2), 16) : 255))
  return { r: n[0] / 255, g: n[1] / 255, b: n[2] / 255, a: n[3] / 255 }
}
function rgbToOklch({ r, g, b, a }) {
  const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(A, Bb), H: ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360, a }
}
function parseColor(str) {
  const s = str.trim().toLowerCase()
  if (/^#[0-9a-f]{3,8}$/.test(s)) return rgbToOklch(hexToRgb(s))
  let m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+)(%?))?\s*\)$/.exec(s)
  if (m) return { L: m[2] ? +m[1] / 100 : +m[1], C: +m[3], H: +m[4], a: m[5] ? (m[6] ? +m[5] / 100 : +m[5]) : 1 }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/.exec(s)
  if (m) return rgbToOklch({ r: m[1] / 255, g: m[2] / 255, b: m[3] / 255, a: m[4] ? (m[5] ? m[4] / 100 : +m[4]) : 1 })
  if (s === 'white') return rgbToOklch({ r: 1, g: 1, b: 1, a: 1 })
  if (s === 'black') return rgbToOklch({ r: 0, g: 0, b: 0, a: 1 })
  return null
}
const fmt = ({ L, C, H, a = 1 }) => `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(4)} ${H.toFixed(1)}${a < 1 ? ` / ${+a.toFixed(3)}` : ''})`

/**
 * Dark counterpart for one colour, by role. Returns null to keep it.
 *   surface — page #1D1B20 ≈ L 22%; lighter light-surfaces become slightly
 *             lighter dark-surfaces so cards stay distinct from the page
 *   text    — dark text turns light keeping the order (primary → secondary → hint)
 *   line    — light borders/dividers become dim lines
 */
export function darken(c, role) {
  // faint surfaces/lines are glass over photos or brand tints — keep them
  if (c.a < 0.5 && role !== 'text') return null
  const d = darkenOpaque(c, role)
  return d && { ...d, a: c.a }
}

function darkenOpaque(c, role) {
  const neutral = c.C < 0.035
  if (role === 'surface') {
    if (neutral && c.L >= 0.5) return { L: 0.22 + (1 - c.L) * 0.9, C: Math.min(c.C, 0.008), H: c.H }
    if (neutral && c.L > 0.12) return { L: Math.min(c.L + 0.12, 0.45), C: c.C, H: c.H }
    if (!neutral && c.L >= 0.86) return { L: 0.3, C: Math.min(c.C * 1.4, 0.06), H: c.H } // light tints
    return null
  }
  if (role === 'text') {
    if (neutral && c.L < 0.95) return { L: 0.99 - c.L * 0.45, C: Math.min(c.C, 0.01), H: c.H }
    if (!neutral && c.L < 0.55) return { L: 0.78, C: Math.min(c.C, 0.16), H: c.H }
    if (!neutral && c.L >= 0.9) return { L: 0.32, C: Math.min(c.C * 1.4, 0.06), H: c.H } // pale tint used as text on dark chips
    return null
  }
  // line
  if (neutral && c.L >= 0.6) return { L: Math.min(0.22 + (1 - c.L) * 1.6, 0.5), C: Math.min(c.C, 0.01), H: c.H }
  if (neutral) return { L: 1 - c.L * 0.6, C: c.C, H: c.H }
  if (c.L >= 0.86) return { L: 0.38, C: Math.min(c.C * 1.4, 0.06), H: c.H }
  return null
}

/*
 * Cards: a white card with a shadow sits on a white page in light mode and the
 * shadow draws its edge. On a dark page that shadow is invisible, so in dark a
 * shadowed white surface is lifted a step above the page and every shadow gets
 * a deeper drop plus a faint light outline.
 */
const SHADOWED = ':where([class*="shadow-"]:not([class*="shadow-none"]), [class~="shadow"])'
const ELEVATED = { surface: { L: 0.275, C: 0.006, H: 300 }, line: { L: 0.34, C: 0.006, H: 300 } }
const DARK_SHADOW = '0 6px 20px rgb(0 0 0 / 0.45), 0 0 0 1px rgb(255 255 255 / 0.09)'

/** near-white, (nearly) opaque source colour — the light-mode card surface */
function isCardWhite(value) {
  const v = value.trim()
  const mix = /^color-mix\(in [a-z]+,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/i.exec(v)
  const token = mix ? mix[1] : v
  const ref = /^var\((--[\w-]+)\)$/.exec(token.trim())
  const c = parseColor((ref ? resolveVar(ref[1]) : token) ?? '')
  const a = (c?.a ?? 0) * (mix ? +mix[2] / 100 : 1)
  return !!c && c.C < 0.035 && c.L >= 0.97 && a >= 0.75
}

const ROLE = prop => {
  if (prop === '--tw-shadow') return 'shadow'
  if (prop === 'background-color' || /^--tw-gradient-(from|via|to)$/.test(prop)) return 'surface'
  if (['color', 'fill', 'stroke', 'caret-color', 'text-decoration-color', 'accent-color'].includes(prop)) return 'text'
  if (/^border(-[a-z]+)*-color$/.test(prop) || prop === 'outline-color' || prop === '--tw-ring-color') return 'line'
  return null
}

function mapColor(token, role, alpha = 1) {
  const v = token.trim()
  const ref = /^var\((--[\w-]+)\)$/.exec(v)
  const raw = ref ? resolveVar(ref[1]) : v
  const c = raw && parseColor(raw)
  const d = c && darken({ ...c, a: c.a * alpha }, role)
  return d ? fmt(d) : null
}

function mapValue(value, role) {
  const v = value.trim()
  if (role === 'shadow') return /^0 0 #0000$/.test(v) ? null : `${v}, ${DARK_SHADOW}`
  // opacity modifier: color-mix(in oklab, COLOR 80%, transparent)
  const mix = /^color-mix\(in [a-z]+,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/i.exec(v)
  if (mix) return mapColor(mix[1], role, +mix[2] / 100)
  if (/color-mix\(|transparent|currentcolor|inherit/i.test(v)) return null
  return mapColor(v, role)
}

/* ---------- 3. emit ---------- */
const layer = postcss.atRule({ name: 'layer', params: 'utilities' })
let count = 0
built.walkAtRules('layer', at => {
  if (at.params !== 'utilities') return
  at.each(rule => {
    if (rule.type !== 'rule') return
    const copy = rule.clone()
    let changed = 0
    let cardRole = null
    copy.walkDecls(d => {
      const role = ROLE(d.prop)
      if ((role === 'surface' && d.prop === 'background-color') || role === 'line') {
        if (isCardWhite(d.value)) cardRole = role
      }
      const next = role && mapValue(d.value, role)
      if (next) { d.value = next; changed++ } else d.remove()
    })
    if (!changed) return
    // drop now-empty nested blocks (e.g. @supports with only kept values)
    let pruned = true
    while (pruned) {
      pruned = false
      copy.walk(n => { if ((n.type === 'rule' || n.type === 'atrule') && n.nodes && n.nodes.length === 0) { n.remove(); pruned = true } })
    }
    const lifted = cardRole && copy.clone()
    copy.selectors = copy.selectors.map(s => `[data-theme=dark] ${s}`)
    layer.append(copy)
    count++
    if (lifted) {
      // same class on a shadowed element → raised card surface / edge
      lifted.walkDecls(d => { if (ROLE(d.prop) === cardRole) d.value = fmt({ ...ELEVATED[cardRole], a: 1 }) })
      lifted.selectors = lifted.selectors.map(s => `[data-theme=dark] ${s}${SHADOWED}`)
      layer.append(lifted)
    }
  })
})

const header = `/* AUTO-GENERATED by scripts/gen-dark-theme.mjs — do not edit; run \`npm run gen:dark\`. ${count} colour utilities. */\n`
const base = `
@layer base {
  [data-theme=dark] { color-scheme: dark; }
  [data-theme=dark] body { background-color: #1D1B20; color: #E6E1E5; }
}
`
fs.writeFileSync(OUT, header + base + layer.toString() + '\n')
console.log(`theme-dark.css: ${count} colour utilities mapped`)
