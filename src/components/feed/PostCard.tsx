interface PostCardProps {
  author: string
  content: string
  timestamp: string
  likes?: number
  comments?: number
}

export default function PostCard({ author, content, timestamp, likes = 0, comments = 0 }: PostCardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gray-300" />
        <div>
          <h3 className="font-semibold">{author}</h3>
          <p className="text-sm text-gray-500">{timestamp}</p>
        </div>
      </div>
      <p className="mb-3">{content}</p>
    </div>
  )
}
