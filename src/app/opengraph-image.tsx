import { ImageResponse } from 'next/og'
import { DEFAULT_OG_IMAGE, SITE_HOST } from '@/constants'

export const alt = DEFAULT_OG_IMAGE.alt
export const size = {
  width: DEFAULT_OG_IMAGE.width,
  height: DEFAULT_OG_IMAGE.height,
}
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(to bottom right, #020617, #0f172a, #1e293b)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '2px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '32px',
            padding: '60px',
            width: '100%',
            height: '100%',
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Sized to fit on one line: at 96px the name wrapped and the
              tagline was drawn on top of its second line. */}
          <div
            style={{
              display: 'flex',
              flexShrink: 0,
              fontSize: '80px',
              fontWeight: 800,
              color: '#f8fafc',
              marginBottom: '28px',
              letterSpacing: '-3px',
              whiteSpace: 'nowrap',
              textShadow: '0 2px 20px rgba(0,0,0,0.5)',
            }}
          >
            AYUTH MANGMESAP
          </div>
          <div
            style={{
              display: 'flex',
              flexShrink: 0,
              fontSize: '40px',
              fontWeight: 500,
              color: '#94a3b8',
              textAlign: 'center',
              lineHeight: 1.4,
              maxWidth: '90%',
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
            }}
          >
            Senior software engineer building APIs and web platforms
          </div>
          <div
            style={{
              display: 'flex',
              flexShrink: 0,
              alignItems: 'center',
              gap: '24px',
              marginTop: '48px',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '28px',
                color: '#38bdf8',
                fontWeight: 600,
                letterSpacing: '2px',
                textTransform: 'uppercase',
              }}
            >
              {SITE_HOST}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
