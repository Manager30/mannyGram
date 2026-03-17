'use client'
import { useRef } from 'react'
import { Paperclip, X, File } from 'lucide-react'

export function FileAttachment({ onFileSelect, file, onClear }: {
  onFileSelect: (file: File) => void
  file: File | null
  onClear: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFileSelect(f) }}
        className="hidden"
      />
      
      {file && (
        <div className="px-4 py-2 bg-white/5 flex items-center gap-2 border-b border-white/10">
          <File size={16} />
          <span className="flex-1 truncate text-sm">{file.name}</span>
          <button onClick={onClear} className="p-1 hover:bg-white/10 rounded">
            <X size={14} />
          </button>
        </div>
      )}
      
      <button
        onClick={() => inputRef.current?.click()}
        className="p-2 hover:bg-white/5 rounded-full transition"
        title="Attach file"
      >
        <Paperclip size={20} />
      </button>
    </>
  )
}