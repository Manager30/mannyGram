'use client'
import { useState, useRef, useCallback } from 'react'
import Webcam from 'react-webcam'
import { Camera, X, RefreshCw, Zap, Video, Image as ImageIcon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface CameraViewProps {
  onClose: () => void
  onCapture?: (file: File) => void
}

export default function CameraView({ onClose, onCapture }: CameraViewProps) {
  const webcamRef = useRef<Webcam>(null)
  const [isFront, setIsFront] = useState(true)
  const [flash, setFlash] = useState(false)
  const [mode, setMode] = useState<'image' | 'video'>('image')
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([])

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (imageSrc) {
      // Convert base64 to File
      fetch(imageSrc)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "capture.jpg", { type: "image/jpeg" })
          onCapture?.(file)
          onClose()
        })
    }
  }, [webcamRef, onCapture, onClose])

  const handleDataAvailable = useCallback(
    ({ data }: BlobEvent) => {
      if (data.size > 0) {
        setRecordedChunks((prev) => prev.concat(data))
      }
    },
    [setRecordedChunks]
  )

  const handleStartCaptureClick = useCallback(() => {
    setIsRecording(true)
    if (webcamRef.current?.stream) {
      mediaRecorderRef.current = new MediaRecorder(webcamRef.current.stream, {
        mimeType: "video/webm"
      })
      mediaRecorderRef.current.addEventListener(
        "dataavailable",
        handleDataAvailable
      )
      mediaRecorderRef.current.start()
    }
  }, [webcamRef, setIsRecording, handleDataAvailable])

  const handleStopCaptureClick = useCallback(() => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }, [mediaRecorderRef, setIsRecording])

  const handleDownload = useCallback(() => {
    if (recordedChunks.length) {
      const blob = new Blob(recordedChunks, {
        type: "video/webm"
      })
      const file = new File([blob], "capture.webm", { type: "video/webm" })
      onCapture?.(file)
      setRecordedChunks([])
      onClose()
    }
  }, [recordedChunks, onCapture, onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1100] bg-black flex flex-col"
    >
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/60 to-transparent">
        <button onClick={onClose} className="p-3 bg-white/10 backdrop-blur-xl rounded-full text-white hover:bg-white/20 transition-all">
          <X size={24} />
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => setFlash(!flash)}
            className={`p-3 rounded-full transition-all ${flash ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white'}`}
          >
            <Zap size={24} fill={flash ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => setIsFront(!isFront)}
            className="p-3 bg-white/10 backdrop-blur-xl rounded-full text-white hover:bg-white/20 transition-all"
          >
            <RefreshCw size={24} />
          </button>
        </div>
      </div>

      {/* Camera Feed */}
      <div className="flex-1 relative">
        <Webcam
          audio={mode === 'video'}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{
            facingMode: isFront ? "user" : "environment"
          }}
          className="w-full h-full object-cover"
        />
        {flash && <div className="absolute inset-0 bg-white/10 pointer-events-none" />}
      </div>

      {/* Bottom Controls */}
      <div className="p-8 bg-gradient-to-t from-black to-transparent flex flex-col items-center gap-8">
        <div className="flex gap-8 text-sm font-bold">
          <button
            onClick={() => setMode('image')}
            className={`transition-all ${mode === 'image' ? 'text-white scale-110' : 'text-white/40'}`}
          >
            PHOTO
          </button>
          <button
            onClick={() => setMode('video')}
            className={`transition-all ${mode === 'video' ? 'text-white scale-110' : 'text-white/40'}`}
          >
            VIDEO
          </button>
        </div>

        <div className="flex items-center gap-12">
          <div className="w-12 h-12 rounded-xl border-2 border-white/20 overflow-hidden bg-zinc-800" />
          
          <button
            onClick={mode === 'image' ? capture : (isRecording ? handleStopCaptureClick : handleStartCaptureClick)}
            className="group relative"
          >
            <div className={`absolute -inset-2 rounded-full border-4 border-white transition-all duration-300 ${isRecording ? 'scale-110 opacity-100' : 'scale-100 opacity-60'}`} />
            <div className={`w-20 h-20 rounded-full bg-white transition-all duration-300 ${isRecording ? 'scale-75 rounded-xl bg-red-500' : 'scale-100'}`} />
          </button>

          <button onClick={onClose} className="w-12 h-12 flex items-center justify-center text-white/60 hover:text-white transition-colors">
            <ImageIcon size={28} />
          </button>
        </div>
      </div>

      {recordedChunks.length > 0 && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2">
          <button
            onClick={handleDownload}
            className="px-8 py-3 bg-green-500 text-white rounded-full font-bold shadow-xl shadow-green-500/20"
          >
            Use Video
          </button>
        </div>
      )}
    </motion.div>
  )
}
