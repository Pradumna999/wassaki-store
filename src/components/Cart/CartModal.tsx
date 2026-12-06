'use client'

import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { Product, Variant, VariantOption } from '@/payload-types'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useMemo, useState } from 'react'

import { DeleteItemButton } from './DeleteItemButton'
import { EditItemQuantityButton } from './EditItemQuantityButton'
import { OpenCartButton } from './OpenCart'

export function CartModal() {
  const { cart } = useCart()
  const [isOpen, setIsOpen] = useState(false)

  const pathname = usePathname()
  const [prevPathname, setPrevPathname] = useState(pathname)

  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setIsOpen(false)
  }

  const totalQuantity = useMemo(() => {
    if (!cart || !cart.items || !cart.items.length) return undefined
    return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
  }, [cart])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <OpenCartButton quantity={totalQuantity} />
      </SheetTrigger>

      <SheetContent className="flex flex-col border-l border-[#dce6e1] bg-white text-[#13261f]">
        <SheetHeader className="border-b border-[#dce6e1] pb-4">
          <SheetTitle
            className="text-xl font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Shopping Bag
          </SheetTitle>
          <SheetDescription className="text-xs text-[#5b7068]">
            Review your selected clothing items and quantities.
          </SheetDescription>
        </SheetHeader>

        {!cart || cart?.items?.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f2f8f5] text-[#0f4c3a]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <p
              className="text-lg font-bold text-[#0f4c3a]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Your bag is empty
            </p>
            <p className="text-xs text-[#5b7068]">
              Explore Women, Men &amp; Children&apos;s clothing and add your favourite styles.
            </p>
            <Button
              asChild
              className="mt-2 rounded-full bg-[#0f4c3a] text-white hover:bg-[#ea580c]"
            >
              <Link href="/shop" onClick={() => setIsOpen(false)}>
                Explore Apparel
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex grow flex-col justify-between overflow-hidden">
            <ul className="grow divide-y divide-[#dce6e1] overflow-auto px-4 py-2">
              {cart?.items?.map((item, i) => {
                const product = item.product as Product | number | null | undefined
                const variant = item.variant as Variant | number | null | undefined

                if (typeof product !== 'object' || !item || !product || !product.slug)
                  return <React.Fragment key={i} />

                const metaImage =
                  product.meta?.image && typeof product.meta?.image === 'object'
                    ? product.meta.image
                    : undefined

                const firstGalleryImage =
                  typeof product.gallery?.[0]?.image === 'object'
                    ? product.gallery?.[0]?.image
                    : undefined

                let image = firstGalleryImage || metaImage
                let price = product.priceInUSD

                const isVariant = Boolean(variant) && typeof variant === 'object'

                if (isVariant && variant) {
                  price = variant?.priceInUSD

                  const imageVariant = product.gallery?.find((galleryItem) => {
                    if (!galleryItem.variantOption) return false
                    const variantOptionID =
                      typeof galleryItem.variantOption === 'object'
                        ? galleryItem.variantOption.id
                        : galleryItem.variantOption

                    const hasMatch = variant?.options?.some((option: number | VariantOption) => {
                      if (typeof option === 'object') return option.id === variantOptionID
                      return option === variantOptionID
                    })

                    return hasMatch
                  })

                  if (imageVariant && typeof imageVariant.image === 'object') {
                    image = imageVariant.image
                  }
                }

                const imageUrl = image?.url || product.externalImageUrl || null

                return (
                  <li className="flex w-full flex-col" key={item.id || i}>
                    <div className="relative flex w-full flex-row justify-between gap-3 py-4">
                      <div className="absolute z-40 -mt-2 ml-[54px]">
                        <DeleteItemButton item={item} />
                      </div>
                      <Link
                        className="z-30 flex flex-row space-x-3.5 min-w-0 flex-1"
                        href={`/products/${(item.product as Product)?.slug}`}
                        onClick={() => setIsOpen(false)}
                      >
                        <div className="relative h-20 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#dce6e1] bg-[#f2f8f5]">
                          {imageUrl && (
                            <Image
                              alt={image?.alt || product?.title || ''}
                              className="h-full w-full object-cover"
                              height={94}
                              src={imageUrl}
                              unoptimized={imageUrl.startsWith('data:')}
                              width={94}
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-center min-w-0">
                          <span className="text-sm font-bold leading-tight text-[#0f4c3a] truncate">
                            {product?.title}
                          </span>
                          {isVariant && variant ? (
                            <p className="mt-1 text-xs text-[#5b7068] capitalize">
                              {variant.options
                                ?.map((option: number | VariantOption) => {
                                  if (typeof option === 'object') return option.label
                                  return null
                                })
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          ) : null}
                        </div>
                      </Link>

                      <div className="flex h-20 flex-col items-end justify-between shrink-0">
                        {typeof price === 'number' && (
                          <Price
                            amount={price}
                            className="text-right text-sm font-bold text-[#0f4c3a]"
                          />
                        )}
                        <div className="ml-auto flex h-8 flex-row items-center rounded-lg border border-[#cfe0d7] bg-[#f2f8f5]">
                          <EditItemQuantityButton item={item} type="minus" />
                          <p className="w-6 text-center text-xs font-semibold text-[#0f4c3a]">
                            {item.quantity}
                          </p>
                          <EditItemQuantityButton item={item} type="plus" />
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="border-t border-[#dce6e1] bg-[#f2f8f5] px-5 py-4">
              <div className="mb-3 space-y-1.5 text-xs text-[#5b7068]">
                <div className="flex items-center justify-between">
                  <span>Delivery</span>
                  <span className="font-medium text-[#0f4c3a]">Free standard shipping</span>
                </div>
                {typeof cart?.subtotal === 'number' && (
                  <div className="flex items-center justify-between border-t border-[#cfe0d7] pt-2.5 text-base font-bold text-[#0f4c3a]">
                    <span>Total</span>
                    <Price amount={cart?.subtotal} className="text-right text-base text-[#0f4c3a]" />
                  </div>
                )}
              </div>

              <Button
                asChild
                className="w-full rounded-xl bg-[#0f4c3a] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ea580c]"
              >
                <Link href="/checkout" onClick={() => setIsOpen(false)}>
                  Proceed to Checkout
                </Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
