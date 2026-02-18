export default function StoriesBar() {
  return (
    <div className="flex gap-4 p-4 overflow-x-auto border-b bg-white">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 p-1">
            <div className="w-full h-full rounded-full bg-white" />
          </div>
          <span className="text-xs mt-1">User {i}</span>
        </div>
      ))}
    </div>
  )
}
