
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Product } from '../types'

export function ProductForm({ editing, onSaved }:{ editing?: Product|null; onSaved: ()=>void }){
  const [title,setTitle] = useState(editing?.title ?? '')
  const [description,setDescription] = useState(editing?.description ?? '')
  const [price,setPrice] = useState(editing ? (editing.price_cents/100).toString() : '')
  const [active,setActive] = useState(editing?.active ?? true)
  const [file,setFile] = useState<File|null>(null)
  const [saving,setSaving] = useState(false)

  useEffect(()=>{ if(editing){
    setTitle(editing.title); setDescription(editing.description ?? '')
    setPrice((editing.price_cents/100).toString()); setActive(editing.active)
  }},[editing])

  async function uploadImage(file:File){
    const ext = file.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: false })
    if (error) throw error
    const { data } = supabase.storage.from('product-images').getPublicUrl(path)
    return data.publicUrl
  }

  async function onSubmit(e:React.FormEvent){
    e.preventDefault(); setSaving(true)
    try {
      let image_url = editing?.image_url ?? null
      if (file) image_url = await uploadImage(file)
      const payload = {
        title,
        description,
        price_cents: Math.round(parseFloat(price||'0')*100),
        image_url,
        active,
      }
      if (editing) {
        const { error } = await supabase.from('products').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('products').insert(payload)
        if (error) throw error
      }
      onSaved()
      setTitle(''); setDescription(''); setPrice(''); setFile(null); setActive(true)
    } catch(err:any){
      alert(err.message || 'Save failed')
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="hss-label">Title</label>
        <input className="hss-input w-full mt-1" value={title} onChange={e=>setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="hss-label">Description</label>
        <textarea className="hss-input w-full mt-1" value={description||''} onChange={e=>setDescription(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="hss-label">Price (USD)</label>
          <input type="number" step="0.01" min="0" className="hss-input w-full mt-1" value={price} onChange={e=>setPrice(e.target.value)} required />
        </div>
        <div className="flex items-end gap-2">
          <input id="active" type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)} />
          <label htmlFor="active">Active</label>
        </div>
      </div>
      <div>
        <label className="hss-label">Image</label>
        <input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
      </div>
      <button disabled={saving} className="hss-btn hss-btn-primary">{saving?'Saving…':'Save Product'}</button>
    </form>
  )
}
