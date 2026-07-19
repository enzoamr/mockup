import React, { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { projectSnapshot, useProject, useUi } from '../core/store'
import { getSkin } from '../core/registry'
import { DeviceFrame } from '../device/DeviceFrame'

// ---------------------------------------------------------------------------
// Aperçu central : le téléphone flotte sur le canvas, auto-ajusté à
// l'espace, zoomable, cliquable (clic sur une bulle = sélection). Petite
// transition spring quand on change d'app ou d'OS.
// ---------------------------------------------------------------------------

export function Preview() {
  const store = useProject()
  const p = projectSnapshot(store)
  const exporting = useUi((s) => s.exporting)
  const zoom = useUi((s) => s.zoom)
  const setFitScale = useUi((s) => s.setFitScale)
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
        (c.clientWidth - 40) / n.offsetWidth,
        (c.clientHeight - 40) / n.offsetHeight,
        1.05,
      )
      if (s > 0 && isFinite(s)) {
        setFit(s)
        setFitScale(s)
      }
    }
    update()
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    if (innerRef.current) ro.observe(innerRef.current)
    return () => ro.disconnect()
  }, [p.device.os, p.device.showFrame, setFitScale])

  const skin = getSkin(p.skinId)
  const chrome = skin.chrome(p)
  const scale = fit * zoom

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      onClick={() => select(null)}
      style={{
        background:
          'radial-gradient(1100px 600px at 50% -10%, #f1f2f5 0%, #fafafa 60%)',
        backgroundColor: '#fafafa',
      }}
    >
      {/* Grille de points */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(#dfdfe3 1.2px, transparent 1.2px)',
          backgroundSize: '24px 24px',
          maskImage:
            'radial-gradient(ellipse 80% 75% at 50% 45%, black 30%, transparent 100%)',
        }}
      />
      <div style={{ transform: `scale(${scale})` }}>
        <motion.div
          key={`${p.skinId}-${p.device.os}`}
          initial={{ opacity: 0, scale: 0.965, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.16, duration: 0.5 }}
        >
          <div ref={innerRef}>
            <DeviceFrame p={p} chrome={chrome} exporting={exporting}>
              <skin.View p={p} os={p.device.os} />
            </DeviceFrame>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
