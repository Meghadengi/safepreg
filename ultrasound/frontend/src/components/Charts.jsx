import React from 'react'
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function Charts({ scores }) {
  const data = scores ? Object.entries(scores).map(([k,v]) => ({ label: k, score: Math.round(v*100) })) : []
  const trend = [
    { week: 20, growth: 50 },
    { week: 24, growth: 60 },
    { week: 28, growth: 70 },
    { week: 32, growth: 80 },
    { week: 36, growth: 85 },
  ]
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Fetal Condition Scores</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <Line type="monotone" dataKey="score" stroke="#2563eb" />
            <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Fetal Growth Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={trend}>
            <Line type="monotone" dataKey="growth" stroke="#16a34a" />
            <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
