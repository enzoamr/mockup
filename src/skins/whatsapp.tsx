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
// WhatsApp — fond doodle, bulles vertes/blanches avec queue, heure + coches
// dans la bulle (✓ envoyé, ✓✓ distribué, ✓✓ bleues lu), pilule de date.
// ---------------------------------------------------------------------------

const GREEN = '#00A884'
const TICK_BLUE = '#53BDEB'

// Doodle du fond en data-URI (motifs discrets répétés).
const doodle = (stroke: string, opacity: string) =>
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'>
    <g fill='none' stroke='${stroke}' stroke-opacity='${opacity}' stroke-width='2'>
      <circle cx='22' cy='24' r='7'/>
      <path d='M96 18l8 8m0-8l-8 8'/>
      <path d='M40 84c6-8 14-8 20 0'/>
      <rect x='100' y='92' width='14' height='14' rx='3'/>
      <path d='M20 120l6-10 6 10z'/>
      <circle cx='72' cy='52' r='4'/>
      <path d='M118 52c4 0 7 3 7 7'/>
      <path d='M56 126h16'/>
    </g>
  </svg>`,
  )
const DOODLE_LIGHT = doodle('#000', '0.045')
const DOODLE_DARK = doodle('#fff', '0.035')

function palette(dark: boolean) {
  return {
    wallpaper: dark ? '#0B141A' : '#EFE7DE',
    header: dark ? '#1F2C34' : '#F6F5F3',
    headerText: dark ? '#E9EDEF' : '#111B21',
    headerSub: dark ? '#8696A0' : '#667781',
    icon: dark ? '#AEBAC1' : '#54656F',
    out: dark ? '#005C4B' : '#D9FDD3',
    inn: dark ? '#202C33' : '#FFFFFF',
    text: dark ? '#E9EDEF' : '#111B21',
    meta: dark ? '#8696A0' : '#667781',
    pill: dark ? '#182229' : '#FFFFFF',
    pillText: dark ? '#8696A0' : '#54656F',
    sysPill: dark ? '#182229' : '#FFF3C2',
    sysText: dark ? '#FFD279' : '#54656F',
    inputBg: dark ? '#2A3942' : '#FFFFFF',
    inputBar: dark ? '#1F2C34' : '#F6F5F3',
  }
}

function Ticks({ status, mine }: { status: MsgStatus; mine: boolean }) {
  if (!mine || status === 'none') return null
  const color = status === 'read' ? TICK_BLUE : '#8696A0'
  const double = status !== 'sent'
  return (
    <svg width="17" height="11" viewBox="0 0 17 11" style={{ marginLeft: 2 }}>
      <path
        d="m1 6 3 3 5.5-7"
        stroke={color}
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {double && (
        <path
          d="m7 6 3 3 5.5-7"
          stroke={color}
          strokeWidth="1.7"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

function Tail({ mine, color }: { mine: boolean; color: string }) {
  return (
    <svg
      width="9"
      height="14"
      viewBox="0 0 9 14"
      style={{
        position: 'absolute',
        top: 0,
        [mine ? 'right' : 'left']: -8,
      } as React.CSSProperties}
    >
      {mine ? (
        <path d="M0 0h9c-1 5-4.5 9-9 11V0z" fill={color} transform="translate(0,0)" />
      ) : (
        <path d="M9 0H0c1 5 4.5 9 9 11V0z" fill={color} />
      )}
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
  const meta = (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        fontSize: 11,
        color: c.meta,
        marginLeft: 8,
        verticalAlign: 'bottom',
        transform: 'translateY(4px)',
        float: 'right',
      }}
    >
      {m.edited && <span style={{ marginRight: 3 }}>modifié</span>}
      {m.time}
      <Ticks status={m.status} mine={mine} />
    </span>
  )
  return (
    <div style={{ position: 'relative' }}>
      {g.first && <Tail mine={mine} color={bg} />}
      <div
        style={{
          position: 'relative',
          background: bg,
          color: c.text,
          borderRadius: 9,
          borderTopLeftRadius: !mine && g.first ? 0 : 9,
          borderTopRightRadius: mine && g.first ? 0 : 9,
          padding: m.kind === 'image' ? 4 : '5px 8px 6px 10px',
          fontSize: 14.8,
          lineHeight: '19.5px',
          boxShadow: '0 1px 0.5px rgba(11,20,26,.13)',
          wordBreak: 'break-word',
          maxWidth: '100%',
        }}
      >
        {m.kind === 'image' && m.image ? (
          <div style={{ position: 'relative' }}>
            <img
              src={m.image}
              alt=""
              style={{ display: 'block', maxWidth: 236, borderRadius: 6 }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: 4,
                right: 6,
                display: 'inline-flex',
                alignItems: 'center',
                fontSize: 11,
                color: '#ffffffde',
                textShadow: '0 0 3px rgba(0,0,0,.6)',
              }}
            >
              {m.time}
              <Ticks status={m.status} mine={mine} />
            </span>
          </div>
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 2px' }}>
            <PlayIcon color={c.meta} size={26} />
            <Waveform color={mine ? (c.text === '#E9EDEF' ? '#7FA99B' : '#93B889') : c.meta} bars={30} height={17} />
            <span style={{ fontSize: 11, color: c.meta }}>
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
            {meta}
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', color: c.meta }}>
            🚫 Ce message a été supprimé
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
            bottom: -14,
            [mine ? 'right' : 'left']: 4,
            background: c.inn,
            border: `1px solid ${c.wallpaper}`,
            borderRadius: 999,
            padding: '1.5px 5px',
            fontSize: 12,
            boxShadow: '0 1px 1px rgba(0,0,0,.15)',
            zIndex: 2,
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
          boxShadow: '0 1px 2px rgba(11,20,26,.12)',
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px 8px 8px' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d={os === 'ios' ? 'M15 5l-7 7 7 7' : 'M19 12H6m6-6-6 6 6 6'}
              stroke={c.icon}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={38} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.headerText,
                fontSize: 16.5,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="15" height="15" viewBox="0 0 24 24">
                  <path
                    d="M12 1.8 14.7 4l3.4-.5 1.1 3.3 3 1.7-1.2 3.2 1.2 3.2-3 1.7-1.1 3.3-3.4-.5L12 22l-2.7-2.2-3.4.5-1.1-3.3-3-1.7L3 12 1.8 8.8l3-1.7 1.1-3.3 3.4.5z"
                    fill="#00BFA5"
                  />
                  <path d="m8 12 2.8 2.8L16.5 9" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            {p.chat.contactSubtitle && (
              <div style={{ color: c.headerSub, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, paddingRight: 4 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="6" width="13" height="12" rx="2.5" stroke={c.icon} strokeWidth="1.8" />
              <path d="m15 10 6-3.5v11L15 14" stroke={c.icon} strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M6.6 3.2 9 5.6c.5.5.5 1.3.1 1.9L7.8 9.2a14.5 14.5 0 0 0 7 7l1.7-1.3c.6-.4 1.4-.4 1.9.1l2.4 2.4c.6.6.6 1.5 0 2.1l-1.5 1.4c-.9.8-2.2 1.1-3.3.6C10 19 5 14 2.5 8c-.5-1.1-.2-2.4.6-3.3l1.4-1.5c.6-.6 1.5-.6 2.1 0z"
                fill={c.icon}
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

      {/* Fil sur fond doodle */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '10px 14px 6px',
          backgroundImage: `url("data:image/svg+xml,${dark ? DOODLE_DARK : DOODLE_LIGHT}")`,
          backgroundSize: '140px 140px',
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
                    fontSize: 12.5,
                    padding: '5px 12px',
                    borderRadius: 8,
                    boxShadow: '0 1px 0.5px rgba(11,20,26,.13)',
                    textTransform: 'uppercase',
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0', maxWidth: '86%' }}>
                <div
                  style={{
                    background: c.sysPill,
                    color: c.sysText,
                    fontSize: 12.5,
                    lineHeight: '17px',
                    padding: '6px 12px',
                    borderRadius: 8,
                    textAlign: 'center',
                    boxShadow: '0 1px 0.5px rgba(11,20,26,.13)',
                  }}
                >
                  🔒 {m.text}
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
                maxWidth: '78%',
                marginTop: g.first ? 8 : 2,
                marginBottom: m.reaction ? 14 : 0,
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
              background: c.inn,
              borderRadius: 9,
              borderTopLeftRadius: 0,
              padding: '10px 13px',
              boxShadow: '0 1px 0.5px rgba(11,20,26,.13)',
            }}
          >
            <TypingDots color={c.meta} />
          </div>
        )}
      </div>

      {/* Saisie */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          padding: '6px 10px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: os === 'android' ? 'transparent' : c.inputBar,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: c.inputBg,
            borderRadius: 24,
            padding: '9px 12px',
            boxShadow: '0 1px 0.5px rgba(11,20,26,.1)',
          }}
        >
          {/* Emoji */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke={c.meta} strokeWidth="1.7" />
            <circle cx="9" cy="10" r="1.2" fill={c.meta} />
            <circle cx="15" cy="10" r="1.2" fill={c.meta} />
            <path d="M8 14a5 5 0 0 0 8 0" stroke={c.meta} strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span style={{ flex: 1, color: c.meta, fontSize: 15.5 }}>Message</span>
          {/* Trombone */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="m17.5 6.5-7.8 7.8a2.2 2.2 0 0 0 3.1 3.1l8-8a4.4 4.4 0 1 0-6.2-6.2l-8 8a6.6 6.6 0 0 0 9.3 9.3l6.9-6.9"
              stroke={c.meta}
              strokeWidth="1.7"
              strokeLinecap="round"
              transform="rotate(45 12 12) scale(0.82) translate(2.6 2.6)"
            />
          </svg>
          {/* Caméra */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7.5A2.5 2.5 0 0 1 6.5 5h1.2l1-1.6c.3-.5.8-.7 1.3-.7h4c.5 0 1 .2 1.3.7l1 1.6h1.2A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-9z"
              stroke={c.meta}
              strokeWidth="1.7"
            />
            <circle cx="12" cy="12" r="3.4" stroke={c.meta} strokeWidth="1.7" />
          </svg>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: GREEN,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="2.5" width="6" height="12" rx="3" fill="#fff" />
            <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const whatsapp: SkinDefinition = {
  id: 'whatsapp',
  name: 'WhatsApp',
  category: 'chat',
  brandColor: '#25D366',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5 13.6c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .2 0 .8-.1 1.1z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#1F2C34' : '#F6F5F3',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#1F2C34' : '#F6F5F3',
  }),
}

export default whatsapp
