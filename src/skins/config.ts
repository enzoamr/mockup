// ---------------------------------------------------------------------------
// CONFIGURATION ADMIN DES SKINS.
// C'est ici (et seulement ici) qu'on pilote le catalogue côté admin :
// ordre d'affichage, activation, verrouillage "premium" (badge cadenas).
// À terme, cette liste sera servie par l'API du back-office.
// ---------------------------------------------------------------------------

export interface SkinConfigEntry {
  id: string
  /** Masque totalement le skin du studio. */
  disabled?: boolean
  /** Affiche le badge "premium" (l'équivalent de "Sign up to unlock"). */
  locked?: boolean
}

export const SKIN_CONFIG: SkinConfigEntry[] = [
  // --- Chat ---
  { id: 'imessage' },
  { id: 'whatsapp' },
  { id: 'instagram', locked: true },
  { id: 'messenger', locked: true },
  { id: 'snapchat', locked: true },
  { id: 'telegram', locked: true },
  { id: 'signal' },
  { id: 'discord', locked: true },
  { id: 'x', locked: true },
  { id: 'tinder' },
  { id: 'linkedin', locked: true },
  { id: 'slack' },
  { id: 'custom' },
  // --- IA ---
  { id: 'chatgpt', locked: true },
  { id: 'claude' },
  { id: 'gemini' },
]
