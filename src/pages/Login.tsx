
import { FormEvent, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Login(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [name,setName] = useState('')
  const [mode,setMode] = useState<'signin'|'signup'>('signin')
  const [msg,setMsg] = useState<string|null>(null)

  async function onSubmit(e:FormEvent){
    e.preventDefault(); setMsg(null)
    try{
      if(mode==='signup'){
        const { data, error } = await supabase.auth.signUp({ email, password })
        if(error) throw error
        // write display_name to profile (will exist via trigger, so update it)
        const userId = data.user?.id
        if (userId) await supabase.from('profiles').update({ display_name: name }).eq('id', userId)
        setMsg('Account created. Check your email to confirm.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if(error) throw error
        window.location.href = '/account'
      }
    }catch(err:any){ setMsg(err.message || 'Auth error') }
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4" style={{color:'#C7A347'}}>Customer Login</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        {mode==='signup' && <input className="hss-input w-full" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} required />}
        <input className="hss-input w-full" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="hss-input w-full" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="hss-btn hss-btn-primary w-full">{mode==='signin'?'Sign In':'Create Account'}</button>
      </form>
      <div className="mt-3 text-sm flex gap-2">
        <button onClick={()=>setMode('signin')} className={mode==='signin'?'underline text-gold':''}>Sign In</button>
        <button onClick={()=>setMode('signup')} className={mode==='signup'?'underline text-gold':''}>Sign Up</button>
      </div>
      {msg && <div className="mt-3 text-sm text-gray-300">{msg}</div>}
    </div>
  )
}
