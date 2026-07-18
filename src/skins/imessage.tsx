import React from 'react'
import type { Message } from '../core/types'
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
// iMessage — reproduction fidèle iOS 17 : bulles bleues/grises avec queue,
// coins resserrés dans les groupes, "Distribué / Lu", tapbacks.
// ---------------------------------------------------------------------------

const BLUE = '#007AFF'

function palette(dark: boolean) {
  return {
    bg: dark ? '#000000' : '#ffffff',
    header: dark ? 'rgba(22,22,24,0.94)' : 'rgba(249,249,249,0.94)',
    headerLine: dark ? '#2c2c2e' : '#d8d8dc',
    text: dark ? '#ffffff' : '#000000',
    sub: dark ? '#98989f' : '#8e8e93',
    them: dark ? '#26252a' : '#e9e9eb',
    themText: dark ? '#ffffff' : '#000000',
    tapback: dark ? '#3a3a3c' : '#e2e2e6',
    tapbackBorder: dark ? '#000' : '#fff',
    inputBorder: dark ? '#3a3a3c' : '#d8d8dc',
  }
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
  const r = 20
  const tight = 5
  const style: React.CSSProperties = {
    position: 'relative',
    background: mine ? BLUE : c.them,
    color: mine ? '#fff' : c.themText,
    padding: m.kind === 'image' ? 0 : '8px 13px',
    fontSize: 16.5,
    lineHeight: '21px',
    letterSpacing: -0.2,
    wordBreak: 'break-word',
    borderTopLeftRadius: mine ? r : g.first ? r : tight,
    borderTopRightRadius: mine ? (g.first ? r : tight) : r,
    borderBottomLeftRadius: mine ? r : g.last ? r : tight,
    borderBottomRightRadius: mine ? (g.last ? r : tight) : r,
    overflow: m.kind === 'image' ? 'hidden' : undefined,
  }
  return (
    <div style={{ position: 'relative' }}>
      <div style={style}>
        {m.kind === 'image' && m.image ? (
          <img src={m.image} alt="" style={{ display: 'block', maxWidth: 240 }} />
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '2px 0' }}>
            <PlayIcon color={mine ? '#fff' : c.themText} size={20} />
            <Waveform color={mine ? 'rgba(255,255,255,.85)' : c.sub} bars={24} height={16} />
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
      {/* Queue de bulle (dernière du groupe) — technique des deux cercles */}
      {g.last && m.kind !== 'image' && (
        <>
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              [mine ? 'right' : 'left']: -5.5,
              width: 18,
              height: 18,
              borderBottomLeftRadius: mine ? undefined : 16,
              borderBottomRightRadius: mine ? 16 : undefined,
              background: mine ? BLUE : c.them,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              [mine ? 'right' : 'left']: -10,
              width: 10,
              height: 22,
              borderBottomLeftRadius: mine ? undefined : 12,
              borderBottomRightRadius: mine ? 12 : undefined,
              background: 'var(--imsg-bg)',
            }}
          />
        </>
      )}
      {m.reaction && (
        <div
          style={{
            position: 'absolute',
            top: -16,
            [mine ? 'left' : 'right']: -10,
            background: c.tapback,
            border: `2.5px solid ${c.tapbackBorder}`,
            borderRadius: 999,
            padding: '3px 7px',
            fontSize: 13,
            lineHeight: '15px',
            zIndex: 2,
          }}
        >
          {m.reaction}
        </div>
      )}
    </div>
  )
}

function View({ p }: SkinProps) {
  const c = palette(p.chat.darkMode)
  const msgs = p.messages
  // Dernier message "moi" texte → étiquette Distribué / Lu.
  let lastMineId: string | null = null
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].author === 'me' && msgs[i].kind !== 'divider' && msgs[i].kind !== 'system') {
      lastMineId = msgs[i].id
      break
    }
  }

  return (
    <div
      style={
        {
          position: 'absolute',
          inset: 0,
          background: c.bg,
          display: 'flex',
          flexDirection: 'column',
          '--imsg-bg': c.bg,
        } as React.CSSProperties
      }
    >
      {/* Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.header,
          backdropFilter: 'blur(20px)',
          borderBottom: `0.5px solid ${c.headerLine}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '2px 10px 7px 6px',
          }}
        >
          {/* Retour + badge non-lus */}
          <div style={{ display: 'flex', alignItems: 'center', width: 76, gap: 1 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M14.5 5 8 12l6.5 7"
                stroke={BLUE}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {p.chat.unreadBadge > 0 && (
              <span
                style={{
                  background: c.them,
                  color: c.themText,
                  borderRadius: 999,
                  fontSize: 14,
                  fontWeight: 500,
                  padding: '1px 8px',
                }}
              >
                {p.chat.unreadBadge}
              </span>
            )}
          </div>
          {/* Contact centré */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={44} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                color: c.text,
                fontSize: 11.5,
              }}
            >
              <span style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {p.chat.contactName}
              </span>
              <svg width="8" height="10" viewBox="0 0 8 12" fill="none">
                <path d="M2 2.5 6 6l-4 3.5" stroke={c.sub} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          {/* FaceTime */}
          <div style={{ width: 76, display: 'flex', justifyContent: 'flex-end', paddingRight: 6 }}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <rect x="4" y="9" width="14" height="12" rx="3.5" fill={BLUE} />
              <path d="M19 13.5 25 10v10l-6-3.5v-3z" fill={BLUE} />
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
          padding: '10px 16px 4px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '12px 0 8px' }}>
                <div style={{ color: c.sub, fontSize: 11.5, textAlign: 'center' }}>
                  <b style={{ fontWeight: 600 }}>{m.text}</b>
                  {m.time ? ` ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0' }}>
                <div style={{ color: c.sub, fontSize: 11.5, textAlign: 'center', maxWidth: 260 }}>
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
                  maxWidth: '74%',
                  marginTop: (g.first ? 7 : 1.5) + (m.reaction ? 12 : 0),
                }}
              >
                <Bubble m={m} g={g} c={c} />
              </Hit>
              {mine && m.id === lastMineId && (m.status === 'delivered' || m.status === 'read') && (
                <div
                  style={{
                    alignSelf: 'flex-end',
                    color: c.sub,
                    fontSize: 11,
                    fontWeight: 500,
                    marginTop: 3,
                    marginRight: 4,
                  }}
                >
                  {m.status === 'read' ? (
                    <>
                      Lu{m.time ? ` à ${m.time}` : ''}
                    </>
                  ) : (
                    'Distribué'
                  )}
                </div>
              )}
            </React.Fragment>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'flex-start', marginTop: 7, position: 'relative' }}>
            <div
              style={{
                background: c.them,
                borderRadius: 20,
                padding: '12px 15px',
              }}
            >
              <TypingDots color={c.sub} size={8} />
            </div>
            <div style={{ position: 'absolute', bottom: -2, left: -2, width: 12, height: 12, borderRadius: '50%', background: c.them }} />
            <div style={{ position: 'absolute', bottom: -8, left: -7, width: 6, height: 6, borderRadius: '50%', background: c.them }} />
          </div>
        )}
      </div>

      {/* Saisie */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 14px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: p.chat.darkMode ? '#1c1c1e' : '#e9e9eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="17" height="17" viewBox="0 0 17 17">
            <path d="M8.5 3v11M3 8.5h11" stroke={c.sub} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <div
          style={{
            flex: 1,
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 20,
            padding: '7px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ color: c.sub, fontSize: 16 }}>iMessage</span>
          <svg width="15" height="20" viewBox="0 0 15 20">
            <rect x="4.5" y="1.5" width="6" height="11" rx="3" fill="none" stroke={c.sub} strokeWidth="1.6" />
            <path d="M1.5 9.5a6 6 0 0 0 12 0M7.5 15.5v3" fill="none" stroke={c.sub} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const imessage: SkinDefinition = {
  id: 'imessage',
  name: 'iMessage',
  category: 'chat',
  brandColor: '#3478F6',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 5 3.6 6.5-.2 1.2-.8 2.4-1.9 3.3 1.8.1 3.5-.5 4.8-1.4 1.1.3 2.3.5 3.5.5 5.5 0 10-3.8 10-8.9S17.5 3 12 3z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#161618' : '#f9f9f9',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#000000' : '#ffffff',
  }),
}

export default imessage
