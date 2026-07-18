// ---------------------------------------------------------------------------
// Modèle de données central du moteur de conversations fictives.
// Tout le studio (éditeur, skins, export) travaille sur ces types.
// ---------------------------------------------------------------------------

export type OS = 'ios' | 'android'

export type MsgAuthor = 'me' | 'them'

export type MsgKind = 'text' | 'image' | 'audio' | 'divider' | 'system'

/** Statut d'acheminement, interprété librement par chaque skin (coches, "Lu", "Vu"…). */
export type MsgStatus = 'none' | 'sent' | 'delivered' | 'read'

export interface Message {
  id: string
  author: MsgAuthor
  kind: MsgKind
  /** Texte du message — ou libellé pour divider/system ("Aujourd'hui", "Chiffré de bout en bout"…). */
  text: string
  /** Data-URL de l'image pour kind === 'image'. */
  image?: string
  /** Durée en secondes pour kind === 'audio'. */
  audioSeconds?: number
  /** Heure affichée ("21:04"). Vide = non affichée. */
  time?: string
  status: MsgStatus
  /** Réaction emoji posée sur la bulle ("❤️", "😂"…). Vide = aucune. */
  reaction?: string
  edited?: boolean
  deleted?: boolean
}

export interface DeviceState {
  os: OS
  /** Afficher la coque du téléphone autour de l'écran. */
  showFrame: boolean
  time: string
  batteryLevel: number // 0..100
  showBatteryPercent: boolean
  charging: boolean
  wifi: boolean
  signalBars: number // 0..4
  carrier: string
}

export interface ChatState {
  contactName: string
  contactAvatar: string | null
  /** Sous-titre du header : "en ligne", "Actif il y a 2 h"… */
  contactSubtitle: string
  verified: boolean
  darkMode: boolean
  /** Bulle "en train d'écrire" en bas de la conversation. */
  showTyping: boolean
  myName: string
  myAvatar: string | null
  /** Badge de non-lus affiché par certains headers (flèche retour iMessage…). */
  unreadBadge: number
}

export interface ProjectState {
  version: 1
  skinId: string
  device: DeviceState
  chat: ChatState
  messages: Message[]
}

// ---------------------------------------------------------------------------

export const uid = () =>
  (crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).slice(0, 10)

export function defaultDevice(): DeviceState {
  return {
    os: 'ios',
    showFrame: true,
    time: '21:07',
    batteryLevel: 82,
    showBatteryPercent: false,
    charging: false,
    wifi: true,
    signalBars: 4,
    carrier: 'Orange F',
  }
}

export function defaultChat(): ChatState {
  return {
    contactName: 'Emma',
    contactAvatar: null,
    contactSubtitle: 'en ligne',
    verified: false,
    darkMode: false,
    showTyping: false,
    myName: 'Moi',
    myAvatar: null,
    unreadBadge: 2,
  }
}

export function demoMessages(): Message[] {
  const m = (p: Partial<Message>): Message => ({
    id: uid(),
    author: 'them',
    kind: 'text',
    text: '',
    status: 'read',
    ...p,
  })
  return [
    m({ kind: 'divider', text: "Aujourd'hui" }),
    m({ text: 'Alors, ce fameux projet secret… tu me montres ? 👀', time: '21:02' }),
    m({ author: 'me', text: 'Patience 😌', time: '21:03' }),
    m({ author: 'me', text: "C'est un studio pour créer des conversations fictives. Tu choisis l'app, le téléphone, et tu écris les deux côtés." }),
    m({ text: 'Attends… donc cette conversation est fausse ?', time: '21:04' }),
    m({ author: 'me', text: 'Exactement. Tu viens de comprendre le concept 😄', time: '21:05', reaction: '😂' }),
    m({ text: 'OK je suis bluffée. On dirait une vraie capture.' }),
    m({ author: 'me', text: 'Exporte-la en PNG et fais tourner 📸', time: '21:06', status: 'read' }),
  ]
}

export function defaultProject(): ProjectState {
  return {
    version: 1,
    skinId: 'imessage',
    device: defaultDevice(),
    chat: defaultChat(),
    messages: demoMessages(),
  }
}
