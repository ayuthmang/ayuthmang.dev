'use client'

import React from 'react'
import { Mascot, type MascotProps } from './mascot'
import {
  MASCOT_PALETTE,
  MASCOT_PUPILS,
  MASCOT_PUPIL_SIZE,
  type GazeOffset,
} from './mascot.utils'
import { usePointerGaze } from './use-pointer-gaze'

export type MascotGazeProps = Omit<MascotProps, 'pose' | 'children' | 'ref'> & {
  /** Where he looks until the pointer first moves. */
  rest?: GazeOffset
}

/** Kala in his idle pose, with eyes that follow the pointer. */
export function MascotGaze({ rest, ...props }: MascotGazeProps) {
  const ref = React.useRef<SVGSVGElement>(null)
  const gaze = usePointerGaze(ref, rest)

  return (
    <Mascot ref={ref} pose="gaze" {...props}>
      {MASCOT_PUPILS.map((pupil) => (
        <rect
          key={pupil.x}
          x={pupil.x + gaze.x}
          y={pupil.y + gaze.y}
          width={MASCOT_PUPIL_SIZE}
          height={MASCOT_PUPIL_SIZE}
          fill={MASCOT_PALETTE.K}
        />
      ))}
    </Mascot>
  )
}

export default MascotGaze
