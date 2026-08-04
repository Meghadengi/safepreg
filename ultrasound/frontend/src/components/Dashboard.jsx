import React from 'react'
import ResultCard from './ResultCard'
import Charts from './Charts'

export default function Dashboard({ result }) {
  return (
    <div className="space-y-5">
      <ResultCard result={result} />
      <Charts scores={result?.Scores} />
      <div className="card p-5">
        <h3 className="mb-2">Doctor Report Summary</h3>
        <p className="text-sm text-gray-700">This AI-assisted report provides an assessment of fetal condition, growth status, and risk level. Please consult a qualified physician for clinical decisions.</p>
      </div>
    </div>
  )
}
