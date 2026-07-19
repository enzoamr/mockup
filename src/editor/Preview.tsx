import React, { useLayoutEffect, useRef, useState } from 'react'
import { projectSnapshot, useProject, useUi } from '../core/store'
import { getSkin } from '../core/registry'
import { DeviceFrame } from '../device/DeviceFrame'

// ---------------------------------------------------------------------------
// Aperçu central : le téléphone, auto-ajusté à l'espace disponible,
// zoomable, cliquable (clic sur une bulle = sélection dans l'éditeur).
// ---------------------------------------------------------------------------

export function Preview() {
  const store = useProject()
  const p = projectSnapshot(store)
  const exporting = useUi((s) => s.exporting)
  const zoom = useUi((s) => s.zoom)
  const select = useUi((s) => s.select)

  const containerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(0.7)

  useLayoutEffect(() => {
    const update = () => {
      const c = containerRef.current
      const n = innerRef.current
      if (!c || !n) return
      const s = Math.min(
        (c.clientWidth - 32) / n.offsetWidth,
        (c.clientHeight - 32) / n.offsetHeight,
        1.05,
      )
      if (s > 0 && isFinite(s)) setFit(s)
    }
    update()
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    if (innerRef.current) ro.observe(innerRef.current)
    return () => ro.disconnect()
  }, [p.device.os, p.device.showFrame])

  const skin = getSkin(p.skinId)
  const chrome = skin.chrome(p)
  const scale = fit * zoom

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      onClick={() => select(null)}
      style={{
        background: 'var(--canvas)',
        backgroundImage: 'radial-gradient(#dcdce0 1.2px, transparent 1.2px)',
        backgroundSize: '24px 24px',
      }}
    >
      <div style={{ transform: `scale(${scale})` }}>
        <div ref={innerRef}>
          <DeviceFrame p={p} chrome={chrome} exporting={exporting}>
            <skin.View p={p} os={p.device.os} />
          </DeviceFrame>
        </div>
      </div>
    </div>
  )
}
