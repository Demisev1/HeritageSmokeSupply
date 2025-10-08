
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export function NavBar(){
  const [email,setEmail] = useState<string | null>(null)
  const [isAdmin,setIsAdmin] = useState(false)
  const nav = useNavigate()

  useEffect(()=>{
    supabase.auth.getUser().then(async ({ data })=> {
      const user = data.user
      setEmail(user?.email ?? null)
      if (user) {
        const { data: roleRow } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        setIsAdmin(roleRow?.role === 'admin')
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, session)=>{
      const u = session?.user
      setEmail(u?.email ?? null)
      if (u) {
        const { data: roleRow } = await supabase.from('profiles').select('role').eq('id', u.id).single()
        setIsAdmin(roleRow?.role === 'admin')
      } else {
        setIsAdmin(false)
      }
    })
    return () => { sub.subscription.unsubscribe() }
  },[])

  async function logout(){
    await supabase.auth.signOut()
    nav('/')
  }

  return (
    <nav className="sticky top-0 z-10 bg-blackish/80 backdrop-blur border-b border-charcoal">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="font-bold text-xl" style={{fontFamily:'Cinzel, ui-serif, Georgia, serif', color:'#C7A347'}}>Heritage Smoke Supply</Link>
        <Link to="/" className="hover:underline">Shop</Link>
        <div className="ml-auto flex items-center gap-3">
          {email && <Link to="/account" className="hover:underline">Account</Link>}
          {isAdmin && <Link to="/admin" className="hover:underline">Admin</Link>}
          {!email ? (
            <>
              <Link to="/login" className="hss-btn">Customer Login</Link>
              <Link to="/admin/login" className="hss-btn">Admin Login</Link>
            </>
          ) : (
            <button onClick={logout} className="hss-btn">Logout</button>
          )}
        </div>
      </div>
    </nav>
  )
}
