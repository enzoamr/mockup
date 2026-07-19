# Mockup Studio — moteur de conversations fictives

Studio web pour créer des conversations fictives ultra-réalistes (façon
[Mockly](https://www.getmockly.com/)) : on écrit les deux côtés de la
discussion, on choisit l'app imitée (iMessage, WhatsApp, Instagram…), le
téléphone (iPhone / Android), l'heure, la batterie, le mode sombre… puis on
exporte en PNG/JPEG.

**Stack UI** : React + TypeScript + Tailwind v4, typo Inter Variable,
primitives [Radix](https://www.radix-ui.com/) (switch, slider, dialog,
tooltip), animations [Motion](https://motion.dev/) (segments, transitions
d'onglets, bottom sheet), palette de commande **⌘K** ([cmdk](https://cmdk.paco.me/))
pour changer d'app, tri des messages au glisser-déposer animé
([dnd-kit](https://dndkit.com/)), toasts [sonner](https://sonner.emilkowal.ski/),
icônes [lucide](https://lucide.dev/). Les skins du téléphone restent en
styles inline + SVG main levée : fidélité au pixel et export autonome.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de production
```

## Le concept clé : les skins

**Une app imitée = un skin = un fichier.** Tout le moteur (frame du
téléphone, status bar, éditeur, export) est agnostique : il ne connaît que le
contrat `SkinDefinition` (`src/skins/types.ts`) :

```ts
interface SkinDefinition {
  id: string
  name: string
  category: 'chat' | 'ai'
  brandColor: string          // couleur du sélecteur d'apps
  icon?: ReactNode            // logo SVG 16px
  View: FC<SkinProps>         // l'écran complet : header + fil + saisie
  chrome: (p) => SkinChrome   // couleurs système (status bar, bas d'écran)
}
```

Le `View` reçoit tout l'état du projet (`p.messages`, `p.chat`, `p.device`)
et rend l'app en styles inline. Il réserve la place système avec
`var(--safe-top)` (status bar) et `var(--safe-bottom)` (barre home).

### Ajouter une app (3 étapes)

1. Créer `src/skins/monapp.tsx` qui exporte une `SkinDefinition`
   (s'inspirer de `whatsapp.tsx` / `imessage.tsx`, réutiliser les helpers de
   `shared.tsx` : `groupPos`, `Hit`, `Avatar`, `TypingDots`, `Waveform`…).
   Pour un skin rapide, la factory `makeGenericSkin()` donne une messagerie
   générique aux couleurs de la marque.
2. L'importer dans `src/core/registry.ts` et l'ajouter au tableau `ALL`.
3. L'ajouter à `src/skins/config.ts`.

### Le côté admin : `src/skins/config.ts`

C'est **la** surface de pilotage du catalogue : ordre d'affichage,
activation (`disabled`), verrouillage premium (`locked` → badge cadenas,
l'équivalent du « Sign up to unlock »). À terme cette liste sera servie par
l'API du back-office ; le front est déjà prêt.

## Architecture

```
src/
  core/
    types.ts        # modèle : Message, ChatState, DeviceState, ProjectState
    store.ts        # zustand : projet (persisté en localStorage) + état UI
    registry.ts     # catalogue des skins (ordre/verrouillage via config)
    script.ts       # mode script : coller un dialogue entier
    export.ts       # PNG/JPEG 1x-3x, presse-papier, projet .json
  device/
    DeviceFrame.tsx # coques iPhone (Dynamic Island) / Android (poinçon),
                    # status bars éditables, barre home — agnostique du skin
  skins/
    types.ts        # le contrat SkinDefinition
    shared.tsx      # helpers communs + makeGenericSkin (skin "Custom chat")
    config.ts       # ⚙️ config admin du catalogue
    imessage.tsx, whatsapp.tsx, instagram.tsx, …
  editor/
    Preview.tsx     # aperçu auto-ajusté, clic sur une bulle = sélection
    MessagesTab.tsx # composer type chat, liste éditable, mode script
    DesignTab.tsx   # contact, discussion, téléphone & status bar
    ExportTab.tsx   # image + projet
    SkinPicker.tsx  # grille d'apps par catégorie avec recherche
  App.tsx           # layout responsive (panneau latéral / bottom sheet)
```

## Fonctionnalités du moteur

- **Messages riches** : texte, image, vocal (forme d'onde), séparateur de
  date, message système ; heure, statut (envoyé ✓ / distribué ✓✓ / lu),
  « en train d'écrire » ; réordonnancement au glisser-déposer.
- **Mode script** : coller un dialogue entier (`>` moi, `<` l'autre,
  `Nom:`, `---` date, `//` système, lignes nues = alternance automatique).
- **Heures auto** : répartition d'heures plausibles sur tous les messages.
- **Pivot instantané** : le même projet se re-rend dans n'importe quel skin
  et n'importe quel OS, sans rien re-saisir.
- **Device** : iPhone/Android, coque affichable ou non, heure, batterie
  (+ %, charge), Wi-Fi, barres de signal, mode sombre par app.
- **Export** : PNG (fond transparent en option) / JPEG, 1×/2×/3×, copie
  presse-papier, sauvegarde/chargement du projet en JSON, autosauvegarde
  navigateur.

## QA visuelle

`tools/shoot.mjs` capture chaque skin en iOS/Android × clair/sombre via
Playwright (Chromium) :

```bash
npx vite --port 5173 &
node tools/shoot.mjs --skins imessage,whatsapp --out shots
```
