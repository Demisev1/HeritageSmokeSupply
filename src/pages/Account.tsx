
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Account(){
  const [email,setEmail] = useState<string>('')
  const [name,setName] = useState<string>('')
  const [saving,setSaving] = useState(false)

  useEffect(()=>{
    (async()=>{
      const { data: { user } } = await supabase.auth.getUser()
      setEmail(user?.email ?? '')
      if (user) {
        const { data } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()
        setName(data?.display_name ?? '')
      }
    })()
  },[])

  async function save(){
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) { await supabase.from('profiles').update({ display_name: name }).eq('id', user.id) }
    setSaving(false)
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2" style={{color:'#C7A347'}}>My Account</h1>
      <div className="space-y-3">
        <div>Email: {email}</div>
        <div>
          <div className="hss-label">Full name</div>
          <input className="hss-input" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <button onClick={save} className="hss-btn hss-btn-primary" disabled={saving}>{saving?'Saving…':'Save'}</button>
      </div>
    </div>
  )
}
