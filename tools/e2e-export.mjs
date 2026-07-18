#!/usr/bin/env node
// ---------------------------------------------------------------------------
// Test de bout en bout de l'export : ouvre le studio, clique Export →
// Télécharger, vérifie que le PNG téléchargé a bien les dimensions de
// l'appareil × la définition (2x par défaut).
// ---------------------------------------------------------------------------
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://localhost:5173'

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox'],
})
const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 } })
const page = await ctx.newPage()
await page.goto(url, { waitUntil: 'networkidle' })
await page.locator('#capture-node').waitFor({ state: 'visible' })

// Onglet Export puis Télécharger.
await page.getByRole('button', { name: 'Exporter' }).click()
const dlPromise = page.waitForEvent('download', { timeout: 30000 })
await page.getByRole('button', { name: 'Télécharger' }).click()
const dl = await dlPromise
const path = await dl.path()

const { readFileSync } = await import('node:fs')
const buf = readFileSync(path)
// Dimensions PNG : octets 16-24 du header IHDR.
const w = buf.readUInt32BE(16)
const h = buf.readUInt32BE(20)
console.log(`PNG téléchargé : ${dl.suggestedFilename()} — ${w}×${h}`)

// Frame iOS ≈ 425 de large ; à 2x on attend ~850. Tolérance large.
if (w < 700 || h < 1500) {
  console.error('ÉCHEC : dimensions inattendues (export cassé ?)')
  process.exit(1)
}
console.log('Export OK ✓')
await browser.close()
