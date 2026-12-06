'use client'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import type { Category, Media as MediaType, Product, Variant, VariantOption } from '@/payload-types'
import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'
import type { RatingSummary } from '@/utilities/getProductRatings'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Plus, Star } from 'lucide-react'
import NextImage from 'next/image'
import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'

type Props = {
  product: Partial<Product>
  priority?: boolean
  ratingSummary?: RatingSummary
}

type SizeChip = {
  optionId: string
  shortLabel: string
  fullLabel: string
  variant: Variant
  inStock: boolean
}

function shortenSizeLabel(label: string): string {
  const normalized = label.trim().toLowerCase()
  if (normalized === 'small') return 'S'
  if (normalized === 'medium') return 'M'
  if (normalized === 'large') return 'L'
  if (normalized === 'x large' || normalized === 'xlarge' || normalized === 'extra large') {
    return 'XL'
  }
  if (normalized === 'xx large' || normalized === 'xxlarge') return 'XXL'
  if (normalized === 'x small' || normalized === 'xsmall') return 'XS'
  return label
}

export const ProductGridItem: React.FC<Props> = ({ product, priority = false, ratingSummary }) => {
  const { addItem, isLoading } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const variants = useMemo<Variant[]>(() => {
    const docs = product.variants?.docs
    if (!Array.isArray(docs)) return []
    return docs.filter((v): v is Variant => Boolean(v) && typeof v === 'object')
  }, [product.variants?.docs])

  const sizeChips = useMemo<SizeChip[]>(() => {
    if (!product.enableVariants || variants.length === 0) return []

    const chipMap = new Map<string, SizeChip>()

    for (const variant of variants) {
      const options = (variant.options || []).filter(
        (opt): opt is VariantOption => Boolean(opt) && typeof opt === 'object',
      )
      if (!options.length) continue

      const sizeOption =
        options.find((opt) => {
          const vt = opt.variantType
          if (typeof vt === 'object' && vt?.name) {
            return vt.name.toLowerCase() === 'size' || vt.label.toLowerCase() === 'size'
          }
          return /^(xs|s|m|l|xl|xxl|small|medium|large|x large|free size|\d)/i.test(opt.label)
        }) || options[0]

      const optionId = String(sizeOption.id)
      const inStock = typeof variant.inventory === 'number' ? variant.inventory > 0 : true
      const existing = chipMap.get(optionId)

      if (!existing || (!existing.inStock && inStock)) {
        chipMap.set(optionId, {
          optionId,
          shortLabel: shortenSizeLabel(sizeOption.label),
          fullLabel: sizeOption.label,
          variant,
          inStock,
        })
      }
    }

    return Array.from(chipMap.values())
  }, [product.enableVariants, variants])

  const defaultVariant = useMemo<Variant | undefined>(() => {
    if (!variants.length) return undefined
    const firstInStock = variants.find((v) => (v.inventory ?? 1) > 0)
    return firstInStock || variants[0]
  }, [variants])

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(() =>
    defaultVariant ? String(defaultVariant.id) : undefined,
  )

  const activeVariant = useMemo<Variant | undefined>(() => {
    if (!variants.length) return undefined
    return variants.find((v) => String(v.id) === selectedVariantId) || defaultVariant
  }, [variants, selectedVariantId, defaultVariant])

  const activePrice =
    (activeVariant && typeof activeVariant.priceInUSD === 'number'
      ? activeVariant.priceInUSD
      : undefined) ??
    (typeof product.priceInUSD === 'number' ? product.priceInUSD : undefined)

  const highestVariantPrice = useMemo(() => {
    let max = activePrice || 0
    for (const v of variants) {
      if (typeof v.priceInUSD === 'number' && v.priceInUSD > max) {
        max = v.priceInUSD
      }
    }
    return max
  }, [variants, activePrice])

  const explicitCompareAt = product.compareAtPriceInUSD
  const compareAtPrice =
    typeof explicitCompareAt === 'number' && activePrice && explicitCompareAt > activePrice
      ? explicitCompareAt
      : activePrice && highestVariantPrice > activePrice
        ? highestVariantPrice
        : activePrice
          ? Math.round((activePrice * 1.25) / 100) * 100
          : undefined

  const activeImage = useMemo<MediaType | false>(() => {
    const gallery = product.gallery
    if (activeVariant && gallery?.length) {
      const matched = gallery.find((entry) => {
        if (!entry.variantOption) return false
        const optId =
          typeof entry.variantOption === 'object' ? entry.variantOption.id : entry.variantOption
        return activeVariant.options?.some((opt) =>
          typeof opt === 'object' ? opt.id === optId : opt === optId,
        )
      })
      if (matched && typeof matched.image === 'object') {
        return matched.image
      }
    }

    if (gallery?.[0]?.image && typeof gallery[0].image === 'object') {
      return gallery[0].image
    }
    if (product.meta?.image && typeof product.meta.image === 'object') {
      return product.meta.image
    }
    return false
  }, [product.gallery, product.meta?.image, activeVariant])

  const fallbackImageUrl = product.externalImageUrl || null

  const categoryLabel = useMemo(() => {
    const firstCat = product.categories?.[0]
    if (firstCat && typeof firstCat === 'object') {
      return (firstCat as Category).title
    }
    return 'Wassaki Apparel'
  }, [product.categories])

  const productId = product.id ?? product.slug ?? product.title ?? ''
  const wishlisted = isWishlisted(productId)

  const productHref = `/products/${product.slug}${
    activeVariant ? `?variant=${activeVariant.id}` : ''
  }`

  const totalStock = useMemo(() => {
    if (product.enableVariants && variants.length > 0) {
      return variants.reduce((sum, v) => sum + Math.max(0, Number(v.inventory) || 0), 0)
    }
    return Math.max(0, Number(product.inventory) || 0)
  }, [product.enableVariants, product.inventory, variants])

  const isOutOfStock = product.enableVariants
    ? activeVariant
      ? (activeVariant.inventory ?? 0) <= 0
      : true
    : typeof product.inventory === 'number' && product.inventory <= 0

  const handleToggleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist({
      id: productId,
      slug: product.slug || '',
      title: product.title || 'Wassaki Style',
      priceInUSD: activePrice ?? null,
      compareAtPriceInUSD: compareAtPrice ?? null,
      imageUrl: (activeImage && activeImage.url) || fallbackImageUrl,
      imageAlt: (activeImage && activeImage.alt) || product.title || null,
      categoryLabel,
    })
  }

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!product.id || isOutOfStock || isLoading) return

    addItem({
      product: product.id,
      variant: activeVariant?.id ?? undefined,
    }).then(() => {
      toast.success(`Added ${product.title} to bag`)
    })
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[14px] border border-[#dce6e1] bg-white transition hover:border-[#ea580c]/50 hover:shadow-[0_8px_26px_rgba(15,76,58,0.1)]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f2f8f5]">
        <Link href={productHref} className="block h-full w-full">
          {activeImage ? (
            <Media
              className="h-full w-full"
              height={480}
              imgClassName="h-full w-full object-cover transition duration-300 ease-in-out group-hover:scale-105"
              loading={priority ? 'eager' : undefined}
              priority={priority}
              resource={activeImage}
              width={360}
            />
          ) : fallbackImageUrl ? (
            <NextImage
              src={fallbackImageUrl}
              alt={product.title || 'Wassaki clothing item'}
              fill
              unoptimized={fallbackImageUrl.startsWith('data:')}
              sizes="(max-width: 768px) 50vw, 25vw"
              priority={priority}
              loading={priority ? undefined : 'lazy'}
              className="object-cover transition duration-300 ease-in-out group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center bg-[#f2f8f5] text-2xl font-bold italic text-[#0f4c3a]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              WC
            </div>
          )}
        </Link>

        {totalStock <= 0 ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#c43c58] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white shadow-xs">
            Out of Stock
          </span>
        ) : totalStock <= 5 ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#ea580c] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
            Only {totalStock} left
          </span>
        ) : product.occasion ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0f4c3a]/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            {product.occasion}
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            wishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`
          }
          aria-pressed={wishlisted}
          className={cn(
            'heart absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-0 bg-white/95 text-lg shadow-sm transition hover:scale-105 cursor-pointer',
            wishlisted ? 'on text-[#ea580c]' : 'text-[#5b7068]',
          )}
        >
          {wishlisted ? '♥' : '♡'}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#15614a]">
            {categoryLabel}
          </span>
          {ratingSummary && ratingSummary.count > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#fff4ed] px-1.5 py-0.5 text-[10px] font-bold text-[#c2410c]">
              <Star className="h-2.5 w-2.5 fill-[#ea580c] text-[#ea580c]" />
              {ratingSummary.average} ({ratingSummary.count})
            </span>
          )}
        </div>

        <Link href={productHref} className="mt-1 block">
          <h3 className="min-h-[34px] text-[13px] font-bold leading-snug text-[#13261f] line-clamp-2 group-hover:text-[#ea580c]">
            {product.title}
          </h3>
        </Link>

        {product.fabric && (
          <div className="mt-0.5 text-[11px] text-[#5b7068] truncate">{product.fabric}</div>
        )}

        {sizeChips.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Available sizes">
            {sizeChips.map((chip) => {
              const isSelected = activeVariant && String(activeVariant.id) === String(chip.variant.id)
              return (
                <button
                  key={chip.optionId}
                  type="button"
                  disabled={!chip.inStock}
                  onClick={() => setSelectedVariantId(String(chip.variant.id))}
                  title={`${chip.fullLabel}${!chip.inStock ? ' (Out of stock)' : ''}`}
                  className={cn(
                    'rounded-md border px-2 py-0.5 text-[10px] font-bold transition cursor-pointer',
                    isSelected
                      ? 'border-[#0f4c3a] bg-[#0f4c3a] text-white'
                      : 'border-[#cfe0d7] bg-white text-[#0f4c3a] hover:border-[#ea580c] hover:bg-[#fff4ed]',
                    !chip.inStock && 'opacity-40 line-through cursor-not-allowed',
                  )}
                >
                  {chip.shortLabel}
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-2.5 flex items-baseline gap-1.5">
          {typeof activePrice === 'number' && (
            <Price
              as="span"
              amount={activePrice}
              className="text-sm font-bold text-[#0f4c3a]"
            />
          )}
          {typeof compareAtPrice === 'number' && activePrice && compareAtPrice > activePrice && (
            <Price
              as="span"
              amount={compareAtPrice}
              className="old text-[11px] text-[#899690] line-through"
            />
          )}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-3">
          <button
            type="button"
            disabled={isOutOfStock || isLoading || !product.id}
            onClick={handleQuickAdd}
            aria-label={isOutOfStock ? 'Out of stock' : `Add ${product.title} to bag`}
            title={isOutOfStock ? 'Out of stock' : 'Add to bag'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ea580c] text-white transition hover:bg-[#0f4c3a] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>

          <Link
            href={productHref}
            className="flex-1 rounded-[8px] border border-[#0f4c3a] bg-white py-1.5 text-center text-[11px] font-bold tracking-wide text-[#0f4c3a] transition hover:bg-[#f2f8f5]"
          >
            VIEW
          </Link>
        </div>
      </div>
    </article>
  )
}
