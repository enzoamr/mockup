import React from 'react'
import type { Message, MsgStatus } from '../core/types'
import {
  Avatar,
  Hit,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Telegram — header blanc/bleu nuit, fond à motif discret, bulles vertes
// (#EFFDDE) / blanches avec queue en bas, heure + coches DANS la bulle,
// pilules de date translucides, vocal à rond de lecture bleu/vert.
// ---------------------------------------------------------------------------

// Motif du papier peint (cercles / étoiles très discrets) en data-URI.
const patternSvg = (ink: string, opacity: string) =>
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='170' height='170' viewBox='0 0 170 170'>
    <g fill='${ink}' fill-opacity='${opacity}' stroke='${ink}' stroke-opacity='${opacity}'>
      <circle cx='26' cy='30' r='8' fill='none' stroke-width='2'/>
      <path stroke='none' d='M124 18l2.9 5.9 6.5 1-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-1z'/>
      <circle cx='84' cy='74' r='4' stroke='none'/>
      <path stroke='none' d='M34 106l2 4.1 4.5.7-3.3 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.2 4.5-.7z'/>
      <circle cx='136' cy='100' r='7' fill='none' stroke-width='2'/>
      <path d='M104 140h16' fill='none' stroke-width='2' stroke-linecap='round'/>
      <circle cx='62' cy='146' r='5' fill='none' stroke-width='2'/>
      <circle cx='150' cy='52' r='3' stroke='none'/>
      <circle cx='12' cy='76' r='3' stroke='none'/>
      <path stroke='none' d='M58 8l1.6 3.3 3.6.5-2.6 2.6.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.6 3.6-.5z'/>
    </g>
  </svg>`,
  )
const PATTERN_LIGHT = patternSvg('#728A5E', '0.14')
const PATTERN_DARK = patternSvg('#ffffff', '0.035')

function palette(dark: boolean) {
  return {
    wallpaper: dark ? '#0E1621' : '#E7EBE0',
    pattern: dark ? PATTERN_DARK : PATTERN_LIGHT,
    header: dark ? '#17212B' : '#FFFFFF',
    headerText: dark ? '#F5F5F5' : '#222222',
    headerSub: dark ? '#708499' : '#3390EC',
    accent: dark ? '#71BBFC' : '#3390EC',
    out: dark ? '#2B5278' : '#EFFDDE',
    inn: dark ? '#182533' : '#FFFFFF',
    text: dark ? '#FFFFFF' : '#000000',
    outMeta: dark ? '#7DA8D1' : '#62AC55',
    innMeta: dark ? '#6D7F8E' : '#A1ABB2',
    tick: dark ? '#71BBFC' : '#62AC55',
    pillBg: dark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.9)',
    pillText: dark ? '#E8EDF1' : '#6E7B87',
    reactBg: dark ? '#1E2C3A' : '#FFFFFF',
    reactBorder: dark ? '#33455A' : '#E3E6E8',
    playMe: dark ? '#5A9BD8' : '#4FAE4E',
    playThem: dark ? '#5A9BD8' : '#3390EC',
    waveMe: dark ? '#8FBFEA' : '#62AC55',
    waveThem: dark ? '#5F7E99' : '#7EB4E4',
    inputBg: dark ? '#17212B' : '#FFFFFF',
    inputIcon: dark ? '#6C7883' : '#9AA5AC',
    inputBorder: dark ? '#2F3B47' : '#DEDEDE',
    shadow: dark ? '0 1px 2px rgba(0,0,0,.28)' : '0 1px 1px rgba(16,35,47,.14)',
  }
}

/** Coches Telegram : ✓ envoyé, ✓✓ distribué/lu (vertes en clair, bleues en sombre). */
function Ticks({ status, color }: { status: MsgStatus; color: string }) {
  if (status === 'none') return null
  const double = status !== 'sent'
  return (
    <svg width="16" height="11" viewBox="0 0 16 11" style={{ marginLeft: 3, flexShrink: 0 }}>
      <path
        d="m1.2 6 3 3 5.3-6.8"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {double && (
        <path
          d="m6.8 6 3 3 5.3-6.8"
          stroke={color}
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/** Queue Telegram : petit crochet arrondi au bas de la dernière bulle du groupe. */
function Tail({ mine, color }: { mine: boolean; color: string }) {
  return (
    <svg
      width="12"
      height="18"
      viewBox="0 0 12 18"
      style={{
        position: 'absolute',
        bottom: 0,
        [mine ? 'right' : 'left']: -6.5,
        display: 'block',
      } as React.CSSProperties}
    >
      <path
        d="M0 0h6c.35 6.6 2.4 12.9 5.7 16.2a1 1 0 0 1-.7 1.8H0z"
        fill={color}
        transform={mine ? undefined : 'translate(12,0) scale(-1,1)'}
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
  const bg = mine ? c.out : c.inn
  const metaColor = mine ? c.outMeta : c.innMeta
  const r = 15
  const tight = 5
  // Telegram resserre les coins côté auteur ; la queue remplace le coin bas.
  const radii = {
    borderTopLeftRadius: mine ? r : g.first ? r : tight,
    borderTopRightRadius: mine ? (g.first ? r : tight) : r,
    borderBottomLeftRadius: mine ? r : g.last ? 0 : tight,
    borderBottomRightRadius: mine ? (g.last ? 0 : tight) : r,
  }
  const hasMeta = !!m.time || !!m.edited || (mine && m.status !== 'none')
  const metaContent = (
    <>
      {m.edited && <span style={{ marginRight: 4 }}>modifié</span>}
      {m.time}
      {mine && <Ticks status={m.status} color={c.tick} />}
    </>
  )
  const metaFont: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: 11.2,
    lineHeight: '13px',
    whiteSpace: 'nowrap',
  }
  // Heure + coches façon Telegram : un fantôme en fin de texte réserve la
  // place (la bulle grandit si ça ne tient pas), la vraie version est calée
  // en absolu dans le coin bas-droit.
  const meta = hasMeta ? (
    <>
      <span style={{ ...metaFont, visibility: 'hidden', marginLeft: 7 }}>{metaContent}</span>
      <span style={{ ...metaFont, position: 'absolute', right: 9, bottom: 6, color: metaColor }}>
        {metaContent}
      </span>
    </>
  ) : null
  return (
    <div style={{ position: 'relative' }}>
      {g.last && <Tail mine={mine} color={bg} />}
      <div
        style={{
          position: 'relative',
          background: bg,
          color: c.text,
          ...radii,
          padding: m.kind === 'image' ? 3 : '6px 9px 7px 11px',
          fontSize: 15.5,
          lineHeight: '20px',
          boxShadow: c.shadow,
          wordBreak: 'break-word',
          maxWidth: '100%',
        }}
      >
        {m.kind === 'image' && m.image ? (
          <div style={{ position: 'relative' }}>
            <img
              src={m.image}
              alt=""
              style={{
                display: 'block',
                maxWidth: 232,
                borderTopLeftRadius: Math.max(radii.borderTopLeftRadius - 3, 2),
                borderTopRightRadius: Math.max(radii.borderTopRightRadius - 3, 2),
                borderBottomLeftRadius: Math.max(radii.borderBottomLeftRadius - 3, 2),
                borderBottomRightRadius: Math.max(radii.borderBottomRightRadius - 3, 2),
              }}
            />
            {(m.time || (mine && m.status !== 'none')) && (
              <span
                style={{
                  position: 'absolute',
                  bottom: 5,
                  right: 6,
                  display: 'inline-flex',
                  alignItems: 'center',
                  background: 'rgba(0,0,0,.45)',
                  borderRadius: 10,
                  padding: '1.5px 7px',
                  fontSize: 11,
                  color: '#fff',
                }}
              >
                {m.time}
                {mine && <Ticks status={m.status} color="#fff" />}
              </span>
            )}
          </div>
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '3px 2px 2px 0' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: mine ? c.playMe : c.playThem,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" style={{ marginLeft: 2 }}>
                <path d="M7 4.5v15l13-7.5z" fill="#fff" />
              </svg>
            </div>
            <div>
              <Waveform color={mine ? c.waveMe : c.waveThem} bars={27} height={19} seed={4} />
              <div style={{ fontSize: 11.5, color: metaColor, marginTop: 3 }}>
                {fmtDuration(m.audioSeconds ?? 12)}
              </div>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                alignSelf: 'flex-end',
                fontSize: 11.2,
                color: metaColor,
                marginLeft: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {m.time}
              {mine && <Ticks status={m.status} color={c.tick} />}
            </span>
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', color: metaColor }}>
            Message supprimé
            {meta}
          </span>
        ) : (
          <>
            {m.text}
            {meta}
          </>
        )}
      </div>
      {m.reaction && (
        <div
          style={{
            position: 'absolute',
            bottom: -12,
            [mine ? 'right' : 'left']: 8,
            background: c.reactBg,
            border: `1px solid ${c.reactBorder}`,
            borderRadius: 999,
            padding: '2px 7px',
            fontSize: 12.5,
            lineHeight: '15px',
            boxShadow: '0 1px 2px rgba(0,0,0,.14)',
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
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: c.wallpaper,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.header,
          boxShadow: dark
            ? '0 0.5px 0 rgba(0,0,0,.55)'
            : '0 0.5px 0 rgba(0,0,0,.18)',
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px 7px 4px' }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d={os === 'ios' ? 'M14.8 5 8.4 12l6.4 7' : 'M19 12H6.2m5.8-6-6 6 6 6'}
              stroke={c.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {os === 'ios' && p.chat.unreadBadge > 0 && (
            <span
              style={{
                background: c.accent,
                color: dark ? '#0E1621' : '#fff',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                lineHeight: '17px',
                padding: '0 6px',
                minWidth: 17,
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              {p.chat.unreadBadge}
            </span>
          )}
          <div style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.headerText,
                fontSize: 16.5,
                fontWeight: 600,
                lineHeight: '21px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <path
                    d="M12 1.5 14.8 4l3.7-.3.8 3.6 3.2 1.9-1.6 3.3 1.6 3.3-3.2 1.9-.8 3.6-3.7-.3L12 23l-2.8-2.5-3.7.3-.8-3.6-3.2-1.9 1.6-3.8-1.6-2.8 3.2-1.9.8-3.6 3.7.3z"
                    fill="#3390EC"
                  />
                  <path
                    d="m7.8 12.3 2.8 2.8 5.6-5.9"
                    stroke="#fff"
                    strokeWidth="2.1"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  // Telegram ne bleuit que « en ligne » ; le reste est gris.
                  color: /en ligne|online/i.test(p.chat.contactSubtitle)
                    ? c.headerSub
                    : dark
                      ? '#708499'
                      : '#8A9199',
                  fontSize: 13,
                  lineHeight: '16px',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={36} />
        </div>
      </div>

      {/* Fil sur papier peint à motif */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '8px 12px 6px',
          backgroundImage: `url("data:image/svg+xml,${c.pattern}")`,
          backgroundSize: '170px 170px',
        }}
      >
        {p.messages.map((m, i) => {
          const g = groupPos(p.messages, i)
          if (m.kind === 'divider' || m.kind === 'system')
            return (
              <Hit
                key={m.id}
                m={m}
                style={{
                  alignSelf: 'center',
                  margin: m.kind === 'divider' ? '9px 0 7px' : '7px 0',
                  maxWidth: '88%',
                }}
              >
                <div
                  style={{
                    background: c.pillBg,
                    color: c.pillText,
                    fontSize: 13,
                    fontWeight: 500,
                    lineHeight: '17px',
                    padding: '3px 11px 4px',
                    borderRadius: 12,
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          const mine = m.author === 'me'
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                marginTop: g.first ? 7 : 2,
                marginBottom: m.reaction ? 14 : 0,
              }}
            >
              <Bubble m={m} g={g} c={c} />
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'flex-start', marginTop: 7, position: 'relative' }}>
            <Tail mine={false} color={c.inn} />
            <div
              style={{
                background: c.inn,
                borderRadius: 15,
                borderBottomLeftRadius: 0,
                padding: '11px 14px',
                boxShadow: c.shadow,
              }}
            >
              <TypingDots color={dark ? '#6D7F8E' : '#B4BEC4'} />
            </div>
          </div>
        )}
      </div>

      {/* Barre de saisie : trombone, champ Message + sticker, micro */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          background: c.inputBg,
          boxShadow: dark ? '0 -0.5px 0 rgba(0,0,0,.55)' : '0 -0.5px 0 rgba(0,0,0,.14)',
          padding: '7px 10px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
        }}
      >
        {/* Trombone */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <path
            d="m16.7 6.6-7.5 7.5a2.1 2.1 0 0 0 3 3l7.7-7.8a4.3 4.3 0 0 0-6-6L6 11.2a6.4 6.4 0 0 0 9.1 9.1l6.5-6.5"
            stroke={c.inputIcon}
            strokeWidth="1.7"
            strokeLinecap="round"
            transform="rotate(8 12 12) scale(0.92) translate(1 1)"
          />
        </svg>
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 18,
            padding: '6.5px 8px 6.5px 13px',
            minWidth: 0,
          }}
        >
          <span style={{ flex: 1, color: c.inputIcon, fontSize: 16 }}>Message</span>
          {/* Sticker (smiley à coin plié) */}
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d="M20 12.7V8.4A4.4 4.4 0 0 0 15.6 4H8.4A4.4 4.4 0 0 0 4 8.4v7.2A4.4 4.4 0 0 0 8.4 20h4.3c.55 0 1.08-.22 1.47-.61l5.22-5.22c.39-.39.61-.92.61-1.47z"
              stroke={c.inputIcon}
              strokeWidth="1.6"
            />
            <path
              d="M19.6 13.4a6.3 6.3 0 0 0-6.2 6.2"
              stroke={c.inputIcon}
              strokeWidth="1.6"
            />
            <circle cx="9.1" cy="10.1" r="1.1" fill={c.inputIcon} />
            <circle cx="14.9" cy="10.1" r="1.1" fill={c.inputIcon} />
            <path
              d="M8.8 13.8a3.9 3.9 0 0 0 3.4 1.6"
              stroke={c.inputIcon}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {/* Micro */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <rect x="9" y="2.8" width="6" height="11.6" rx="3" stroke={c.inputIcon} strokeWidth="1.7" />
          <path
            d="M5.6 11.6a6.4 6.4 0 0 0 12.8 0M12 18v3.2"
            stroke={c.inputIcon}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}

const telegram: SkinDefinition = {
  id: 'telegram',
  name: 'Telegram',
  category: 'chat',
  brandColor: '#229ED9',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M21.6 3.2 2.8 10.5c-1 .4-1 1.7.1 2l4.6 1.5 1.8 5.6c.3.9 1.4 1.2 2.1.5l2.4-2.3 4.7 3.5c.8.6 1.9.1 2.1-.8l3.1-15.7c.2-1-.9-1.9-2.1-1.6zM9.4 14.1l8.5-6.7c.3-.2.6.2.4.4l-6.7 6.9-.3 3.4z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#17212B' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#17212B' : '#FFFFFF',
  }),
}

export default telegram
