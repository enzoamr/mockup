import React from 'react'
import type { Message } from '../core/types'
import {
  Avatar,
  Hit,
  TypingDots,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Snapchat — pas de bulles : messages pleine largeur, étiquette d'auteur
// uppercase (MOI rouge / contact bleu), barre verticale de couleur à gauche,
// "Distribué / Vu" sous le dernier message envoyé.
// ---------------------------------------------------------------------------

const ME_RED = '#F23B57'
const THEM_BLUE = '#0EADFF'

function palette(dark: boolean) {
  return {
    bg: dark ? '#121212' : '#FFFFFF',
    header: dark ? '#1A1A1C' : '#F8F8F8',
    headerLine: dark ? '#2A2A2D' : '#E8E8EA',
    text: dark ? '#F4F4F5' : '#16191C',
    sub: dark ? '#8E969C' : '#84898F',
    icon: dark ? '#AAB0B5' : '#6E757C',
    pill: dark ? '#232326' : '#F1F1F2',
    audioBg: dark ? '#1E1E21' : '#F4F4F5',
    track: dark ? '#3A3A3E' : '#DFE1E4',
  }
}
type Pal = ReturnType<typeof palette>

/** Étiquette d'auteur au-dessus d'un groupe : MOI / NOM. */
function AuthorLabel({
  mine,
  name,
}: {
  mine: boolean
  name: string
}) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: mine ? ME_RED : THEM_BLUE,
        marginBottom: 3,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {name}
    </div>
  )
}

/** Bloc de contenu avec la barre verticale colorée de l'auteur. */
function Barred({
  color,
  children,
}: {
  color: string
  children: React.ReactNode
}) {
  return (
    <div style={{ borderLeft: `2px solid ${color}`, paddingLeft: 10 }}>
      {children}
    </div>
  )
}

function Body({ m, c }: { m: Message; c: Pal }) {
  const mine = m.author === 'me'
  const accent = mine ? ME_RED : THEM_BLUE
  if (m.kind === 'image' && m.image)
    return (
      <img
        src={m.image}
        alt=""
        style={{
          display: 'block',
          maxWidth: 200,
          maxHeight: 240,
          borderRadius: 12,
          margin: '3px 0',
        }}
      />
    )
  if (m.kind === 'audio')
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          background: c.audioBg,
          borderRadius: 14,
          padding: '8px 12px',
          width: 208,
          margin: '2px 0',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <path d="M7 4.5v15l13-7.5z" fill={accent} />
        </svg>
        <div
          style={{
            flex: 1,
            height: 3,
            borderRadius: 2,
            background: c.track,
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '38%',
              borderRadius: 2,
              background: accent,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '38%',
              top: -3.5,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: accent,
              transform: 'translateX(-5px)',
            }}
          />
        </div>
        <span style={{ fontSize: 11, color: c.sub, flexShrink: 0 }}>
          {fmtDuration(m.audioSeconds ?? 12)}
        </span>
      </div>
    )
  if (m.deleted)
    return (
      <div style={{ fontSize: 15, lineHeight: '21px', fontStyle: 'italic', color: c.sub, padding: '1px 0' }}>
        Message supprimé
      </div>
    )
  return (
    <div
      style={{
        fontSize: 15,
        lineHeight: '21px',
        fontWeight: 500,
        color: c.text,
        wordBreak: 'break-word',
        padding: '1px 0',
      }}
    >
      {m.text}
      {m.edited && (
        <span style={{ fontSize: 11, color: c.sub }}> (modifié)</span>
      )}
    </div>
  )
}

function View({ p, os }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const msgs = p.messages

  // Dernier message "moi" → étiquette Distribué / Vu à la Snapchat.
  let lastMineId: string | null = null
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i]
    if (m.author === 'me' && m.kind !== 'divider' && m.kind !== 'system') {
      lastMineId = m.id
      break
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: c.bg,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.header,
          borderBottom: `1px solid ${c.headerLine}`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            padding: '6px 12px 8px 8px',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d={os === 'ios' ? 'M15 5l-7 7 7 7' : 'M19 12H6m6-6-6 6 6 6'}
              stroke={c.icon}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.text,
                fontSize: 16.5,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="14" height="14" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <path
                    d="m12 1.7 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 16l-5.6 3 1.1-6.3L2.9 8.3l6.3-.9z"
                    fill="#FFC300"
                  />
                </svg>
              )}
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  color: c.sub,
                  fontSize: 11.5,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingRight: 2 }}>
            {/* Téléphone */}
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path
                d="M6.6 3.2 9 5.6c.5.5.5 1.3.1 1.9L7.8 9.2a14.5 14.5 0 0 0 7 7l1.7-1.3c.6-.4 1.4-.4 1.9.1l2.4 2.4c.6.6.6 1.5 0 2.1l-1.5 1.4c-.9.8-2.2 1.1-3.3.6C10 19 5 14 2.5 8c-.5-1.1-.2-2.4.6-3.3l1.4-1.5c.6-.6 1.5-.6 2.1 0z"
                fill={c.icon}
              />
            </svg>
            {/* Vidéo */}
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="6" width="13.5" height="12" rx="3" fill={c.icon} />
              <path d="m15.5 10.2 5.5-3.2v10l-5.5-3.2v-3.6z" fill={c.icon} />
            </svg>
          </div>
        </div>
      </div>

      {/* Fil */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '10px 14px 6px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '12px 0 8px' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 10.5,
                    fontWeight: 600,
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                  {m.time ? ` · ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0', maxWidth: '84%' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 12,
                    fontStyle: 'italic',
                    textAlign: 'center',
                    lineHeight: '16px',
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          const mine = m.author === 'me'
          const accent = mine ? ME_RED : THEM_BLUE
          const showStatus =
            mine &&
            m.id === lastMineId &&
            (m.status === 'sent' || m.status === 'delivered' || m.status === 'read')
          return (
            <React.Fragment key={m.id}>
              <Hit
                m={m}
                style={{
                  alignSelf: 'stretch',
                  marginTop: g.first ? 10 : 0,
                }}
              >
                {g.first && (
                  <AuthorLabel mine={mine} name={mine ? p.chat.myName || 'Moi' : p.chat.contactName} />
                )}
                <Barred color={accent}>
                  <Body m={m} c={c} />
                  {m.reaction && (
                    <div
                      style={{
                        fontSize: 17,
                        lineHeight: '20px',
                        marginTop: 2,
                        marginLeft: 4,
                      }}
                    >
                      {m.reaction}
                    </div>
                  )}
                </Barred>
              </Hit>
              {showStatus && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    marginTop: 4,
                    marginLeft: 12,
                    color: c.sub,
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                    <path
                      d="M3 12 21 3l-4 18-5.5-6.5z"
                      fill={m.status === 'read' ? 'none' : c.sub}
                      stroke={c.sub}
                      strokeWidth={m.status === 'read' ? 2.4 : 0}
                      strokeLinejoin="round"
                    />
                  </svg>
                  {m.status === 'read' ? 'Vu' : 'Distribué'}
                </div>
              )}
            </React.Fragment>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'stretch', marginTop: 10 }}>
            <AuthorLabel mine={false} name={p.chat.contactName} />
            <Barred color={THEM_BLUE}>
              <div style={{ padding: '5px 0 4px' }}>
                <TypingDots color={c.sub} size={6} />
              </div>
            </Barred>
          </div>
        )}
      </div>

      {/* Saisie */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 10px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
        }}
      >
        {/* Caméra dans un cercle gris */}
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: c.pill,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7.8A2.8 2.8 0 0 1 6.8 5h1.1l.9-1.5c.3-.5.8-.8 1.4-.8h3.6c.6 0 1.1.3 1.4.8l.9 1.5h1.1A2.8 2.8 0 0 1 20 7.8v8.4a2.8 2.8 0 0 1-2.8 2.8H6.8A2.8 2.8 0 0 1 4 16.2V7.8z"
              stroke={c.icon}
              strokeWidth="1.9"
            />
            <circle cx="12" cy="12" r="3.4" stroke={c.icon} strokeWidth="1.9" />
          </svg>
        </div>
        {/* Champ pill */}
        <div
          style={{
            flex: 1,
            background: c.pill,
            borderRadius: 20,
            padding: '9.5px 14px',
            color: c.sub,
            fontSize: 15,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          Envoyer un chat
        </div>
        {/* Micro */}
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <rect x="9" y="2.5" width="6" height="12" rx="3" stroke={c.icon} strokeWidth="1.9" />
          <path
            d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"
            stroke={c.icon}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
        {/* Stickers */}
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <circle cx="12" cy="12" r="9" stroke={c.icon} strokeWidth="1.9" />
          <circle cx="8.8" cy="10" r="1.25" fill={c.icon} />
          <circle cx="15.2" cy="10" r="1.25" fill={c.icon} />
          <path
            d="M8 13.6a4.6 4.6 0 0 0 8 0"
            stroke={c.icon}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}

const snapchat: SkinDefinition = {
  id: 'snapchat',
  name: 'Snapchat',
  category: 'chat',
  brandColor: '#FFFC00',
  icon: (
    // Fantôme Snapchat simplifié
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M12 2.2c-3.7 0-6.1 2.8-6.1 6.2v2.5c0 .5-.4 1-.9 1.2l-1.9.8c-.5.2-.5 1 .1 1.2l2.4.8c.3.1.5.4.4.8l-.3 1c-.1.4.2.8.6.8.9.1 2.2.3 2.8 1 .7.8 1.6 1.6 2.9 1.6s2.2-.8 2.9-1.6c.6-.7 1.9-.9 2.8-1 .4 0 .7-.4.6-.8l-.3-1c-.1-.4.1-.7.4-.8l2.4-.8c.6-.2.6-1 .1-1.2l-1.9-.8c-.5-.2-.9-.7-.9-1.2V8.4c0-3.4-2.4-6.2-6.1-6.2z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#1A1A1C' : '#F8F8F8',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#121212' : '#FFFFFF',
  }),
}

export default snapchat
