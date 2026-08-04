import React from 'react'

export default function ResultCard({ result }) {
  if (!result) return null
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3>AI Analysis Result</h3>
        <span className={`badge ${result.Risk_Level==='High'?'badge-danger':'badge-success'}`}>{result.Risk_Level}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-3 rounded border bg-white">
          <div className="text-sm text-gray-500">Fetal Condition</div>
          <div className="text-xl font-semibold">{result.Fetal_Condition}</div>
        </div>
        <div className="p-3 rounded border bg-white">
          <div className="text-sm text-gray-500">Growth Status</div>
          <div className="text-xl font-semibold">{result.Growth_Status}</div>
        </div>
        <div className="p-3 rounded border bg-white">
          <div className="text-sm text-gray-500">Risk Level</div>
          <div className={`text-xl font-semibold ${result.Risk_Level==='High'?'text-red-600':'text-green-600'}`}>{result.Risk_Level}</div>
        </div>
      </div>
      {result.image && (
        <div className="mt-2">
          <img src={result.image} alt="Uploaded" className="max-h-64 rounded shadow-soft" />
        </div>
      )}
    </div>
  )
}
