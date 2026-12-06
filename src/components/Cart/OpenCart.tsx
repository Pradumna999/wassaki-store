import { ShoppingBag } from 'lucide-react'
import React from 'react'

export function OpenCartButton({
  className,
  quantity,
  ...rest
}: {
  className?: string
  quantity?: number
}) {
  return (
    <button
      type="button"
      aria-label={`Open cart${quantity ? ` (${quantity} items)` : ''}`}
      className={`relative inline-flex items-center gap-1.5 rounded-full border border-[#d9dfed] bg-white px-3 py-1.5 text-xs font-semibold text-[#07164f] transition hover:border-[#2454ce] hover:bg-[#eef3ff] cursor-pointer ${className || ''}`}
      {...rest}
    >
      <ShoppingBag className="h-4 w-4 text-[#07164f]" />
      <span className="hidden sm:inline">Cart</span>

      {quantity ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#07164f] px-1 text-[10px] font-bold text-white">
          {quantity}
        </span>
      ) : null}
    </button>
  )
}
