import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function LogsList({ apiBase }) {
  const [logs, setLogs] = useState([])
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const fetchLogs = async () => {
    setError(null)
    try {
      const token = localStorage.getItem('token')
      if (!token) { navigate('/login'); return }
      const res = await fetch(`${apiBase}/logs`, {
        headers: {'Authorization': `Bearer ${token}`}
      })
      if (res.status === 401) { navigate('/login'); return }
      const data = await res.json()
      setLogs(data)
    } catch (err) { setError(String(err)) }
  }

  useEffect(()=>{ fetchLogs() },[])

  const del = async (id) => {
    if (!confirm('Delete this log?')) return
    const token = localStorage.getItem('token')
    await fetch(`${apiBase}/logs/${id}`, { method:'DELETE', headers:{'Authorization': `Bearer ${token}`} })
    fetchLogs()
  }

  return (
    <div>
      <h2>My Standup Logs</h2>
      {error && <div style={{color:'crimson'}}>{error}</div>}
      <ul style={{padding:0, listStyle:'none', display:'grid', gap:12}}>
        {logs.map(l => (
          <li key={l.id} style={{border:'1px solid #ddd', padding:12, borderRadius:8}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <strong>Log #{l.id}</strong>
              <div style={{display:'flex', gap:8}}>
                <Link to={`/edit/${l.id}`}>Edit</Link>
                <button onClick={()=>del(l.id)}>Delete</button>
              </div>
            </div>
            <div><b>Yesterday:</b> {l.yesterday}</div>
            <div><b>Today:</b> {l.today}</div>
            {l.blockers && <div><b>Blockers:</b> {l.blockers}</div>}
            <small>Created: {new Date(l.created_at).toLocaleString()}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
