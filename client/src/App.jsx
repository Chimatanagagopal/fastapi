import React, { useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import LogsList from './pages/LogsList.jsx'
import StandupForm from './pages/StandupForm.jsx'

const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

function Nav() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  return (
    <nav style={{display:'flex', gap:12, padding:12, borderBottom:'1px solid #ddd'}}>
      <Link to="/">Logs</Link>
      {token ? (
        <>
          <Link to="/new">New Log</Link>
          <button onClick={() => {localStorage.removeItem('token'); navigate('/login')}}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/signup">Signup</Link>
        </>
      )}
    </nav>
  )
}

export default function App() {
  useEffect(()=>{
    document.title = "Standup Logs"
  },[])
  return (
    <div>
      <Nav/>
      <div style={{maxWidth:800, margin:'0 auto', padding:16}}>
        <Routes>
          <Route path="/" element={<LogsList apiBase={apiBase}/>} />
          <Route path="/new" element={<StandupForm apiBase={apiBase}/>} />
          <Route path="/edit/:id" element={<StandupForm apiBase={apiBase} edit/>} />
          <Route path="/login" element={<Login apiBase={apiBase}/>} />
          <Route path="/signup" element={<Signup apiBase={apiBase}/>} />
        </Routes>
      </div>
    </div>
  )
}
