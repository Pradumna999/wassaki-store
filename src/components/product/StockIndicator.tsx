'use client'
import type { Product, Variant } from '@/payload-types'
import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'

type Props = {
  product: Product
}

export const StockIndicator: React.FC<Props> = ({ product }) => {
  const searchParams = useSearchParams()

  const variants = useMemo(() => product.variants?.docs || [], [product.variants?.docs])

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')
      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }

      const firstInStock = variants.find(
        (variant) => typeof variant === 'object' && (variant.inventory ?? 0) > 0,
      )
      if (firstInStock && typeof firstInStock === 'object') return firstInStock
      if (typeof variants[0] === 'object') return variants[0]
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const stockQuantity = useMemo(() => {
    if (product.enableVariants) {
      if (selectedVariant) {
        return selectedVariant.inventory ?? 0
      }
    }
    return product.inventory ?? 0
  }, [product.enableVariants, selectedVariant, product.inventory])

  if (stockQuantity <= 0) {
    return (
      <div className="inline-flex items-center rounded-full bg-[#fee2e2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#c43c58]">
        Out of stock
      </div>
    )
  }

  if (stockQuantity <= 5) {
    return (
      <div className="inline-flex items-center rounded-full bg-[#fff4ed] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ea580c]">
        Only {stockQuantity} left in stock
      </div>
    )
  }

  return (
    <div className="inline-flex items-center rounded-full bg-[#f2f8f5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#15614a]">
      In stock · {stockQuantity} units available
    </div>
  )
}
