import React from 'react'
import { fetchReports } from '../api'

export default function Reports() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    const run = async () => {
      try {
        const data = await fetchReports()
        setItems(data)
      } catch (e) {
        setError('Failed to load reports. Ensure backend is running.')
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-600">{error}</p>

  return (
    <div className="bg-white rounded shadow overflow-hidden">
      <table className="min-w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left p-2">ID</th>
            <th className="text-left p-2">Image</th>
            <th className="text-left p-2">Fetal Condition</th>
            <th className="text-left p-2">Growth Status</th>
            <th className="text-left p-2">Risk</th>
            <th className="text-left p-2">Created</th>
          </tr>
        </thead>
        <tbody>
          {items.map(r => (
            <tr key={r.id} className="border-t">
              <td className="p-2">{r.id}</td>
              <td className="p-2">
                {r.image && <img src={r.image} alt="ultra" className="h-12 w-12 object-cover rounded" />}
              </td>
              <td className="p-2">{r.fetal_condition}</td>
              <td className="p-2">{r.growth_status}</td>
              <td className={`p-2 ${r.risk_level==='High'?'text-red-600':'text-green-600'}`}>{r.risk_level}</td>
              <td className="p-2">{new Date(r.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="p-4">No reports yet. Upload an image to get started.</p>}
    </div>
  )
}
