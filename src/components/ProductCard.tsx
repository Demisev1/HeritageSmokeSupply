
import { Product } from '../types'

export function ProductCard({ product }:{ product: Product }){
  const dollars = (product.price_cents/100).toFixed(2)
  return (
    <div className="hss-card p-3 hover:shadow-lg transition">
      <div className="aspect-square overflow-hidden rounded-xl bg-[#111]">
        {product.image_url ? (
          <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-gray-400">No image</div>
        )}
      </div>
      <div className="mt-3">
        <div className="font-semibold" style={{fontFamily:'Cinzel, ui-serif, Georgia, serif'}}>{product.title}</div>
        <div className="text-sm text-gray-300">{product.description}</div>
        <div className="mt-2 font-bold text-gold">${dollars}</div>
      </div>
    </div>
  )
}
