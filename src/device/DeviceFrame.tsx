import React from 'react'
import type { DeviceState, OS, ProjectState } from '../core/types'
import type { SkinChrome } from '../skins/types'

// ---------------------------------------------------------------------------
// Le téléphone : coque, écran, status bar iOS/Android, Dynamic Island /
// poinçon caméra, barre home. Totalement agnostique du skin affiché —
// il ne connaît que le SkinChrome (couleurs système).
// ---------------------------------------------------------------------------

export const SCREEN = {
  ios: { w: 390, h: 844, safeTop: 59, safeBottom: 30 },
  android: { w: 393, h: 852, safeTop: 40, safeBottom: 26 },
} as const

// --------------------------- Icônes status bar -----------------------------

function CellSignalIOS({ color, bars }: { color: string; bars: number }) {
  return (
    <svg width="19" height="12" viewBox="0 0 19 12">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={i * 5}
          y={9 - i * 3 - 0}
          width="3.4"
          height={3 + i * 3}
          rx="1.1"
          fill={color}
          opacity={i < bars ? 1 : 0.3}
        />
      ))}
    </svg>
  )
}

function WifiIcon({ color, off }: { color: string; off?: boolean }) {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" opacity={off ? 0.3 : 1}>
      <path
        d="M8.5 10.9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
        fill={color}
      />
      <path
        d="M5.6 6.9a4.6 4.6 0 0 1 5.8 0"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M3.3 4.4a7.9 7.9 0 0 1 10.4 0"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

function BatteryIOS({
  color,
  level,
  charging,
  showPercent,
}: {
  color: string
  level: number
  charging: boolean
  showPercent: boolean
}) {
  const fill = Math.max(0.06, Math.min(1, level / 100))
  const low = level <= 20 && !charging
  const fillColor = charging ? '#30d158' : low ? '#ff3b30' : color
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {showPercent && (
        <span style={{ fontSize: 12, fontWeight: 600, color }}>{level} %</span>
      )}
      <svg width="27" height="13" viewBox="0 0 27 13">
        <rect
          x="0.5"
          y="0.5"
          width="23"
          height="12"
          rx="3.8"
          stroke={color}
          opacity="0.4"
          fill="none"
        />
        <rect
          x="2"
          y="2"
          width={20 * fill}
          height="9"
          rx="2.4"
          fill={fillColor}
        />
        <path d="M25 4.5v4a2.2 2.2 0 0 0 0-4z" fill={color} opacity="0.4" />
        {charging && (
          <path
            d="M13.4 2.2 9.6 7h2.6l-1 3.8L15 6h-2.6l1-3.8z"
            fill="#fff"
            stroke="rgba(0,0,0,.35)"
            strokeWidth="0.6"
          />
        )}
      </svg>
    </div>
  )
}

function CellSignalAndroid({ color, bars }: { color: string; bars: number }) {
  // Triangle plein Material : opacité selon le signal.
  return (
    <svg width="15" height="13" viewBox="0 0 15 13">
      <path d="M14 0 0 13h14z" fill={color} opacity="0.35" />
      <path
        d="M14 0 0 13h14z"
        fill={color}
        style={{
          clipPath: `inset(${(4 - bars) * 25}% 0 0 0)`,
        }}
      />
    </svg>
  )
}

function BatteryAndroid({
  color,
  level,
  charging,
  showPercent,
}: {
  color: string
  level: number
  charging: boolean
  showPercent: boolean
}) {
  const h = 8 * Math.max(0.08, Math.min(1, level / 100))
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {showPercent && (
        <span style={{ fontSize: 12.5, fontWeight: 500, color }}>{level}%</span>
      )}
      <svg width="9" height="14" viewBox="0 0 9 14">
        <rect x="3" y="0" width="3" height="2" rx="0.6" fill={color} opacity="0.5" />
        <rect x="0.5" y="1.5" width="8" height="12" rx="1.6" fill={color} opacity="0.35" />
        <rect x="0.5" y={13.5 - h - 1} width="8" height={h + 1} rx="1.2" fill={color} />
        {charging && (
          <path d="M5.6 4.5 3 8h1.6l-.8 2.8L6.6 7H5l.6-2.5z" fill="#0b0d12" />
        )}
      </svg>
    </div>
  )
}

// ------------------------------- Status bars -------------------------------

function StatusBarIOS({ d, chrome }: { d: DeviceState; chrome: SkinChrome }) {
  const color = chrome.statusBarTheme === 'light' ? '#ffffff' : '#000000'
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: SCREEN.ios.safeTop,
        zIndex: 40,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: '17px 28px 0 32px',
      }}
    >
      <div
        style={{
          color,
          fontSize: 16.5,
          fontWeight: 600,
          letterSpacing: -0.3,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
          minWidth: 54,
        }}
      >
        {d.time}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, paddingTop: 3 }}>
        <CellSignalIOS color={color} bars={d.signalBars} />
        {d.wifi ? (
          <WifiIcon color={color} />
        ) : (
          <span style={{ color, fontSize: 11, fontWeight: 600 }}>4G</span>
        )}
        <BatteryIOS
          color={color}
          level={d.batteryLevel}
          charging={d.charging}
          showPercent={d.showBatteryPercent}
        />
      </div>
    </div>
  )
}

function StatusBarAndroid({ d, chrome }: { d: DeviceState; chrome: SkinChrome }) {
  const color = chrome.statusBarTheme === 'light' ? '#ffffff' : '#1b1b1f'
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: SCREEN.android.safeTop,
        zIndex: 40,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '6px 24px 0 28px',
      }}
    >
      <div style={{ color, fontSize: 14.5, fontWeight: 500 }}>{d.time}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {d.wifi && <WifiIcon color={color} />}
        <CellSignalAndroid color={color} bars={d.signalBars} />
        <BatteryAndroid
          color={color}
          level={d.batteryLevel}
          charging={d.charging}
          showPercent={d.showBatteryPercent}
        />
      </div>
    </div>
  )
}

// ------------------------------ Coques ------------------------------------

function IosShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', padding: 4 }}>
      {/* Boutons latéraux */}
      <div style={sideBtn({ left: 1.5, top: 178, height: 26 })} />
      <div style={sideBtn({ left: 1.5, top: 232, height: 58 })} />
      <div style={sideBtn({ left: 1.5, top: 302, height: 58 })} />
      <div style={sideBtn({ right: 1.5, top: 264, height: 88 })} />
      {/* Tranche titane */}
      <div
        style={{
          borderRadius: 66,
          padding: 2.5,
          background:
            'linear-gradient(160deg, #4a4a50 0%, #232327 30%, #3c3c42 60%, #1c1c20 100%)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,.28)',
        }}
      >
        <div style={{ borderRadius: 63.5, padding: 11, background: '#050506' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function AndroidShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', padding: 4 }}>
      <div style={sideBtn({ right: 1.5, top: 200, height: 90 })} />
      <div style={sideBtn({ right: 1.5, top: 306, height: 46 })} />
      <div
        style={{
          borderRadius: 40,
          padding: 2.5,
          background:
            'linear-gradient(160deg, #55565c 0%, #26272b 40%, #45464c 70%, #202126 100%)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,.28)',
        }}
      >
        <div style={{ borderRadius: 37.5, padding: 8, background: '#060607' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function sideBtn(pos: React.CSSProperties): React.CSSProperties {
  return {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
    background: 'linear-gradient(90deg, #3a3a40, #202024)',
    zIndex: 0,
    ...pos,
  }
}

// ------------------------------ Assemblage ---------------------------------

export function DeviceFrame({
  p,
  chrome,
  children,
  exporting,
}: {
  p: ProjectState
  chrome: SkinChrome
  children: React.ReactNode
  exporting: boolean
}) {
  const os: OS = p.device.os
  const S = SCREEN[os]
  const bottomTheme =
    chrome.bottomTheme ?? (isDarkColor(chrome.bottomBg) ? 'light' : 'dark')

  const screen = (
    <div
      className="phone-screen"
      data-os={os}
      data-exporting={exporting}
      style={
        {
          position: 'relative',
          width: S.w,
          height: S.h,
          borderRadius: p.device.showFrame ? (os === 'ios' ? 52 : 30) : os === 'ios' ? 52 : 30,
          overflow: 'hidden',
          background: '#000',
          '--safe-top': `${S.safeTop}px`,
          '--safe-bottom': `${S.safeBottom}px`,
        } as React.CSSProperties
      }
    >
      {/* Fond status bar (peint par-dessous les icônes, sous le contenu du skin
          qui commence à --safe-top ; le header du skin peint généralement
          lui-même cette zone via paddingTop). */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: S.safeTop,
          background: chrome.statusBarBg,
          zIndex: 0,
        }}
      />
      {children}

      {os === 'ios' ? (
        <StatusBarIOS d={p.device} chrome={chrome} />
      ) : (
        <StatusBarAndroid d={p.device} chrome={chrome} />
      )}

      {/* Dynamic Island / poinçon caméra */}
      {os === 'ios' ? (
        <div
          style={{
            position: 'absolute',
            top: 11,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 122,
            height: 36,
            borderRadius: 20,
            background: '#000',
            zIndex: 50,
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 12,
              top: 11,
              width: 13,
              height: 13,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 35% 35%, #1e2a4a 0%, #0a0d18 60%)',
            }}
          />
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 13,
            height: 13,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 35% 35%, #10182e 0%, #050608 65%)',
            zIndex: 50,
          }}
        />
      )}

      {/* Barre home / gestes */}
      <div
        style={{
          position: 'absolute',
          bottom: os === 'ios' ? 8 : 7,
          left: '50%',
          transform: 'translateX(-50%)',
          width: os === 'ios' ? 134 : 104,
          height: os === 'ios' ? 5 : 4,
          borderRadius: 3,
          background:
            bottomTheme === 'light' ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.8)',
          zIndex: 45,
        }}
      />
    </div>
  )

  if (!p.device.showFrame) {
    return (
      <div id="capture-node" style={{ display: 'inline-block' }}>
        {screen}
      </div>
    )
  }

  return (
    <div id="capture-node" style={{ display: 'inline-block' }}>
      {os === 'ios' ? <IosShell>{screen}</IosShell> : <AndroidShell>{screen}</AndroidShell>}
    </div>
  )
}

function isDarkColor(c: string): boolean {
  const m = c.match(/^#([0-9a-f]{6})$/i)
  if (!m) return c.includes('dark') || c.startsWith('#0') || c.startsWith('#1')
  const v = parseInt(m[1], 16)
  const r = (v >> 16) & 255
  const g = (v >> 8) & 255
  const b = v & 255
  return 0.299 * r + 0.587 * g + 0.114 * b < 140
}
