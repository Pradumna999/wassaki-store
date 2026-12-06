'use client'

import { Button } from '@/components/ui/button'
import type { Product } from '@/payload-types'

import { createUrl } from '@/utilities/createUrl'
import clsx from 'clsx'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const variants = product.variants?.docs
  const variantTypes = product.variantTypes
  const hasVariants = Boolean(product.enableVariants && variants?.length && variantTypes?.length)

  if (!hasVariants) {
    return null
  }

  return variantTypes?.map((type) => {
    if (!type || typeof type !== 'object') {
      return <React.Fragment key={String(type)} />
    }

    const options = type.options?.docs

    if (!options || !Array.isArray(options) || !options.length) {
      return <React.Fragment key={type.id} />
    }

    return (
      <dl className="mb-4 last:mb-0" key={type.id}>
        <dt className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#0f4c3a]">
          {type.label}
        </dt>
        <dd className="flex flex-wrap gap-2">
          {options?.map((option) => {
            if (!option || typeof option !== 'object') {
              return null
            }

            const optionID = option.id
            const optionKeyLowerCase = type.name

            const optionSearchParams = new URLSearchParams(searchParams.toString())
            optionSearchParams.delete('variant')
            optionSearchParams.delete('image')
            optionSearchParams.set(optionKeyLowerCase, String(optionID))

            const currentOptions = Array.from(optionSearchParams.values())

            let isAvailableForSale = true

            if (variants) {
              const matchingVariant = variants
                .filter((variant) => typeof variant === 'object')
                .find((variant) => {
                  if (!variant.options || !Array.isArray(variant.options)) return false

                  return variant.options.every((variantOption) => {
                    if (typeof variantOption !== 'object')
                      return currentOptions.includes(String(variantOption))

                    return currentOptions.includes(String(variantOption.id))
                  })
                })

              if (matchingVariant) {
                optionSearchParams.set('variant', String(matchingVariant.id))

                if (matchingVariant.inventory && matchingVariant.inventory > 0) {
                  isAvailableForSale = true
                } else {
                  isAvailableForSale = false
                }
              }
            }

            const optionUrl = createUrl(pathname, optionSearchParams)

            const isActive =
              Boolean(isAvailableForSale) &&
              searchParams.get(optionKeyLowerCase) === String(optionID)

            return (
              <Button
                variant="outline"
                aria-disabled={!isAvailableForSale}
                className={clsx(
                  'rounded-lg border px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
                  isActive
                    ? 'border-[#0f4c3a] bg-[#0f4c3a] text-white hover:bg-[#ea580c] hover:text-white'
                    : 'border-[#cfe0d7] bg-white text-[#0f4c3a] hover:border-[#ea580c] hover:bg-[#fff4ed]',
                  !isAvailableForSale && 'opacity-45 line-through',
                )}
                disabled={!isAvailableForSale}
                key={option.id}
                onClick={() => {
                  router.replace(`${optionUrl}`, {
                    scroll: false,
                  })
                }}
                title={`${option.label} ${!isAvailableForSale ? ' (Out of Stock)' : ''}`}
              >
                {option.label}
              </Button>
            )
          })}
        </dd>
      </dl>
    )
  })
}
