'use client'
import { useState } from 'react'

export default function LoginPage() {
  const [role, setRole] = useState<'TEACHER'|'STUDENT'|'PARENT'>('TEACHER')
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')

  const login = async () => {
    const res = await fetch('/api/auth/pin/login', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ phone, pin, role })
    })
    if (res.ok) {
      const data = await res.json()
      if (data.role === 'TEACHER') window.location.href = '/teacher'
      if (data.role === 'STUDENT') window.location.href = '/student'
      if (data.role === 'PARENT') window.location.href = '/parent'
    } else {
      alert('Login failed')
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 space-y-3">
      <h2 className="text-xl font-semibold">Login</h2>
      <div className="card space-y-2">
        <label className="text-sm">Role</label>
        <select className="input" value={role} onChange={e=>setRole(e.target.value as any)}>
          <option>TEACHER</option>
          <option>STUDENT</option>
          <option>PARENT</option>
        </select>
        <label className="text-sm">Phone</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="9XXXXXXXXX"/>
        <label className="text-sm">PIN</label>
        <input className="input" value={pin} onChange={e=>setPin(e.target.value)} placeholder="****" type="password"/>
        <button className="btn w-full mt-2" onClick={login}>Sign in</button>
      </div>
    </div>
  )
}
