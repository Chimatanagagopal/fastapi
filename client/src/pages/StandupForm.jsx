import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function StandupForm({ apiBase, edit=false }) {
  const { id } = useParams()
  const [yesterday, setYesterday] = useState('')
  const [today, setToday] = useState('')
  const [blockers, setBlockers] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(()=>{
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }
    if (edit && id) {
      fetch(`${apiBase}/logs`, { headers:{'Authorization': `Bearer ${token}`} })
        .then(r=>r.json())
        .then(list => {
          const found = list.find(x=>String(x.id)===String(id))
          if (found) {
            setYesterday(found.yesterday || '')
            setToday(found.today || '')
            setBlockers(found.blockers || '')
          }
        })
    }
  },[])

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const token = localStorage.getItem('token')
      const payload = { yesterday, today, blockers }
      const url = edit ? `${apiBase}/logs/${id}` : `${apiBase}/logs`
      const method = edit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method, headers:{'Content-Type':'application/json','Authorization': `Bearer ${token}`},
        body: JSON.stringify(payload)
      })
      if (!res.ok) {
        const d = await res.json().catch(()=>({detail:'Error'}))
        throw new Error(d.detail || 'Request failed')
      }
      navigate('/')
    } catch (err) { setError(err.message) }
  }

  return (
    <form onSubmit={submit} style={{display:'grid', gap:8}}>
      <h2>{edit ? 'Edit Log' : 'New Standup Log'}</h2>
      {error && <div style={{color:'crimson'}}>{error}</div>}
      <textarea placeholder="What did you do yesterday?" value={yesterday} onChange={e=>setYesterday(e.target.value)} required rows={3}/>
      <textarea placeholder="What will you do today?" value={today} onChange={e=>setToday(e.target.value)} required rows={3}/>
      <textarea placeholder="Any blockers?" value={blockers} onChange={e=>setBlockers(e.target.value)} rows={2}/>
      <button>{edit ? 'Update' : 'Create'}</button>
    </form>
  )
}
