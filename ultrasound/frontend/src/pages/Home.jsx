import React from 'react'
import UploadForm from '../components/UploadForm'
import Dashboard from '../components/Dashboard'

export default function Home() {
  const [result, setResult] = React.useState(null)
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 opacity-90" />
        <div className="relative p-8 md:p-10 text-white">
          <h2>Pregnancy Care AI</h2>
          <p className="mt-2 max-w-2xl text-white/90">AI-assisted ultrasound analysis to assess fetal condition, growth status, and risk level. Upload an image to get instant insights and visualize trends.</p>
          <div className="mt-4 flex gap-3 text-sm">
            <span className="badge badge-success">TensorFlow CNN</span>
            <span className="badge badge-success">OpenCV Preprocessing</span>
            <span className="badge badge-success">Interactive Charts</span>
          </div>
        </div>
      </section>
      <UploadForm onResult={setResult} />
      <Dashboard result={result} />
    </div>
  )
}
