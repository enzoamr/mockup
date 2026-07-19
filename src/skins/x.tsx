import React from 'react'
import {
  Avatar,
  Hit,
  PlayIcon,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { Message } from '../core/types'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// X (Twitter) — messages privés. Bulles bleu #1D9BF0 / gris clair, heure
// grise sous la dernière bulle du groupe ("21:04 · Vu"), header nom + badge
// vérifié + ⓘ, composer arrondi avec icônes image/GIF/emoji bleues.
// ---------------------------------------------------------------------------

const BLUE = '#1D9BF0'

function palette(dark: boolean) {
  return {
    bg: dark ? '#000000' : '#ffffff',
    text: dark ? '#E7E9EA' : '#0F1419',
    sub: dark ? '#71767B' : '#536471',
    them: dark ? '#2F3336' : '#EFF3F4',
    themText: dark ? '#E7E9EA' : '#0F1419',
    line: dark ? '#2F3336' : '#EFF3F4',
    input: dark ? '#202327' : '#EFF3F4',
    reactBg: dark ? '#16181C' : '#FFFFFF',
    reactBorder: dark ? '#3E4144' : '#CFD9DE',
  }
}

/** Badge vérifié bleu de X (sceau crénelé + coche blanche). */
function VerifiedBadge({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path
        d="M12 1.7 14.6 4l3.4-.6 1.2 3.3 3 1.6-1.1 3.3 1.1 3.3-3 1.6-1.2 3.3-3.4-.6L12 22.3 9.4 20l-3.4.6-1.2-3.3-3-1.6 1.1-3.3-1.1-3.3 3-1.6 1.2-3.3 3.4.6z"
        fill={BLUE}
      />
      <path
        d="m7.7 12.2 2.9 2.9 5.7-5.9"
        stroke="#fff"
        strokeWidth="2.1"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Corps d'une bulle (texte / image / vocal). */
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
  const r = 24
  const style: React.CSSProperties = {
    position: 'relative',
    background: mine ? BLUE : c.them,
    color: mine ? '#fff' : c.themText,
    padding: m.kind === 'image' ? 0 : '10px 14px',
    fontSize: 15,
    lineHeight: '20px',
    letterSpacing: -0.1,
    wordBreak: 'break-word',
    borderRadius: r,
    borderBottomRightRadius: mine && g.last ? 4 : r,
    borderBottomLeftRadius: !mine && g.last ? 4 : r,
    overflow: m.kind === 'image' ? 'hidden' : undefined,
  }
  return (
    <div style={{ position: 'relative' }}>
      <div style={style}>
        {m.kind === 'image' && m.image ? (
          <img
            src={m.image}
            alt=""
            style={{ display: 'block', maxWidth: 230, borderRadius: 'inherit' }}
          />
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: mine ? 'rgba(255,255,255,.25)' : 'rgba(29,155,240,.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <PlayIcon color={mine ? '#fff' : BLUE} size={18} />
            </div>
            <Waveform color={mine ? 'rgba(255,255,255,.8)' : c.sub} bars={24} height={16} />
            <span style={{ fontSize: 12, opacity: 0.85 }}>
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', opacity: 0.75 }}>Message supprimé</span>
        ) : (
          m.text
        )}
      </div>
      {m.reaction && (
        <div
          style={{
            position: 'absolute',
            bottom: -11,
            [mine ? 'left' : 'right']: 8,
            background: c.reactBg,
            border: `1px solid ${c.reactBorder}`,
            borderRadius: 999,
            padding: '1.5px 6px',
            fontSize: 12,
            lineHeight: '15px',
            boxShadow: '0 1px 2px rgba(0,0,0,.12)',
            zIndex: 2,
            whiteSpace: 'nowrap',
          }}
        >
          {m.reaction}
        </div>
      )}
    </div>
  )
}

function View({ p, os }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const msgs = p.messages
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
          background: c.bg,
          borderBottom: `1px solid ${c.line}`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 14px 8px 8px',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d={os === 'ios' ? 'M14.5 5 8 12l6.5 7' : 'M20 12H5m6.5-6.5L5 12l6.5 6.5'}
              stroke={c.text}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Bloc centré comme la vraie app : avatar + nom (+ badge) */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                minWidth: 0,
              }}
            >
              <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={26} />
              <span
                style={{
                  color: c.text,
                  fontSize: 16,
                  fontWeight: 700,
                  lineHeight: '20px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 190,
                }}
              >
                {p.chat.contactName}
              </span>
              {p.chat.verified && <VerifiedBadge />}
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  color: c.sub,
                  fontSize: 12,
                  lineHeight: '14px',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          {/* Info ⓘ */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="9.2" stroke={c.text} strokeWidth="1.7" />
            <circle cx="12" cy="7.8" r="1.25" fill={c.text} />
            <path d="M12 11v6" stroke={c.text} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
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
          padding: '10px 16px 6px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '14px 0 10px' }}>
                <div style={{ color: c.sub, fontSize: 12, textAlign: 'center' }}>
                  {m.text}
                  {m.time ? `, ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0', maxWidth: '84%' }}>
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
          // Métadonnées sous la dernière bulle du groupe : "21:04 · Vu"
          const bits: string[] = []
          if (m.time) bits.push(m.time)
          if (mine && m.status === 'read') bits.push('Vu')
          const showMeta = g.last && bits.length > 0
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                maxWidth: '76%',
                marginTop: g.first ? 10 : 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: mine ? 'flex-end' : 'flex-start',
              }}
            >
              <Bubble m={m} g={g} c={c} />
              {showMeta && (
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11,
                    lineHeight: '13px',
                    marginTop: m.reaction ? 14 : 4,
                    padding: '0 4px',
                  }}
                >
                  {bits.join(' · ')}
                </div>
              )}
              {!showMeta && m.reaction && <div style={{ height: 12 }} />}
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div
            style={{
              alignSelf: 'flex-start',
              marginTop: 10,
              background: c.them,
              borderRadius: 24,
              borderBottomLeftRadius: 4,
              padding: '13px 16px',
            }}
          >
            <TypingDots color={c.sub} size={7} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div
        style={{
          padding: '6px 12px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
          borderTop: `1px solid ${c.line}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: c.input,
            borderRadius: 9999,
            padding: '8px 12px',
          }}
        >
          {/* Image */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <rect x="3" y="3.5" width="18" height="17" rx="3.5" stroke={BLUE} strokeWidth="1.9" />
            <circle cx="8.6" cy="9.3" r="1.7" fill={BLUE} />
            <path
              d="m5.5 18.5 4.6-5.2c.5-.6 1.4-.6 1.9 0l2.4 2.6 1.6-1.7c.5-.5 1.3-.5 1.8 0l3.1 3.3"
              stroke={BLUE}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* GIF */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <rect x="2.5" y="4.5" width="19" height="15" rx="3" stroke={BLUE} strokeWidth="1.9" />
            <text
              x="12"
              y="15.6"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
              fill={BLUE}
            >
              GIF
            </text>
          </svg>
          {/* Emoji */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="9" stroke={BLUE} strokeWidth="1.9" />
            <circle cx="8.8" cy="10" r="1.3" fill={BLUE} />
            <circle cx="15.2" cy="10" r="1.3" fill={BLUE} />
            <path d="M8 14.2a4.8 4.8 0 0 0 8 0" stroke={BLUE} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
          <span
            style={{
              flex: 1,
              color: c.sub,
              fontSize: 15,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
          >
            Envoyer un message
          </span>
          {/* Avion papier */}
          <svg width="21" height="21" viewBox="0 0 24 24" style={{ flexShrink: 0, opacity: 0.55 }}>
            <path
              d="M3.2 20.3 21.8 12 3.2 3.7l-.9 6.6L13 12 2.3 13.7z"
              fill={BLUE}
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

const x: SkinDefinition = {
  id: 'x',
  name: 'X',
  category: 'chat',
  brandColor: '#000000',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M17.6 2.5h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1l7.7-8.8L.6 2.5h6.9l4.7 6.2zm-1.2 17.5h1.9L6.4 4.4H4.4z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#000000' : '#ffffff',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#000000' : '#ffffff',
  }),
}

export default x
