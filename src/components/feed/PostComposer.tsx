'use client'
import { useState } from 'react'
import { Camera } from 'lucide-react'
import CameraView from '@/components/CameraView'

export default function PostComposer() {
  const [content, setContent] = useState('')
  const [showCamera, setShowCamera] = useState(false)

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="What's on your mind?" className="w-full p-3 border rounded-lg" rows={3} />
      <div className="flex justify-between items-center mt-2">
        <button onClick={() => setShowCamera(true)} className="p-2 hover:bg-gray-200 rounded-full">
          <Camera size={20} />
        </button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg">Post</button>
      </div>
      {showCamera && <CameraView onClose={() => setShowCamera(false)} />}
    </div>
  )
}
