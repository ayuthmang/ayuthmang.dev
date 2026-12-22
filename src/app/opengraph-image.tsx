import { ImageResponse } from 'next/og'
import {
  GAZE_HEADLINE,
  MASCOT_PALETTE,
  MASCOT_POSES,
  MASCOT_PUPILS,
  MASCOT_PUPIL_SIZE,
  spriteSize,
  spriteToPaths,
  type MascotColorKey,
  type MascotPose,
} from '@/components/mascot/mascot.utils'

const TITLE = 'Notes from outside the shell'
const BYLINE = 'Ayuth Mangmesap'
const TILES = ['#f97f95', '#6cc4f5', '#fff6e0', '#ffc247']

export const alt = `${TITLE}. ${BYLINE}'s blog, with Kala the pixel-art frog.`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Only the letters used here, so the download is a few kilobytes. */
async function loadFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@700&text=${encodeURIComponent(text)}`,
    ).then((response) => response.text())
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)
    if (!url) return null
    const font = await fetch(url[1])
    return font.ok ? await font.arrayBuffer() : null
  } catch {
    // The image still renders in the built-in font.
    return null
  }
}

function Sprite({ pose, width }: { pose: MascotPose; width: number }) {
  const rows = MASCOT_POSES[pose]
  const box = spriteSize(rows)

  return (
    <svg
      width={width}
      height={(width * box.height) / box.width}
      viewBox={`0 0 ${box.width} ${box.height}`}
      shapeRendering="crispEdges"
    >
      {spriteToPaths(rows).map(({ key, d }) => (
        <path key={key} fill={MASCOT_PALETTE[key as MascotColorKey]} d={d} />
      ))}
      {pose === 'gaze'
        ? MASCOT_PUPILS.map((pupil) => (
            <rect
              key={pupil.x}
              x={pupil.x + GAZE_HEADLINE.x}
              y={pupil.y + GAZE_HEADLINE.y}
              width={MASCOT_PUPIL_SIZE}
              height={MASCOT_PUPIL_SIZE}
              fill={MASCOT_PALETTE.K}
            />
          ))
        : null}
    </svg>
  )
}

export default async function OpenGraphImage() {
  const font = await loadFont(TITLE + BYLINE)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#211c31',
        color: '#f4efe6',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '64px 72px 0',
        }}
      >
        <div style={{ fontSize: 40 }}>{BYLINE}</div>
        <div
          style={{
            marginTop: 20,
            color: '#ffc247',
            maxWidth: 900,
            fontSize: 104,
            lineHeight: 1.04,
            letterSpacing: -3,
          }}
        >
          {TITLE}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          gap: 32,
          padding: '0 72px 32px 0',
        }}
      >
        <Sprite pose="gaze" width={272} />
        <Sprite pose="emptyShell" width={192} />
      </div>
      <div style={{ position: 'absolute', bottom: 0, display: 'flex' }}>
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            style={{
              width: 120,
              height: 32,
              background: TILES[index % TILES.length],
            }}
          />
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: font
        ? [{ name: 'Bai Jamjuree', data: font, weight: 700, style: 'normal' }]
        : undefined,
    },
  )
}
