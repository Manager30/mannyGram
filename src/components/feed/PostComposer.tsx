'use client'
import { useState } from 'react'

export default function PostComposer() {
  const [content, setContent] = useState('')
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="What's on your mind?" className="w-full p-3 border rounded-lg" rows={3} />
      <button className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg">Post</button>
    </div>
  )
}
