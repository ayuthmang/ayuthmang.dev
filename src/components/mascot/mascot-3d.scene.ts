import {
  BoxGeometry,
  CircleGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import {
  MASCOT_3D_PARTS,
  MASCOT_3D_SIZE,
  unwind,
  type MascotBox,
  type Turn,
} from './mascot-3d.model'
import { MASCOT_PALETTE, type MascotColorKey } from './mascot.utils'

const HOP_MS = 500
const HOP_HEIGHT = 4
const BLINK_MS = 130
/** The slight turn he rests in, so that his depth shows before anyone moves. */
const REST_TURN: Turn = { yaw: -0.45, pitch: 0 }
const REST_PUPILS = { x: 0, y: 0 }

export type MascotSceneOptions = {
  /** Skip the breathing, blinking and hopping. Dragging still turns him. */
  reducedMotion: boolean
}

export type MascotScene = {
  /** Face the pointer, or go back to resting when given nothing. */
  lookAt(turn: Turn | null, pupils?: { x: number; y: number }): void
  /** Spin him by `radians` while he is being dragged. */
  dragBy(radians: number): void
  /** Let go: he turns back to face forward. */
  release(): void
  /** Hop and smile for `ms` milliseconds. */
  greet(ms: number): void
  /** Draw only while he can be seen. */
  setActive(active: boolean): void
  resize(): void
  dispose(): void
}

/**
 * Draws Kala on `canvas`. Throws when the browser cannot give us WebGL, and
 * the caller falls back to the pixel sprite.
 */
export function createMascotScene(
  canvas: HTMLCanvasElement,
  { reducedMotion }: MascotSceneOptions,
): MascotScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  scene.add(new HemisphereLight(0xffffff, 0x4a6b4a, 1.9))
  const sun = new DirectionalLight(0xffffff, 2.2)
  sun.position.set(8, 16, 12)
  scene.add(sun)

  // A long lens from slightly above: little distortion, and his back shows.
  const camera = new PerspectiveCamera(26, 1, 1, 200)
  camera.position.set(0, 17, 54)
  camera.lookAt(0, MASCOT_3D_SIZE.height / 2 - 0.5, 0)

  // Every part is the same unit cube, stretched; one material per color.
  const cube = new BoxGeometry(1, 1, 1)
  const materials = new Map<MascotColorKey, MeshLambertMaterial>()
  const materialFor = (color: MascotColorKey) => {
    let material = materials.get(color)
    if (!material) {
      material = new MeshLambertMaterial({ color: MASCOT_PALETTE[color] })
      materials.set(color, material)
    }
    return material
  }
  const build = (boxes: readonly MascotBox[]) => {
    const group = new Group()
    for (const box of boxes) {
      const mesh = new Mesh(cube, materialFor(box.color))
      mesh.scale.set(...box.size)
      mesh.position.set(...box.at)
      group.add(mesh)
    }
    return group
  }

  const kala = new Group()
  const pupils = build(MASCOT_3D_PARTS.pupils)
  const eyelids = build(MASCOT_3D_PARTS.eyelids)
  const mouth = build(MASCOT_3D_PARTS.mouth)
  const smile = build(MASCOT_3D_PARTS.smile)
  eyelids.visible = false
  smile.visible = false
  kala.add(
    build(MASCOT_3D_PARTS.body),
    build(MASCOT_3D_PARTS.eyes),
    pupils,
    eyelids,
    mouth,
    smile,
  )
  scene.add(kala)

  const shadowGeometry = new CircleGeometry(MASCOT_3D_SIZE.width / 2, 32)
  const shadowMaterial = new MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  })
  const shadow = new Mesh(shadowGeometry, shadowMaterial)
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.set(1, 0.7, 1)
  shadow.position.y = 0.01
  scene.add(shadow)

  let target: Turn = REST_TURN
  let pupilTarget = REST_PUPILS
  let spin = 0
  let dragging = false
  let greetUntil = 0
  let hopStart = -Infinity
  let nextBlink = performance.now() + 2500
  let frame = 0
  let active = false
  let last = performance.now()

  kala.rotation.y = REST_TURN.yaw

  const draw = (now: number) => {
    frame = active ? requestAnimationFrame(draw) : 0
    // Ease by time passed, not by frame, so it feels the same at any rate.
    const ease = 1 - Math.exp(-(now - last) / 110)
    last = now

    if (!dragging) spin += (0 - spin) * ease
    const yaw = dragging ? spin : target.yaw + spin
    kala.rotation.y += (yaw - kala.rotation.y) * (dragging ? 1 : ease)
    kala.rotation.x += (target.pitch - kala.rotation.x) * ease
    pupils.position.x += (pupilTarget.x - pupils.position.x) * ease
    pupils.position.y += (pupilTarget.y - pupils.position.y) * ease

    const greeting = now < greetUntil
    smile.visible = greeting
    mouth.visible = !greeting

    let height = 0
    let stretch = 1
    if (!reducedMotion) {
      const hop = (now - hopStart) / HOP_MS
      if (hop >= 0 && hop < 1) {
        height = Math.sin(hop * Math.PI) * HOP_HEIGHT
        stretch = 1 + Math.sin(hop * Math.PI * 2) * 0.08
      } else {
        // Breathing.
        stretch = 1 + Math.sin(now / 700) * 0.012
      }
      if (now > nextBlink + BLINK_MS) {
        nextBlink = now + 2200 + Math.random() * 3500
      }
      eyelids.visible = now > nextBlink && !greeting
    }
    kala.position.y = height
    kala.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
    const lift = height / HOP_HEIGHT
    shadow.scale.set(1 - lift * 0.3, 0.7 * (1 - lift * 0.3), 1)
    shadowMaterial.opacity = 0.16 * (1 - lift * 0.5)

    renderer.render(scene, camera)
  }

  const resize = () => {
    const { clientWidth, clientHeight } = canvas
    if (clientWidth === 0 || clientHeight === 0) return
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    if (!frame) draw(performance.now())
  }
  resize()

  return {
    lookAt(turn, shift) {
      target = turn ?? REST_TURN
      pupilTarget = (turn && shift) || REST_PUPILS
    },
    dragBy(radians) {
      if (!dragging) {
        // Carry on from where he is facing, so he does not jump.
        dragging = true
        spin = kala.rotation.y
      }
      spin += radians
    },
    release() {
      if (!dragging) return
      dragging = false
      spin = unwind(spin - target.yaw)
      kala.rotation.y = spin + target.yaw
    },
    greet(ms) {
      const now = performance.now()
      greetUntil = now + ms
      hopStart = now
    },
    setActive(next) {
      if (active === next) return
      active = next
      if (active && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    },
    resize,
    dispose() {
      active = false
      cancelAnimationFrame(frame)
      cube.dispose()
      shadowGeometry.dispose()
      shadowMaterial.dispose()
      materials.forEach((material) => material.dispose())
      renderer.dispose()
    },
  }
}
