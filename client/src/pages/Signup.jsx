import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Signup({ apiBase }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await fetch(`${apiBase}/signup`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to signup')
      localStorage.setItem('token', data.access_token)
      navigate('/')
    } catch (err) { setError(err.message) }
  }

  return (
    <form onSubmit={submit} style={{display:'grid', gap:8}}>
      <h2>Signup</h2>
      {error && <div style={{color:'crimson'}}>{error}</div>}
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/>
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
      <button>Create Account</button>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </form>
  )
}
