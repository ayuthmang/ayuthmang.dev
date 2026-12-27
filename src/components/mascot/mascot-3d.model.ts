import type { MascotColorKey } from './mascot.utils'

/**
 * Kala in three dimensions. He is built from boxes on the same 16-pixel grid
 * as the sprite in `mascot.utils.ts`, so one unit here is one sprite pixel.
 *
 * Axes: x runs left to right and is centred on him, y is up from the ground,
 * and z points out of his face towards the viewer.
 */
export type MascotBox = {
  color: MascotColorKey
  /** Width, height and depth. */
  size: readonly [number, number, number]
  /** Centre of the box. */
  at: readonly [number, number, number]
}

/** How far details such as the eyes and mouth stand out from the surface. */
const RAISED = 0.3
/** z of the front of the head, and of the front of the body below it. */
const FACE = 5.5
const CHEST = 5

/** The same box on his left and on his right. */
function pair(box: MascotBox): MascotBox[] {
  const [x, y, z] = box.at
  return [box, { ...box, at: [-x, y, z] }]
}

/** The parts that never change: body, head, legs and the rims of the eyes. */
export const MASCOT_BODY: readonly MascotBox[] = [
  // Body and belly.
  { color: 'G', size: [14, 3, 10], at: [0, 2.5, 0] },
  { color: 'M', size: [8, 2, RAISED * 2], at: [0, 2, CHEST] },
  { color: 'M', size: [6, 1, RAISED * 2], at: [0, 3.5, CHEST] },
  // Head: wide at the mouth, a step narrower under the eyes.
  { color: 'G', size: [16, 4, 11], at: [0, 6, 0] },
  { color: 'G', size: [14, 1, 10], at: [0, 8.5, 0] },
  // Eye bumps.
  ...pair({ color: 'G', size: [6, 3, 6], at: [4, 10.5, 2] }),
  ...pair({ color: 'G', size: [4, 1, 4], at: [4, 12.5, 2] }),
  // Nostrils.
  ...pair({ color: 'D', size: [0.6, 0.6, RAISED], at: [1, 8.5, CHEST] }),
  // Back legs, folded at his sides, and their feet.
  ...pair({ color: 'G', size: [2.5, 3.5, 7], at: [7.25, 2.75, -0.5] }),
  ...pair({ color: 'G', size: [3, 1, 7], at: [6.5, 0.5, 2.5] }),
  // Front feet.
  ...pair({ color: 'G', size: [3, 1, 3.5], at: [2.5, 0.5, 4.75] }),
]

/** Whites of the eyes. The pupils and eyelids sit on top of these. */
export const MASCOT_EYES: readonly MascotBox[] = pair({
  color: 'W',
  size: [4, 3, RAISED],
  at: [4, 10.5, CHEST + RAISED / 2],
})

/**
 * Pupils at rest: the bottom middle of each eye, as in the sprite. They have
 * one unit of room to each side and one above.
 */
export const MASCOT_PUPILS_3D: readonly MascotBox[] = pair({
  color: 'K',
  size: [2, 2, RAISED],
  at: [4, 10, CHEST + RAISED * 1.5],
})

export const PUPIL_REACH = { x: 1, y: 1 } as const

/** Closed eyelids, shown for the length of a blink. */
export const MASCOT_EYELIDS: readonly MascotBox[] = pair({
  color: 'G',
  size: [4, 3, RAISED * 3],
  at: [4, 10.5, CHEST + RAISED * 1.5],
})

/** The resting mouth: a long line with the corners turned up. */
export const MASCOT_MOUTH: readonly MascotBox[] = [
  { color: 'K', size: [10, 1, RAISED], at: [0, 5.5, FACE] },
  ...pair({ color: 'K', size: [1, 1, RAISED], at: [5.5, 6.5, FACE] }),
]

/** The open mouth, tongue and blush he wears while saying hi. */
export const MASCOT_SMILE: readonly MascotBox[] = [
  { color: 'K', size: [12, 3, RAISED], at: [0, 5.5, FACE] },
  { color: 'P', size: [8, 1.4, RAISED], at: [0, 5, FACE + RAISED] },
  ...pair({ color: 'P', size: [2, 1, RAISED], at: [7, 7.5, FACE] }),
]

export const MASCOT_3D_PARTS = {
  body: MASCOT_BODY,
  eyes: MASCOT_EYES,
  pupils: MASCOT_PUPILS_3D,
  eyelids: MASCOT_EYELIDS,
  mouth: MASCOT_MOUTH,
  smile: MASCOT_SMILE,
} as const

/** The space the whole model takes up, for framing the camera. */
export const MASCOT_3D_SIZE = { width: 17, height: 13, depth: 11.5 } as const

export type Turn = { yaw: number; pitch: number }

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * How far Kala turns to face a pointer that is (`dx`, `dy`) screen pixels
 * away from him. He turns fully once it is `reach` pixels away.
 */
export function turnTowards(dx: number, dy: number, reach = 400): Turn {
  return {
    yaw: clamp(dx / reach, -1, 1) * 0.6,
    pitch: clamp(dy / reach, -1, 1) * 0.25,
  }
}

/** Where the pupils go for the same pointer. They can look up, not down. */
export function pupilShift(dx: number, dy: number, reach = 200) {
  return {
    x: clamp(dx / reach, -1, 1) * PUPIL_REACH.x,
    y: clamp(-dy / reach, 0, 1) * PUPIL_REACH.y,
  }
}

/**
 * Removes whole turns from an angle, so that after being spun round several
 * times he takes the short way back to facing forward.
 */
export function unwind(angle: number): number {
  const turn = Math.PI * 2
  return angle - Math.round(angle / turn) * turn
}
