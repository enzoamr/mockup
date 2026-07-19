import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  ChatState,
  DeviceState,
  Message,
  ProjectState,
  defaultProject,
  demoMessages,
  uid,
} from './types'

// ---------------------------------------------------------------------------
// Store principal : l'état du projet (persisté) + actions d'édition.
// ---------------------------------------------------------------------------

interface ProjectActions {
  setSkin: (id: string) => void
  patchDevice: (p: Partial<DeviceState>) => void
  patchChat: (p: Partial<ChatState>) => void

  addMessage: (p: Partial<Message>) => string
  updateMessage: (id: string, p: Partial<Message>) => void
  removeMessage: (id: string) => void
  /** Déplace le message `id` avant (ou après) le message `targetId`. */
  reorderMessage: (id: string, targetId: string, before: boolean) => void
  setMessages: (messages: Message[]) => void
  clearMessages: () => void
  loadDemo: () => void
  autoTimes: () => void

  loadProject: (p: ProjectState) => void
  resetProject: () => void
}

export type StudioStore = ProjectState & ProjectActions

export const useProject = create<StudioStore>()(
  persist(
    (set, get) => ({
      ...defaultProject(),

      setSkin: (skinId) => set({ skinId }),
      patchDevice: (p) => set((s) => ({ device: { ...s.device, ...p } })),
      patchChat: (p) => set((s) => ({ chat: { ...s.chat, ...p } })),

      addMessage: (p) => {
        const id = uid()
        const msg: Message = {
          id,
          author: 'me',
          kind: 'text',
          text: '',
          status: 'read',
          ...p,
        }
        set((s) => ({ messages: [...s.messages, msg] }))
        return id
      },

      updateMessage: (id, p) =>
        set((s) => ({
          messages: s.messages.map((m) => (m.id === id ? { ...m, ...p } : m)),
        })),

      removeMessage: (id) =>
        set((s) => ({ messages: s.messages.filter((m) => m.id !== id) })),

      reorderMessage: (id, targetId, before) =>
        set((s) => {
          if (id === targetId) return {}
          const from = s.messages.findIndex((m) => m.id === id)
          if (from < 0) return {}
          const messages = [...s.messages]
          const [moved] = messages.splice(from, 1)
          const to = messages.findIndex((m) => m.id === targetId)
          if (to < 0) return {}
          messages.splice(before ? to : to + 1, 0, moved)
          return { messages }
        }),

      setMessages: (messages) => set({ messages }),
      clearMessages: () => set({ messages: [] }),
      loadDemo: () => set({ messages: demoMessages() }),

      /**
       * Répartit automatiquement des heures plausibles : le dernier message
       * prend l'heure du téléphone, les précédents remontent de 1 à 3 min.
       */
      autoTimes: () => {
        const s = get()
        const [h, mn] = s.device.time.split(':').map((n) => parseInt(n, 10))
        let t = (isNaN(h) ? 21 : h) * 60 + (isNaN(mn) ? 0 : mn)
        const out: Record<string, string> = {}
        const bubbles = s.messages.filter((m) => m.kind !== 'divider')
        for (let i = bubbles.length - 1; i >= 0; i--) {
          out[bubbles[i].id] = `${String(Math.floor(((t % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((t % 1440) + 1440) % 1440 % 60).padStart(2, '0')}`
          t -= 1 + ((i * 7) % 3) // pseudo-aléatoire stable : 1 à 3 min
        }
        set({
          messages: s.messages.map((m) =>
            out[m.id] ? { ...m, time: out[m.id] } : m,
          ),
        })
      },

      loadProject: (p) =>
        set({
          version: 1,
          skinId: p.skinId,
          device: p.device,
          chat: p.chat,
          messages: p.messages,
        }),

      resetProject: () => set({ ...defaultProject() }),
    }),
    { name: 'mockup-studio-project' },
  ),
)

/** Snapshot sérialisable du projet (sans les actions). */
export function projectSnapshot(s: StudioStore): ProjectState {
  return {
    version: 1,
    skinId: s.skinId,
    device: s.device,
    chat: s.chat,
    messages: s.messages,
  }
}

// ---------------------------------------------------------------------------
// Store UI (non persisté) : sélection, onglet actif, zoom, état d'export.
// ---------------------------------------------------------------------------

export type EditorTab = 'messages' | 'design' | 'export'

interface UiState {
  selectedId: string | null
  tab: EditorTab
  /** Multiplicateur du zoom auto-ajusté (1 = taille "fit"). */
  zoom: number
  exporting: boolean
  skinPickerOpen: boolean
  select: (id: string | null) => void
  setTab: (tab: EditorTab) => void
  setZoom: (z: number) => void
  setExporting: (v: boolean) => void
  setSkinPickerOpen: (v: boolean) => void
}

export const useUi = create<UiState>((set) => ({
  selectedId: null,
  tab: 'messages',
  zoom: 1,
  exporting: false,
  skinPickerOpen: false,
  select: (selectedId) => set({ selectedId }),
  setTab: (tab) => set({ tab }),
  setZoom: (zoom) => set({ zoom: Math.min(2.2, Math.max(0.35, zoom)) }),
  setExporting: (exporting) => set({ exporting }),
  setSkinPickerOpen: (skinPickerOpen) => set({ skinPickerOpen }),
}))
