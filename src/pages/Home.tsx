
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Product } from '../types'
import { ProductCard } from '../components/ProductCard'

export default function Home(){
  const [items,setItems] = useState<Product[]>([])

  async function load(){
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending:false })
    if (!error) setItems(data ?? [])
  }
  useEffect(()=>{ load() },[])

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex items-center gap-4 my-6">
        <img src="/logo.png" alt="Heritage Smoke Supply" className="w-20 h-20 object-contain" />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{fontFamily:'Cinzel, ui-serif, Georgia, serif', color:'#C7A347'}}>HERITAGE</h1>
          <div className="text-lg" style={{fontFamily:'Cinzel, ui-serif, Georgia, serif'}}>Smoke Supply</div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  )
}
