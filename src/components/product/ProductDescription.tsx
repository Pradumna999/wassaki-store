'use client'
import type { Category, Media as MediaType, Product, Variant } from '@/payload-types'

import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import { RichText } from '@/components/RichText'
import { StockIndicator } from '@/components/product/StockIndicator'
import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import React, { Suspense } from 'react'

import { VariantSelector } from './VariantSelector'

export function ProductDescription({ product }: { product: Product }) {
  const { currency } = useCurrency()
  const { isWishlisted, toggleWishlist } = useWishlist()

  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0
  const priceField = `priceIn${currency.code}` as keyof Product
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const variantPriceField = `priceIn${currency.code}` as keyof Variant
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => variant && typeof variant === 'object')
      .sort((a, b) => {
        if (
          typeof a === 'object' &&
          typeof b === 'object' &&
          variantPriceField in a &&
          variantPriceField in b &&
          typeof a[variantPriceField] === 'number' &&
          typeof b[variantPriceField] === 'number'
        ) {
          return a[variantPriceField] - b[variantPriceField]
        }

        return 0
      }) as Variant[]

    const lowestVariant = variantsOrderedByPrice[0]?.[variantPriceField]
    const highestVariant =
      variantsOrderedByPrice[variantsOrderedByPrice.length - 1]?.[variantPriceField]
    if (
      variantsOrderedByPrice &&
      typeof lowestVariant === 'number' &&
      typeof highestVariant === 'number'
    ) {
      lowestAmount = lowestVariant
      highestAmount = highestVariant
    }
  } else if (product[priceField] && typeof product[priceField] === 'number') {
    amount = product[priceField]
  }

  const basePrice = hasVariants ? lowestAmount : amount
  const explicitCompareAt = (product as { compareAtPriceInUSD?: number | null }).compareAtPriceInUSD
  const compareAtPrice =
    typeof explicitCompareAt === 'number' && basePrice && explicitCompareAt > basePrice
      ? explicitCompareAt
      : basePrice
        ? Math.round((basePrice * 1.25) / 100) * 100
        : undefined

  const firstCategory = product.categories?.[0]
  const categoryLabel =
    firstCategory && typeof firstCategory === 'object'
      ? (firstCategory as Category).title
      : 'Wassaki Collection'

  const firstMedia =
    product.gallery?.[0]?.image && typeof product.gallery[0].image === 'object'
      ? (product.gallery[0].image as MediaType)
      : product.meta?.image && typeof product.meta.image === 'object'
        ? (product.meta.image as MediaType)
        : undefined

  const wishlisted = isWishlisted(product.id)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-1.5 text-xs font-bold uppercase tracking-widest text-[#2454ce]">
          {categoryLabel}
        </div>
        <div className="flex items-start justify-between gap-4">
          <h1
            className="text-2xl font-bold text-[#07164f] sm:text-3xl"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {product.title}
          </h1>
          <button
            type="button"
            onClick={() =>
              toggleWishlist({
                id: product.id,
                slug: product.slug,
                title: product.title,
                priceInUSD: basePrice,
                compareAtPriceInUSD: compareAtPrice ?? null,
                imageUrl: firstMedia?.url || null,
                imageAlt: firstMedia?.alt || product.title,
                categoryLabel,
              })
            }
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={cn(
              'heart flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e7eaf2] bg-[#eef3ff]/60 text-xl transition hover:border-[#2454ce] cursor-pointer',
              wishlisted ? 'on text-[#df4775]' : 'text-[#526080]',
            )}
          >
            {wishlisted ? '♥' : '♡'}
          </button>
        </div>

        <div className="mt-3 flex items-baseline gap-2.5">
          <div className="text-2xl font-extrabold text-[#07164f]">
            {hasVariants ? (
              <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
            ) : (
              <Price amount={amount} />
            )}
          </div>
          {typeof compareAtPrice === 'number' && basePrice > 0 && compareAtPrice > basePrice && (
            <Price
              as="span"
              amount={compareAtPrice}
              className="text-sm text-[#8991a5] line-through"
            />
          )}
        </div>
      </div>

      {product.description ? (
        <div className="border-t border-[#e7eaf2] pt-4 text-sm leading-relaxed text-[#59637b]">
          <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#07164f]">
            Product description
          </h3>
          <RichText className="prose-sm max-w-none text-[#59637b]" data={product.description} enableGutter={false} />
        </div>
      ) : null}

      {hasVariants && (
        <div className="border-t border-[#e7eaf2] pt-4">
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>
        </div>
      )}

      <div className="border-t border-[#e7eaf2] pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <Suspense fallback={null}>
            <StockIndicator product={product} />
          </Suspense>
        </div>

        <Suspense fallback={null}>
          <AddToCart product={product} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-[#e7eaf2] pt-4 text-xs text-[#59637b] sm:grid-cols-2">
        <div className="rounded-xl bg-[#eef3ff]/60 p-3">
          <div className="font-bold text-[#07164f]">Wassaki Quality Promise</div>
          <p className="mt-1">Curated tailoring and colourfast finishing inspected before dispatch.</p>
        </div>
        <div className="rounded-xl bg-[#eef3ff]/60 p-3">
          <div className="font-bold text-[#07164f]">Care Instructions</div>
          <p className="mt-1">Follow the garment care label supplied with the product.</p>
        </div>
      </div>
    </div>
  )
}
