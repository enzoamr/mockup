import type { FC, ReactNode } from 'react'
import type { OS, ProjectState } from '../core/types'

// ---------------------------------------------------------------------------
// LE CONTRAT DE SKIN — c'est lui qui rend le moteur modulaire.
// Une app imitée (WhatsApp, iMessage, Instagram…) = un fichier qui exporte
// une SkinDefinition. Le reste du studio (frame, status bar, éditeur,
// export) est totalement agnostique.
// ---------------------------------------------------------------------------

export interface SkinProps {
  /** Snapshot complet du projet : messages, contact, réglages device. */
  p: ProjectState
  /** OS du téléphone affiché — permet d'adapter header/typo si besoin. */
  os: OS
}

/** Couleurs système que le frame doit connaître pour dessiner la status bar. */
export interface SkinChrome {
  /** Couleur derrière la status bar (souvent celle du header de l'app). */
  statusBarBg: string
  /** Teinte du contenu de la status bar : 'dark' = icônes noires. */
  statusBarTheme: 'light' | 'dark'
  /** Couleur de fond derrière la barre home / gestes (bas d'écran). */
  bottomBg: string
  /** Teinte de la barre home. Par défaut : déduite de bottomBg. */
  bottomTheme?: 'light' | 'dark'
}

export type SkinCategory = 'chat' | 'ai'

export interface SkinDefinition {
  id: string
  name: string
  category: SkinCategory
  /** Couleur de marque, utilisée dans le sélecteur d'apps du studio. */
  brandColor: string
  /** Petit pictogramme de marque (SVG/emoji) pour le sélecteur. */
  icon?: ReactNode
  /**
   * Le rendu plein écran de l'app : header, fil de messages, barre de
   * saisie. Il doit réserver la place système avec les variables CSS
   * `--safe-top` (status bar) et `--safe-bottom` (barre home/gestes).
   */
  View: FC<SkinProps>
  /** Couleurs système en fonction de l'état courant (dark mode, etc.). */
  chrome: (p: ProjectState) => SkinChrome
}
