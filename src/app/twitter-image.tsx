import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'MannyGram'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a0a 100%)',
        width: '100%', height: '100%',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: 'sans-serif',
      }}>
        <div style={{
          width: 100, height: 100, borderRadius: '50%',
          background: 'linear-gradient(135deg, #9333ea, #ec4899, #f97316)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 24,
        }}>
          <div style={{ color: 'white', fontSize: 44, fontWeight: 900, display: 'flex' }}>M</div>
        </div>
        <div style={{
          fontSize: 64, fontWeight: 900, color: 'white',
          marginBottom: 12, display: 'flex',
        }}>MannyGram</div>
        <div style={{ fontSize: 24, color: 'rgba(255,255,255,0.5)', display: 'flex' }}>
          Share Your World
        </div>
      </div>
    ),
    { ...size }
  )
}