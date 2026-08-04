import React from 'react'
import Home from './pages/Home'
import Reports from './pages/Reports'
import DoctorLogin from './pages/DoctorLogin'

export default function App() {
  const [page, setPage] = React.useState('home')
  return (
    <div className="min-h-screen flex flex-col">
      <header className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        <div className="relative max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <h1 className="text-white">Ultrasound & Medical Image Analysis</h1>
          <nav className="flex gap-2">
            <button className={`${page==='home'?'bg-white text-blue-700':'bg-white/20 text-white hover:bg-white/30'} px-4 py-2 rounded-md`} onClick={() => setPage('home')}>Home</button>
            <button className={`${page==='reports'?'bg-white text-blue-700':'bg-white/20 text-white hover:bg-white/30'} px-4 py-2 rounded-md`} onClick={() => setPage('reports')}>Reports</button>
            <button className={`${page==='login'?'bg-white text-blue-700':'bg-white/20 text-white hover:bg-white/30'} px-4 py-2 rounded-md`} onClick={() => setPage('login')}>Doctor Login</button>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto w-full p-4 flex-1">
        {page === 'home' && <Home />}
        {page === 'reports' && <Reports />}
        {page === 'login' && <DoctorLogin onLogin={() => setPage('home')} />}
      </main>
      <footer className="border-t bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 text-sm text-slate-500">© {new Date().getFullYear()} Pregnancy Care AI</div>
      </footer>
    </div>
  )
}
