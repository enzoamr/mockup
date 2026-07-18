import { ChatState, Message, uid } from './types'

// ---------------------------------------------------------------------------
// Mode script : coller un dialogue entier et générer la conversation.
//
// Règles, une ligne = un message :
//   > texte          → moi
//   < texte          → l'autre
//   Nom: texte       → attribué selon le nom (contact / moi)
//   --- libellé      → séparateur de date ("Aujourd'hui" si vide)
//   // texte         → message système
//   texte nu         → alternance automatique (commence par l'autre)
// ---------------------------------------------------------------------------

export function parseScript(
  text: string,
  chat: Pick<ChatState, 'contactName' | 'myName'>,
): Message[] {
  const out: Message[] = []
  const me = chat.myName.trim().toLowerCase()
  const them = chat.contactName.trim().toLowerCase()
  let lastAuthor: 'me' | 'them' = 'me' // la 1re ligne nue alterne vers "them"

  const push = (p: Partial<Message>) =>
    out.push({
      id: uid(),
      author: 'them',
      kind: 'text',
      text: '',
      status: 'read',
      ...p,
    })

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue

    if (line.startsWith('---')) {
      push({ kind: 'divider', text: line.slice(3).trim() || "Aujourd'hui" })
      continue
    }
    if (line.startsWith('//')) {
      push({ kind: 'system', text: line.slice(2).trim() })
      continue
    }
    if (line.startsWith('>')) {
      push({ author: 'me', text: line.slice(1).trim() })
      lastAuthor = 'me'
      continue
    }
    if (line.startsWith('<')) {
      push({ author: 'them', text: line.slice(1).trim() })
      lastAuthor = 'them'
      continue
    }

    const named = line.match(/^([^:]{1,24}):\s*(.+)$/)
    if (named) {
      const name = named[1].trim().toLowerCase()
      if (name === me || name === 'moi' || name === 'me') {
        push({ author: 'me', text: named[2].trim() })
        lastAuthor = 'me'
        continue
      }
      if (name === them) {
        push({ author: 'them', text: named[2].trim() })
        lastAuthor = 'them'
        continue
      }
    }

    // Ligne nue : alternance automatique.
    const author: 'me' | 'them' = lastAuthor === 'me' ? 'them' : 'me'
    push({ author, text: line })
    lastAuthor = author
  }
  return out
}

export const SCRIPT_HELP = `> Salut, tu fais quoi ce soir ?
< Rien de prévu, pourquoi ?
> On se fait un ciné ? 🎬
--- Hier
// Vous avez manqué un appel
Une ligne sans préfixe alterne toute seule.`
