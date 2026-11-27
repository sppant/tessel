// Asserts AC-BUILD-01 and AC-BUILD-02 against the built library.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const errors = []

for (const file of ['index.js', 'index.d.ts', 'style.css']) {
  if (!existsSync(resolve(dist, file))) errors.push(`AC-BUILD-01: dist/${file} is missing`)
}

const entry = resolve(dist, 'index.js')
if (existsSync(entry)) {
  const code = readFileSync(entry, 'utf8')
  const specifiers = new Set()
  const patterns = [
    /\b(?:import|export)\s+(?:[^'"();]*?\sfrom\s*)?["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
    /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g,
  ]
  for (const re of patterns) for (const m of code.matchAll(re)) specifiers.add(m[1])
  for (const spec of specifiers) {
    const bare = !spec.startsWith('.') && !spec.startsWith('/')
    if (bare && spec !== 'vue') errors.push(`AC-BUILD-02: dist/index.js imports "${spec}"`)
  }
  if (!specifiers.has('vue')) errors.push('AC-BUILD-02: expected dist/index.js to import "vue"')
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('check-dist: OK (index.js, index.d.ts, style.css present; only "vue" is imported)')
