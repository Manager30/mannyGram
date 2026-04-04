import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'MannyGram — Share Your World'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a0a 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* Background glow */}
        <div style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
        }} />

        {/* Logo circle */}
        <div style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #9333ea, #ec4899, #f97316)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 32,
          boxShadow: '0 0 60px rgba(168,85,247,0.6)',
        }}>
          <div style={{
            color: 'white',
            fontSize: 52,
            fontWeight: 900,
            display: 'flex',
          }}>M</div>
        </div>

        {/* App name */}
        <div style={{
          fontSize: 72,
          fontWeight: 900,
          background: 'linear-gradient(90deg, #c084fc, #f472b6, #fb923c)',
          backgroundClip: 'text',
          color: 'transparent',
          marginBottom: 16,
          display: 'flex',
          WebkitBackgroundClip: 'text',
        }}>
          MannyGram
        </div>

        {/* Tagline */}
        <div style={{
          fontSize: 28,
          color: 'rgba(255,255,255,0.6)',
          fontWeight: 400,
          letterSpacing: 2,
          display: 'flex',
        }}>
          Share Your World
        </div>

        {/* Bottom bar */}
        <div style={{
          position: 'absolute',
          bottom: 40,
          display: 'flex',
          gap: 32,
          alignItems: 'center',
        }}>
          {['Photos', 'Stories', 'Reels', 'Connect'].map((tag) => (
            <div key={tag} style={{
              color: 'rgba(255,255,255,0.3)',
              fontSize: 18,
              display: 'flex',
            }}>• {tag}</div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  )
}