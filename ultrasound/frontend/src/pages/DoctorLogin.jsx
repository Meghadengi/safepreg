import React from 'react'

export default function DoctorLogin({ onLogin }) {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState('')

  const handle = (e) => {
    e.preventDefault()
    if (email && password) onLogin?.()
    else setError('Enter credentials')
  }

  return (
    <form onSubmit={handle} className="max-w-md mx-auto bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Doctor Login</h2>
      <input className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
      <input className="w-full border rounded px-3 py-2" type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Login</button>
    </form>
  )
}
