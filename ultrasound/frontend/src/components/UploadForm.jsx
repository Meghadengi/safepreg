import React from 'react'
import { uploadImage } from '../api'

export default function UploadForm({ onResult }) {
  const [file, setFile] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) return
    setLoading(true)
    try {
      const result = await uploadImage(file)
      onResult?.(result)
    } catch (err) {
      setError('Upload or prediction failed. Ensure backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Upload ultrasound image</label>
        <input type="file" accept="image/*" onChange={(e)=> setFile(e.target.files?.[0]||null)} />
        <p className="text-xs text-slate-500 mt-1">Accepted: PNG, JPG, JPEG</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={!file || loading}>
          {loading ? 'Analyzing...' : 'Upload & Analyze'}
        </button>
        {file && <span className="text-sm text-slate-600">Selected: {file.name}</span>}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  )
}
