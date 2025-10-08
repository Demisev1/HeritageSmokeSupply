
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Product } from '../types'
import { ProductForm } from '../components/ProductForm'

export default function AdminDashboard(){
  const [items,setItems] = useState<Product[]>([])
  const [editing,setEditing] = useState<Product|null>(null)

  async function load(){
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending:false })
    setItems(data ?? [])
  }
  useEffect(()=>{ load() },[])

  async function del(id:string){
    if(!confirm('Delete this product?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id)
    if(error) alert(error.message); else load()
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4" style={{color:'#C7A347'}}>Admin Dashboard</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-2" style={{color:'#C7A347'}}>{editing?'Edit':'Add'} Product</h2>
          <ProductForm editing={editing} onSaved={()=>{ setEditing(null); load(); }} />
        </div>
        <div>
          <h2 className="font-semibold mb-2" style={{color:'#C7A347'}}>Products</h2>
          <div className="space-y-2">
            {items.map(p=> (
              <div key={p.id} className="hss-card p-3 flex gap-3 items-center">
                <img src={p.image_url ?? ''} alt="" className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-medium" style={{fontFamily:'Cinzel, ui-serif, Georgia, serif'}}>{p.title}</div>
                  <div className="text-sm text-gray-300">${(p.price_cents/100).toFixed(2)}</div>
                </div>
                <button onClick={()=>setEditing(p)} className="hss-btn">Edit</button>
                <button onClick={()=>del(p.id)} className="hss-btn">Delete</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
