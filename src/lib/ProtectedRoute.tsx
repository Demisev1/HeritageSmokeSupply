
import { ReactNode, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function ProtectedRoute({ children, requireAdmin = false }:{ children:ReactNode; requireAdmin?:boolean }){
  const nav = useNavigate()
  const [ok,setOk] = useState<boolean | null>(null)

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { nav(requireAdmin ? '/admin/login' : '/login'); return; }
      if (!requireAdmin) { setOk(true); return; }
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()
      if (error || !data || data.role !== 'admin') { nav('/'); return; }
      setOk(true)
    })()
  }, [nav, requireAdmin])

  if (ok === null) return <div className="p-6">Checking access…</div>
  return <>{ok && children}</>
}
