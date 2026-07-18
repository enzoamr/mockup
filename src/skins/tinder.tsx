import React from 'react'
import type { Message } from '../core/types'
import {
  Avatar,
  Hit,
  PlayIcon,
  ReactionBadge,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Tinder — header centré (avatar au-dessus du nom), bulles bleu #1786FF /
// gris clair, accusé « Envoyé · 21:04 » ou « Lu » sous la dernière bulle,
// saisie sans bordure avec bouton texte ENVOYER.
// ---------------------------------------------------------------------------

const BLUE = '#1786FF'
const GRAD_A = '#FD267A'
const GRAD_B = '#FF7854'

function palette(dark: boolean) {
  return {
    bg: dark ? '#111418' : '#FFFFFF',
    line: dark ? '#22262C' : '#E9EBEE',
    text: dark ? '#F4F5F7' : '#21262E',
    sub: dark ? '#8E959E' : '#939BA7',
    icon: dark ? '#A9B0B8' : '#505965',
    them: dark ? '#2C3036' : '#F0F2F4',
    themText: dark ? '#F4F5F7' : '#21262E',
    sendIdle: dark ? '#5C636C' : '#C6CBD2',
    pill: dark ? '#23262B' : '#FFFFFF',
    pillBorder: dark ? '#33383F' : '#ECEDEF',
  }
}

/** Flamme Tinder en dégradé rose→orangé. */
function Flame({ size, grad }: { size: number; grad?: boolean }) {
  const id = 'tndr-flame-grad'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {grad && (
        <defs>
          <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={GRAD_A} />
            <stop offset="1" stopColor={GRAD_B} />
          </linearGradient>
        </defs>
      )}
      <path
        d="M12 21.9c-3.8 0-6.9-2.8-6.9-6.5 0-2.7 1.5-4.6 3-6.2 1.5-1.6 2.9-3.1 2.8-6.1 0-.5.5-.8.9-.5 2.3 1.5 3.6 3.7 3.9 5.9.1.7.1 1.3 0 1.9.6-.5 1.1-1.1 1.4-1.9.2-.4.7-.5.9-.1 1.2 1.7 1.9 4 1.9 6.4 0 4.3-3.5 7.1-7.9 7.1z"
        fill={grad ? `url(#${id})` : '#fff'}
      />
    </svg>
  )
}

function Bubble({
  m,
  g,
  c,
}: {
  m: Message
  g: { first: boolean; last: boolean }
  c: ReturnType<typeof palette>
}) {
  const mine = m.author === 'me'
  const r = 18
  const tight = 6
  const style: React.CSSProperties = {
    position: 'relative',
    background: mine ? BLUE : c.them,
    color: mine ? '#fff' : c.themText,
    padding: m.kind === 'image' ? 3 : '9px 13px',
    fontSize: 15,
    lineHeight: '20px',
    wordBreak: 'break-word',
    borderTopLeftRadius: mine ? r : g.first ? r : tight,
    borderTopRightRadius: mine ? (g.first ? r : tight) : r,
    borderBottomLeftRadius: mine ? r : g.last ? 4 : tight,
    borderBottomRightRadius: mine ? (g.last ? 4 : tight) : r,
  }
  return (
    <div style={{ position: 'relative' }}>
      <div style={style}>
        {m.kind === 'image' && m.image ? (
          <img
            src={m.image}
            alt=""
            style={{ display: 'block', maxWidth: 220, borderRadius: r - 3 }}
          />
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '2px 0' }}>
            <PlayIcon color={mine ? '#fff' : c.themText} size={20} />
            <Waveform
              color={mine ? 'rgba(255,255,255,.8)' : c.sub}
              bars={24}
              height={16}
            />
            <span style={{ fontSize: 12, opacity: 0.75 }}>
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', opacity: 0.7 }}>Message supprimé</span>
        ) : (
          m.text
        )}
      </div>
      {m.reaction && (
        <ReactionBadge
          emoji={m.reaction}
          mine={mine}
          bg={c.pill}
          border={c.pillBorder}
        />
      )}
    </div>
  )
}

function View({ p }: SkinProps) {
  const c = palette(p.chat.darkMode)
  const msgs = p.messages
  // Dernière bulle "moi" → accusé « Envoyé · hh:mm » / « Lu » dessous.
  let lastMineId: string | null = null
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].author === 'me' && msgs[i].kind !== 'divider' && msgs[i].kind !== 'system') {
      lastMineId = msgs[i].id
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
      {/* Header centré : avatar au-dessus du nom */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.bg,
          borderBottom: `1px solid ${c.line}`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 14px 8px 8px',
            minHeight: 62,
          }}
        >
          {/* Retour + flamme discrète */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M14.5 5 8 12l6.5 7"
                stroke={c.icon}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <Flame size={18} grad />
          </div>
          {/* Contact centré */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              pointerEvents: 'none',
            }}
          >
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={40} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.sub,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  maxWidth: 150,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="13" height="13" viewBox="0 0 24 24">
                  <path
                    d="M12 1.8 14.7 4l3.4-.5 1.1 3.3 3 1.7-1.2 3.2 1.2 3.2-3 1.7-1.1 3.3-3.4-.5L12 22l-2.7-2.2-3.4.5-1.1-3.3-3-1.7L3 12 1.8 8.8l3-1.7 1.1-3.3 3.4.5z"
                    fill="#1786FF"
                  />
                  <path
                    d="m8 12 2.8 2.8L16.5 9"
                    stroke="#fff"
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </div>
          {/* Bouclier + vidéo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.8 19.5 5.4v5.2c0 4.8-3.1 8.9-7.5 10.6-4.4-1.7-7.5-5.8-7.5-10.6V5.4z"
                stroke={c.icon}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <rect x="2.5" y="6" width="13" height="12" rx="3" stroke={c.icon} strokeWidth="1.8" />
              <path
                d="m15.5 10.5 6-3.5v10l-6-3.5"
                stroke={c.icon}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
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
          padding: '10px 12px 8px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '14px 0 8px' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.6,
                    textTransform: 'uppercase',
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                  {m.time ? ` ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0', maxWidth: '82%' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 12,
                    lineHeight: '16px',
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          const mine = m.author === 'me'
          return (
            <React.Fragment key={m.id}>
              <Hit
                m={m}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start',
                  maxWidth: '76%',
                  marginTop: g.first ? 10 : 2,
                  marginBottom: m.reaction ? 14 : 0,
                }}
              >
                {mine ? (
                  <Bubble m={m} g={g} c={c} />
                ) : (
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    {g.last ? (
                      <Avatar
                        src={p.chat.contactAvatar}
                        name={p.chat.contactName}
                        size={24}
                      />
                    ) : (
                      <div style={{ width: 24, flexShrink: 0 }} />
                    )}
                    <Bubble m={m} g={g} c={c} />
                  </div>
                )}
              </Hit>
              {mine && m.id === lastMineId && m.status !== 'none' && (
                <div
                  style={{
                    alignSelf: 'flex-end',
                    color: c.sub,
                    fontSize: 11,
                    marginTop: 4,
                    marginRight: 2,
                  }}
                >
                  {m.status === 'read'
                    ? 'Lu'
                    : `Envoyé${m.time ? ` · ${m.time}` : ''}`}
                </div>
              )}
            </React.Fragment>
          )
        })}
        {p.chat.showTyping && (
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 8,
              marginTop: 10,
            }}
          >
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={24} />
            <div
              style={{
                background: c.them,
                borderRadius: 18,
                borderBottomLeftRadius: 4,
                padding: '12px 14px',
              }}
            >
              <TypingDots color={c.sub} />
            </div>
          </div>
        )}
      </div>

      {/* Saisie : champ nu + ENVOYER */}
      <div
        style={{
          borderTop: `1px solid ${c.line}`,
          background: c.bg,
          padding: '0 16px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '15px 0 13px' }}>
          <span style={{ flex: 1, color: c.sub, fontSize: 15.5 }}>
            Saisissez un message
          </span>
          <span
            style={{
              color: c.sendIdle,
              fontSize: 13.5,
              fontWeight: 800,
              letterSpacing: 0.7,
              userSelect: 'none',
            }}
          >
            ENVOYER
          </span>
        </div>
      </div>
    </div>
  )
}

const tinder: SkinDefinition = {
  id: 'tinder',
  name: 'Tinder',
  category: 'chat',
  brandColor: '#FE3C72',
  icon: <Flame size={16} />,
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#111418' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#111418' : '#FFFFFF',
  }),
}

export default tinder
