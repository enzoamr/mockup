#!/usr/bin/env node
// ---------------------------------------------------------------------------
// Capture d'écran des skins pour la QA visuelle.
//   node tools/shoot.mjs --url http://localhost:5173 --out shots \
//        --skins imessage,whatsapp [--os ios,android] [--dark 0,1]
// Produit shots/<skin>-<os>-<light|dark>.png (élément téléphone uniquement).
// ---------------------------------------------------------------------------
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : dflt
}

const url = arg('url', 'http://localhost:5173')
const out = arg('out', 'shots')
const skins = arg('skins', 'imessage').split(',')
const oses = arg('os', 'ios,android').split(',')
const darks = arg('dark', '0,1').split(',')

mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--force-device-scale-factor=2'],
})
const page = await browser.newPage({ viewport: { width: 1500, height: 1100 } })

for (const skin of skins) {
  for (const os of oses) {
    for (const dark of darks) {
      const state = {
        state: {
          version: 1,
          skinId: skin,
          device: {
            os,
            showFrame: true,
            time: '21:07',
            batteryLevel: 82,
            showBatteryPercent: false,
            charging: false,
            wifi: true,
            signalBars: 4,
            carrier: 'Orange F',
          },
          chat: {
            contactName: 'Emma',
            contactAvatar: null,
            contactSubtitle: 'en ligne',
            verified: false,
            darkMode: dark === '1',
            showTyping: true,
            myName: 'Moi',
            myAvatar: null,
            unreadBadge: 2,
          },
          messages: [
            { id: 'a1', author: 'them', kind: 'divider', text: "Aujourd'hui", status: 'none' },
            { id: 'a2', author: 'them', kind: 'text', text: 'Alors, ce fameux projet secret… tu me montres ? 👀', time: '21:02', status: 'none' },
            { id: 'a3', author: 'me', kind: 'text', text: 'Patience 😌', time: '21:03', status: 'read' },
            { id: 'a4', author: 'me', kind: 'text', text: "C'est un studio pour créer des conversations fictives, avec les deux côtés.", time: '21:03', status: 'read' },
            { id: 'a5', author: 'them', kind: 'text', text: 'Attends… donc cette conversation est fausse ?', time: '21:04', status: 'none', reaction: '😂' },
            { id: 'a6', author: 'me', kind: 'audio', text: '', audioSeconds: 23, time: '21:05', status: 'read' },
            { id: 'a7', author: 'them', kind: 'text', text: 'OK je suis bluffée. On dirait une vraie capture.', time: '21:06', status: 'none' },
            { id: 'a8', author: 'me', kind: 'text', text: 'Exporte-la en PNG et fais tourner 📸', time: '21:06', status: 'read' },
            { id: 'a9', author: 'them', kind: 'system', text: 'Les messages sont chiffrés de bout en bout', status: 'none' },
          ],
        },
        version: 0,
      }
      await page.addInitScript(
        (s) => localStorage.setItem('mockup-studio-project', JSON.stringify(s)),
        state,
      )
      await page.goto(url, { waitUntil: 'networkidle' })
      const node = page.locator('#capture-node')
      await node.waitFor({ state: 'visible', timeout: 15000 })
      await page.waitForTimeout(350)
      const file = `${out}/${skin}-${os}-${dark === '1' ? 'dark' : 'light'}.png`
      await node.screenshot({ path: file })
      console.log('✓', file)
    }
  }
}

await browser.close()
