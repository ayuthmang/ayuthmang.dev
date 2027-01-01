import { describe, test, expect } from 'vitest'
import {
  MASCOT_3D_PARTS,
  MASCOT_3D_SIZE,
  PUPIL_REACH,
  pupilShift,
  turnTowards,
  unwind,
  type MascotBox,
} from '../mascot-3d.model'
import { MASCOT_PALETTE } from '../mascot.utils'

const groups = Object.entries(MASCOT_3D_PARTS)
const allBoxes: MascotBox[] = groups.flatMap(([, boxes]) => [...boxes])

const edges = (box: MascotBox, axis: 0 | 1 | 2) => [
  box.at[axis] - box.size[axis] / 2,
  box.at[axis] + box.size[axis] / 2,
]

describe('the 3D model of Kala', () => {
  test('uses only colors from the sprite palette', () => {
    for (const box of allBoxes) {
      expect(MASCOT_PALETTE).toHaveProperty(box.color)
    }
  })

  test.each(groups)('%s is the same on both sides', (_name, boxes) => {
    const key = (box: MascotBox, flip: 1 | -1) =>
      [
        box.color,
        ...box.size,
        box.at[0] * flip || 0,
        box.at[1],
        box.at[2],
      ].join()

    expect(boxes.map((box) => key(box, -1)).sort()).toEqual(
      boxes.map((box) => key(box, 1)).sort(),
    )
  })

  test('stands on the ground and fits the space the camera frames', () => {
    for (const box of allBoxes) {
      expect(box.size.every((length) => length > 0)).toBe(true)
      expect(edges(box, 1)[0]).toBeGreaterThanOrEqual(0)
      expect(edges(box, 1)[1]).toBeLessThanOrEqual(MASCOT_3D_SIZE.height)
      expect(Math.abs(edges(box, 0)[0])).toBeLessThanOrEqual(
        MASCOT_3D_SIZE.width / 2,
      )
    }
    expect(Math.min(...allBoxes.map((box) => edges(box, 1)[0]))).toBe(0)
  })

  test('the pupils stay inside the whites wherever he looks', () => {
    MASCOT_3D_PARTS.pupils.forEach((pupil, index) => {
      const white = MASCOT_3D_PARTS.eyes[index]
      expect(edges(pupil, 0)[0] - PUPIL_REACH.x).toBeGreaterThanOrEqual(
        edges(white, 0)[0],
      )
      expect(edges(pupil, 0)[1] + PUPIL_REACH.x).toBeLessThanOrEqual(
        edges(white, 0)[1],
      )
      expect(edges(pupil, 1)[0]).toBeGreaterThanOrEqual(edges(white, 1)[0])
      expect(edges(pupil, 1)[1] + PUPIL_REACH.y).toBeLessThanOrEqual(
        edges(white, 1)[1],
      )
    })
  })

  test('closed eyelids cover the whites and the pupils', () => {
    MASCOT_3D_PARTS.eyelids.forEach((lid, index) => {
      const white = MASCOT_3D_PARTS.eyes[index]
      const pupil = MASCOT_3D_PARTS.pupils[index]
      expect(lid.size.slice(0, 2)).toEqual(white.size.slice(0, 2))
      expect(edges(lid, 2)[1]).toBeGreaterThan(edges(pupil, 2)[1])
    })
  })
})

describe('turnTowards', () => {
  test('faces forward when the pointer is on him', () => {
    expect(turnTowards(0, 0)).toEqual({ yaw: 0, pitch: 0 })
  })

  test('turns towards the side the pointer is on', () => {
    expect(turnTowards(100, 0).yaw).toBeGreaterThan(0)
    expect(turnTowards(-100, 0).yaw).toBeLessThan(0)
    expect(turnTowards(0, 100).pitch).toBeGreaterThan(0)
  })

  test('stops turning once the pointer is out of reach', () => {
    expect(turnTowards(5000, -5000)).toEqual(turnTowards(400, -400))
  })
})

describe('pupilShift', () => {
  test('follows the pointer sideways and upwards', () => {
    expect(pupilShift(200, -200)).toEqual({ x: 1, y: 1 })
    expect(pupilShift(-100, -100)).toEqual({ x: -0.5, y: 0.5 })
  })

  test('never looks below the resting position', () => {
    expect(pupilShift(0, 300).y).toBe(0)
  })
})

describe('unwind', () => {
  test('leaves a small turn alone', () => {
    expect(unwind(0.5)).toBeCloseTo(0.5)
    expect(unwind(-0.5)).toBeCloseTo(-0.5)
  })

  test('drops whole turns', () => {
    expect(unwind(Math.PI * 4 + 0.5)).toBeCloseTo(0.5)
    expect(unwind(-Math.PI * 2 - 0.5)).toBeCloseTo(-0.5)
  })

  test('takes the short way back from more than half a turn', () => {
    expect(unwind(Math.PI * 1.5)).toBeCloseTo(-Math.PI * 0.5)
  })
})
