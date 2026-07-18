import React from 'react'
import type { Message, MsgStatus } from '../core/types'
import {
  Avatar,
  Hit,
  PlayIcon,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Signal — bulles bleu outremer #3A76F0 / gris clair, heure + coches cerclées
// DANS la bulle, pilule de date, réactions en pill sous la bulle, saisie
// bordée avec sticker dans le champ + caméra/micro à droite.
// ---------------------------------------------------------------------------

const BLUE = '#3A76F0'

function palette(dark: boolean) {
  return {
    bg: dark ? '#121212' : '#FFFFFF',
    header: dark ? '#1B1B1D' : '#FFFFFF',
    headerLine: dark ? '#2A2A2E' : '#E9E9EA',
    text: dark ? '#EEEEEE' : '#1B1B1D',
    sub: dark ? '#A5A5AA' : '#77767B',
    icon: dark ? '#EDEDEF' : '#1B1B1D',
    them: dark ? '#2C2C31' : '#E9E9E9',
    themText: dark ? '#EEEEEE' : '#1B1B1D',
    metaThem: dark ? '#A9A9AE' : '#77767B',
    metaMine: 'rgba(255,255,255,0.8)',
    pill: dark ? '#232327' : '#EFEFF0',
    pillText: dark ? '#B0B0B5' : '#6E6E73',
    reaction: dark ? '#2E2E33' : '#F2F2F3',
    reactionBorder: dark ? '#121212' : '#FFFFFF',
    inputBorder: dark ? '#3B3B40' : '#D9D9DE',
    plusBg: dark ? '#2C2C31' : '#EFEFF0',
  }
}

/**
 * Coches Signal : 1 coche cerclée = envoyé, 2 cerclées = distribué,
 * 2 cercles pleins = lu. `cut` = couleur de fond (occlusion + coche du plein).
 */
function Ticks({
  status,
  color,
  cut,
}: {
  status: MsgStatus
  color: string
  cut: string
}) {
  if (status === 'none') return null
  if (status === 'sent')
    return (
      <svg width="13" height="12" viewBox="0 0 12 12" style={{ marginLeft: 3, flexShrink: 0 }}>
        <circle cx="6" cy="6" r="5" fill="none" stroke={color} strokeWidth="1.1" />
        <path
          d="m3.7 6.2 1.6 1.6 3-3.7"
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  const read = status === 'read'
  return (
    <svg width="18" height="12" viewBox="0 0 17 12" style={{ marginLeft: 3, flexShrink: 0 }}>
      {/* cercle arrière */}
      <circle
        cx="6"
        cy="6"
        r="5"
        fill={read ? color : 'none'}
        stroke={color}
        strokeWidth="1.1"
      />
      {!read && (
        <path
          d="m3.7 6.2 1.6 1.6 3-3.7"
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {/* cercle avant (occlut l'arrière) */}
      <circle
        cx="11"
        cy="6"
        r="5"
        fill={read ? color : cut}
        stroke={read ? cut : color}
        strokeWidth="1.1"
      />
      <path
        d="m8.7 6.2 1.6 1.6 3-3.7"
        fill="none"
        stroke={read ? cut : color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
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
  const bg = mine ? BLUE : c.them
  const metaColor = mine ? c.metaMine : c.metaThem
  const r = 18
  const tight = 5
  const meta = (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: 11,
        lineHeight: '12px',
        color: metaColor,
        marginLeft: 9,
        float: 'right',
        transform: 'translateY(4px)',
      }}
    >
      {m.edited && <span style={{ marginRight: 4 }}>Modifié</span>}
      {m.time}
      {mine && <Ticks status={m.status} color={metaColor} cut={bg} />}
    </span>
  )
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'relative',
          display: 'flow-root',
          background: bg,
          color: mine ? '#fff' : c.themText,
          padding: m.kind === 'image' ? 3 : '7px 12px 8px',
          fontSize: 15.5,
          lineHeight: '20.5px',
          wordBreak: 'break-word',
          borderTopLeftRadius: mine ? r : g.first ? r : tight,
          borderTopRightRadius: mine ? (g.first ? r : tight) : r,
          borderBottomLeftRadius: mine ? r : g.last ? r : tight,
          borderBottomRightRadius: mine ? (g.last ? r : tight) : r,
        }}
      >
        {m.kind === 'image' && m.image ? (
          <div style={{ position: 'relative' }}>
            <img
              src={m.image}
              alt=""
              style={{ display: 'block', maxWidth: 232, borderRadius: 15 }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: 5,
                right: 8,
                display: 'inline-flex',
                alignItems: 'center',
                fontSize: 11,
                color: '#ffffffe6',
                textShadow: '0 0 4px rgba(0,0,0,.7)',
              }}
            >
              {m.time}
              {mine && (
                <Ticks status={m.status} color="#ffffffe6" cut="rgba(40,40,40,.9)" />
              )}
            </span>
          </div>
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '3px 0 2px' }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: mine ? 'rgba(255,255,255,.22)' : c.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <PlayIcon color={mine ? '#fff' : c.themText} size={17} />
            </div>
            <Waveform
              color={mine ? 'rgba(255,255,255,.85)' : c.metaThem}
              bars={26}
              height={17}
            />
            <span style={{ fontSize: 12, color: metaColor }}>
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
            {meta}
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', opacity: 0.75 }}>
            Ce message a été supprimé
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
            bottom: -13,
            [mine ? 'right' : 'left']: 8,
            background: c.reaction,
            border: `1.5px solid ${c.reactionBorder}`,
            borderRadius: 999,
            padding: '2px 6px',
            fontSize: 12.5,
            lineHeight: '15px',
            boxShadow: '0 1px 2px rgba(0,0,0,.18)',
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
          borderBottom: `0.5px solid ${c.headerLine}`,
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 12px 9px 8px' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d={os === 'ios' ? 'M15 5l-7 7 7 7' : 'M19 12H6m6-6-6 6 6 6'}
              stroke={c.icon}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={34} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: c.text,
                fontSize: 16,
                fontWeight: 700,
                lineHeight: '20px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="13" height="13" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <path
                    d="m4 12.5 5 5L20 7"
                    fill="none"
                    stroke={c.sub}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  color: c.sub,
                  fontSize: 12,
                  lineHeight: '14px',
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
            {/* Vidéo */}
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <rect x="2.5" y="6" width="13" height="12" rx="3" stroke={c.icon} strokeWidth="1.7" />
              <path
                d="m15.5 10.5 5-3v9l-5-3"
                stroke={c.icon}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
            {/* Téléphone */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M6.8 3.4 9 5.6c.5.5.5 1.3.1 1.9L7.9 9a14.6 14.6 0 0 0 7 7l1.6-1.2c.6-.4 1.4-.4 1.9.1l2.2 2.2c.6.6.6 1.5 0 2.1l-1.3 1.3c-.9.9-2.2 1.2-3.3.7-5-2.4-9.9-7.3-12.3-12.3-.5-1.1-.2-2.4.7-3.3l1.3-1.3c.6-.6 1.5-.6 2.1 0z"
                stroke={c.icon}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            {os === 'android' && (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="2" fill={c.icon} />
                <circle cx="12" cy="12" r="2" fill={c.icon} />
                <circle cx="12" cy="19" r="2" fill={c.icon} />
              </svg>
            )}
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
          padding: '10px 12px 6px',
        }}
      >
        {p.messages.map((m, i) => {
          const g = groupPos(p.messages, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0 8px' }}>
                <div
                  style={{
                    background: c.pill,
                    color: c.pillText,
                    fontSize: 11.5,
                    fontWeight: 600,
                    padding: '5px 12px',
                    borderRadius: 999,
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0', maxWidth: '84%' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    color: c.sub,
                    fontSize: 11.5,
                    lineHeight: '15px',
                    textAlign: 'center',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                    <rect x="5" y="10" width="14" height="10" rx="2.5" stroke={c.sub} strokeWidth="2" />
                    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke={c.sub} strokeWidth="2" />
                  </svg>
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
                maxWidth: '76%',
                marginTop: g.first ? 8 : 2,
                marginBottom: m.reaction ? 15 : 0,
              }}
            >
              <Bubble m={m} g={g} c={c} />
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div
            style={{
              alignSelf: 'flex-start',
              marginTop: 8,
              background: c.them,
              borderRadius: 18,
              padding: '11px 14px',
            }}
          >
            <TypingDots color={c.metaThem} />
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
        {/* Plus */}
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: c.plusBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 2.5v11M2.5 8h11" stroke={c.icon} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        {/* Champ bordé */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 18,
            padding: '6px 10px 6px 14px',
            minWidth: 0,
          }}
        >
          <span style={{ flex: 1, color: c.sub, fontSize: 15.5 }}>Message</span>
          {/* Sticker */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d="M20 12V7a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h5a7 7 0 0 0 7-9z"
              stroke={c.sub}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M20 12a8 8 0 0 1-7 8 4 4 0 0 1 7-8z" stroke={c.sub} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="9" cy="10" r="1.1" fill={c.sub} />
            <circle cx="14.5" cy="10" r="1.1" fill={c.sub} />
          </svg>
        </div>
        {/* Caméra */}
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <path
            d="M4 7.5A2.5 2.5 0 0 1 6.5 5h1.2l1-1.6c.3-.5.8-.7 1.3-.7h4c.5 0 1 .2 1.3.7l1 1.6h1.2A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9z"
            stroke={c.icon}
            strokeWidth="1.6"
          />
          <circle cx="12" cy="12" r="3.3" stroke={c.icon} strokeWidth="1.6" />
        </svg>
        {/* Micro */}
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <rect x="9" y="2.5" width="6" height="12" rx="3" stroke={c.icon} strokeWidth="1.6" />
          <path
            d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"
            stroke={c.icon}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}

const signal: SkinDefinition = {
  id: 'signal',
  name: 'Signal',
  category: 'chat',
  brandColor: BLUE,
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <circle
        cx="12"
        cy="12"
        r="10.2"
        fill="none"
        stroke="#fff"
        strokeWidth="1.5"
        strokeDasharray="2.9 2.2"
        strokeLinecap="round"
      />
      <path
        d="M12 5.4a6.6 6.6 0 0 0-5.7 9.9L5.3 18.7l3.5-.9A6.6 6.6 0 1 0 12 5.4z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#1B1B1D' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#121212' : '#FFFFFF',
  }),
}

export default signal
