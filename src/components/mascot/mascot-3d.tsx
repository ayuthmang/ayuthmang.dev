'use client'

import React from 'react'
import { cn } from '@/utils'
import { MascotBubble } from './mascot-bubble'
import { MascotBuddy } from './mascot-buddy'
import { MascotGaze } from './mascot-gaze'
import { pupilShift, turnTowards } from './mascot-3d.model'
import type { MascotScene } from './mascot-3d.scene'
import { GREETING_DURATION_MS, useGreeting } from './use-greeting'

/** A press that moves further than this is a drag, not a click. */
const DRAG_THRESHOLD_PX = 6
const RADIANS_PER_PX = 0.012
/** His eyes sit about a quarter of the way down the canvas. */
const EYE_LINE = 0.3

export type Mascot3DProps = {
  /** Width and height in CSS pixels. */
  size?: number
  className?: string
}

/**
 * Kala in 3D: he turns to watch the pointer, spins when dragged, and hops and
 * says hi when clicked. The model only loads once he is on the page; until
 * then, and wherever WebGL is missing, the pixel Kala stands in for him.
 */
export function Mascot3D({ size = 176, className }: Mascot3DProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const sceneRef = React.useRef<MascotScene | null>(null)
  const drag = React.useRef({ pointer: -1, x: 0, moved: 0 })
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'failed'>(
    'loading',
  )
  const { greeting, greet } = useGreeting()

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let scene: MascotScene | null = null
    let inView = false

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => scene?.setActive(inView && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    const resizer = new ResizeObserver(() => scene?.resize())

    const handlePointer = (event: PointerEvent) => {
      // A finger has no hover: without this he would stare at the last tap.
      if (!scene || event.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0) return
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height * EYE_LINE)
      scene.lookAt(turnTowards(dx, dy), pupilShift(dx, dy))
    }
    const handleLeave = () => scene?.lookAt(null)

    import('./mascot-3d.scene')
      .then(({ createMascotScene }) => {
        if (cancelled) return
        scene = createMascotScene(canvas, { reducedMotion: motion.matches })
        sceneRef.current = scene
        observer.observe(canvas)
        resizer.observe(canvas)
        document.addEventListener('visibilitychange', sync)
        window.addEventListener('pointermove', handlePointer, { passive: true })
        document.documentElement.addEventListener('pointerleave', handleLeave)
        setStatus('ready')
      })
      // No WebGL, or the model failed to download: keep the pixel Kala.
      .catch(() => {
        if (!cancelled) setStatus('failed')
      })

    return () => {
      cancelled = true
      observer.disconnect()
      resizer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', handlePointer)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
      scene?.dispose()
      sceneRef.current = null
    }
  }, [])

  if (status === 'failed') {
    return <MascotBuddy className={className} />
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    drag.current = { pointer: event.pointerId, x: event.clientX, moved: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    if (state.pointer !== event.pointerId) return
    const dx = event.clientX - state.x
    state.x = event.clientX
    state.moved += Math.abs(dx)
    if (state.moved > DRAG_THRESHOLD_PX) {
      sceneRef.current?.dragBy(dx * RADIANS_PER_PX)
    }
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (drag.current.pointer !== event.pointerId) return
    drag.current.pointer = -1
    sceneRef.current?.release()
  }

  const handleClick = () => {
    // The click that ends a drag is not a greeting.
    if (drag.current.moved > DRAG_THRESHOLD_PX) return
    greet()
    sceneRef.current?.greet(GREETING_DURATION_MS)
  }

  return (
    <span className={cn('inline-flex flex-col items-center gap-2', className)}>
      <MascotBubble greeting={greeting} />
      <button
        type="button"
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Say hi to Kala"
        // Sideways drags spin him; up and down still scrolls the page.
        className="relative cursor-grab touch-pan-y rounded-md select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 active:cursor-grabbing"
        style={{ width: size, height: size }}
      >
        {status === 'loading' ? (
          <span className="absolute inset-0 flex items-center justify-center">
            <MascotStandIn size={size} />
          </span>
        ) : null}
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn(
            'block size-full transition-opacity duration-300',
            status === 'ready' ? 'opacity-100' : 'opacity-0',
          )}
        />
      </button>
    </span>
  )
}

/** The pixel Kala, at a whole multiple of his 16 pixels, while the model loads. */
function MascotStandIn({ size }: { size: number }) {
  const width = Math.max(32, Math.floor((size * 0.6) / 16) * 16)
  return <MascotGaze size={width} />
}

export default Mascot3D
