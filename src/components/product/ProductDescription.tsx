'use client'
import type { Category, Media as MediaType, Product, Variant } from '@/payload-types'

import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import { RichText } from '@/components/RichText'
import { StockIndicator } from '@/components/product/StockIndicator'
import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import { Star } from 'lucide-react'
import React, { Suspense } from 'react'

import { VariantSelector } from './VariantSelector'

export function ProductDescription({
  product,
  ratingAverage,
  ratingCount,
}: {
  product: Product
  ratingAverage?: number
  ratingCount?: number
}) {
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
  const explicitCompareAt = product.compareAtPriceInUSD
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
      : 'Wassaki Apparel'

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
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ea580c]">
            {categoryLabel}
          </span>
          {product.occasion && (
            <span className="rounded-full bg-[#f2f8f5] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f4c3a]">
              {product.occasion}
            </span>
          )}
          {typeof ratingCount === 'number' && ratingCount > 0 && (
            <a
              href="#customer-reviews"
              className="inline-flex items-center gap-1 rounded-full bg-[#fff4ed] px-2.5 py-0.5 text-[11px] font-bold text-[#c2410c]"
            >
              <Star className="h-3 w-3 fill-[#ea580c] text-[#ea580c]" />
              {ratingAverage} ({ratingCount})
            </a>
          )}
        </div>

        <div className="flex items-start justify-between gap-4">
          <h1
            className="text-2xl font-bold text-[#0f4c3a] sm:text-3xl"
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
                imageUrl: firstMedia?.url || product.externalImageUrl || null,
                imageAlt: firstMedia?.alt || product.title,
                categoryLabel,
              })
            }
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={cn(
              'heart flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dce6e1] bg-[#f2f8f5] text-xl transition hover:border-[#ea580c] cursor-pointer',
              wishlisted ? 'on text-[#ea580c]' : 'text-[#5b7068]',
            )}
          >
            {wishlisted ? '♥' : '♡'}
          </button>
        </div>

        <div className="mt-3 flex items-baseline gap-2.5">
          <div className="text-2xl font-extrabold text-[#0f4c3a]">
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
              className="text-sm text-[#899690] line-through"
            />
          )}
        </div>
      </div>

      {product.description ? (
        <div className="border-t border-[#dce6e1] pt-4 text-sm leading-relaxed text-[#5b7068]">
          <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#0f4c3a]">
            Style Notes
          </h3>
          <RichText
            className="prose-sm max-w-none text-[#5b7068]"
            data={product.description}
            enableGutter={false}
          />
        </div>
      ) : null}

      {hasVariants && (
        <div className="border-t border-[#dce6e1] pt-4">
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>
        </div>
      )}

      <div className="border-t border-[#dce6e1] pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <Suspense fallback={null}>
            <StockIndicator product={product} />
          </Suspense>
        </div>

        <Suspense fallback={null}>
          <AddToCart product={product} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-[#dce6e1] pt-4 text-xs text-[#5b7068] sm:grid-cols-2">
        <div className="rounded-xl bg-[#f2f8f5] p-3.5 border border-[#dce6e1]">
          <div className="font-bold text-[#0f4c3a]">Fabric &amp; Craft</div>
          <p className="mt-1">
            {product.fabric || 'Breathable woven apparel inspected for colourfast finish.'}
          </p>
        </div>
        <div className="rounded-xl bg-[#fff4ed] p-3.5 border border-[#fed7aa]">
          <div className="font-bold text-[#c2410c]">Care Instructions</div>
          <p className="mt-1">
            {product.careInstructions || 'Follow the garment care label supplied with the product.'}
          </p>
        </div>
      </div>
    </div>
  )
}
