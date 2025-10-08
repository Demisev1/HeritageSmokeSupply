
import { FormEvent, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AdminLogin(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [msg,setMsg] = useState<string|null>(null)

  async function onSubmit(e:FormEvent){
    e.preventDefault(); setMsg(null)
    try{
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if(error) throw error
      // verify admin role
      const userId = data.user?.id
      if (userId) {
        const { data: roleRow } = await supabase.from('profiles').select('role').eq('id', userId).single()
        if (roleRow?.role !== 'admin') { setMsg('Not authorized: admin role required'); return }
      }
      window.location.href = '/admin'
    }catch(err:any){ setMsg(err.message || 'Auth error') }
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4" style={{color:'#C7A347'}}>Admin Login</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="hss-input w-full" placeholder="Admin email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="hss-input w-full" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="hss-btn hss-btn-primary w-full">Sign In</button>
      </form>
      {msg && <div className="mt-3 text-sm text-gray-300">{msg}</div>}
    </div>
  )
}
