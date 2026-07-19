import React from 'react'

// Icônes du studio — jeu minimal, trait 1.8, 24x24.

function I({
  d,
  size = 16,
  fill,
  ...rest
}: {
  d: string
  size?: number
  fill?: boolean
} & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <path d={d} />
    </svg>
  )
}

export const IcPlus = (p: { size?: number }) => <I d="M12 5v14M5 12h14" {...p} />
export const IcTrash = (p: { size?: number }) => (
  <I d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" {...p} />
)
export const IcCopy = (p: { size?: number }) => (
  <I d="M9 9h11v11H9zM5 15H4V4h11v1" {...p} />
)
export const IcUp = (p: { size?: number }) => <I d="M6 14l6-6 6 6" {...p} />
export const IcDown = (p: { size?: number }) => <I d="M6 10l6 6 6-6" {...p} />
export const IcClose = (p: { size?: number }) => <I d="M6 6l12 12M18 6L6 18" {...p} />
export const IcSearch = (p: { size?: number }) => (
  <I d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" {...p} />
)
export const IcDownload = (p: { size?: number }) => (
  <I d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" {...p} />
)
export const IcClipboard = (p: { size?: number }) => (
  <I d="M9 4h6v3H9zM9 4H6v16h12V4h-3" {...p} />
)
export const IcUpload = (p: { size?: number }) => (
  <I d="M12 15V3m0 0L8 7m4-4 4 4M4 17v3h16v-3" {...p} />
)
export const IcReset = (p: { size?: number }) => (
  <I d="M4 10a8 8 0 1 1 2 6M4 10V4m0 6h6" {...p} />
)
export const IcScript = (p: { size?: number }) => (
  <I d="M7 4h13v16H7zM4 7v13h13M10 9h7M10 13h7" {...p} />
)
export const IcClock = (p: { size?: number }) => (
  <I d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3.5 2" {...p} />
)
export const IcSparkle = (p: { size?: number }) => (
  <I d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z" {...p} />
)
export const IcMoon = (p: { size?: number }) => (
  <I d="M20 14A8.5 8.5 0 0 1 10 4a8 8 0 1 0 10 10z" {...p} />
)
export const IcLock = (p: { size?: number }) => (
  <I d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 15v2" {...p} />
)
export const IcFit = (p: { size?: number }) => (
  <I d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" {...p} />
)
export const IcSwap = (p: { size?: number }) => (
  <I d="M7 4v13m0 0-3-3m3 3 3-3M17 20V7m0 0-3 3m3-3 3 3" {...p} />
)
export const IcChevronDown = (p: { size?: number }) => <I d="M6 9l6 6 6-6" {...p} />

/** Poignée de glisser-déposer (6 points). */
export function IcGrip({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      {[6, 12, 18].map((y) => (
        <React.Fragment key={y}>
          <circle cx="9" cy={y} r="1.7" />
          <circle cx="15" cy={y} r="1.7" />
        </React.Fragment>
      ))}
    </svg>
  )
}
