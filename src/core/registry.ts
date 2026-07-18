import type { SkinDefinition } from '../skins/types'
import { SKIN_CONFIG } from '../skins/config'

import imessage from '../skins/imessage'
import whatsapp from '../skins/whatsapp'
import instagram from '../skins/instagram'
import messenger from '../skins/messenger'
import snapchat from '../skins/snapchat'
import telegram from '../skins/telegram'
import signal from '../skins/signal'
import discord from '../skins/discord'
import x from '../skins/x'
import tinder from '../skins/tinder'
import linkedin from '../skins/linkedin'
import slack from '../skins/slack'
import custom from '../skins/custom'
import chatgpt from '../skins/chatgpt'
import claude from '../skins/claude'
import gemini from '../skins/gemini'

// ---------------------------------------------------------------------------
// Registre des skins : associe les implémentations au catalogue configuré
// dans skins/config.ts. Ajouter une app = 1 fichier skin + 1 import ici
// + 1 ligne de config.
// ---------------------------------------------------------------------------

const ALL: SkinDefinition[] = [
  imessage, whatsapp, instagram, messenger, snapchat, telegram, signal,
  discord, x, tinder, linkedin, slack, custom, chatgpt, claude, gemini,
]

const byId = new Map(ALL.map((s) => [s.id, s]))

export interface CatalogEntry {
  skin: SkinDefinition
  locked: boolean
}

/** Catalogue ordonné et filtré selon la config admin. */
export const CATALOG: CatalogEntry[] = SKIN_CONFIG.filter(
  (c) => !c.disabled && byId.has(c.id),
).map((c) => ({ skin: byId.get(c.id)!, locked: !!c.locked }))

export function getSkin(id: string): SkinDefinition {
  return byId.get(id) ?? imessage
}
