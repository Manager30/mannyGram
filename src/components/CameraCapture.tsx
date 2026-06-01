'use client'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Camera as CameraIcon, RotateCw } from 'lucide-react'

export function CameraCapture({ onCapture, onClose }: { onCapture: (file: File) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')

  useEffect(() => {
    let activeStream: MediaStream | null = null

    navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: false })
      .then(s => {
        activeStream = s
        setStream(s)
        if (videoRef.current) videoRef.current.srcObject = s
      })
      .catch(() => {})

    return () => activeStream?.getTracks().forEach(t => t.stop())
  }, [facingMode])

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    canvas.toBlob(blob => {
      if (blob) {
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })
        stream?.getTracks().forEach(t => t.stop())
        onCapture(file)
      }
    }, 'image/jpeg', 0.95)
  }

  return (
    <div className="fixed inset-0 bg-black z-[300]">
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between">
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center">
          <X size={24} className="text-white" />
        </button>
        <button onClick={() => setFacingMode(p => p === 'user' ? 'environment' : 'user')} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center">
          <RotateCw size={20} className="text-white" />
        </button>
      </div>
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      <motion.button whileTap={{ scale: 0.9 }} onClick={capture} className="absolute bottom-8 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full bg-white border-4 border-purple-500 shadow-[0_0_40px_rgba(168,85,247,0.8)]">
        <CameraIcon size={32} className="text-purple-600 mx-auto" />
      </motion.button>
    </div>
  )
}