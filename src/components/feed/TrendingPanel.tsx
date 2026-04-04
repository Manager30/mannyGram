export default function TrendingPanel() {
  const trends = [
    { tag: '#NextJS', posts: '12.5K' },
    { tag: '#WebDev', posts: '8.2K' },
  ]
  return (
    <aside className="w-80 p-4 bg-white border-l">
      <h2 className="font-bold text-lg mb-4">Trending</h2>
      {trends.map((trend) => (
        <div key={trend.tag} className="p-2 hover:bg-gray-50 rounded">
          <p className="font-semibold">{trend.tag}</p>
          <p className="text-sm text-gray-500">{trend.posts} posts</p>
        </div>
      ))}
    </aside>
  )
}
