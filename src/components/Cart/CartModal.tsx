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

      <SheetContent className="flex flex-col border-l border-[#e7eaf2] bg-white text-[#18213c]">
        <SheetHeader className="border-b border-[#e7eaf2] pb-4">
          <SheetTitle
            className="text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Shopping Cart
          </SheetTitle>
          <SheetDescription className="text-xs text-[#737d97]">
            Review your selected items and quantities.
          </SheetDescription>
        </SheetHeader>

        {!cart || cart?.items?.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eef3ff] text-[#2454ce]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <p
              className="text-lg font-bold text-[#07164f]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Your cart is empty
            </p>
            <p className="text-xs text-[#737d97]">
              Explore the collection and add your favourite styles.
            </p>
            <Button
              asChild
              className="mt-2 rounded-full bg-[#07164f] text-white hover:bg-[#2454ce]"
            >
              <Link href="/shop" onClick={() => setIsOpen(false)}>
                Explore Collection
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex grow flex-col justify-between overflow-hidden">
            <ul className="grow divide-y divide-[#e7eaf2] overflow-auto px-4 py-2">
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
                        <div className="relative h-20 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#e7eaf2] bg-[#eef3ff]">
                          {image?.url && (
                            <Image
                              alt={image?.alt || product?.title || ''}
                              className="h-full w-full object-cover"
                              height={94}
                              src={image.url}
                              width={94}
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-center min-w-0">
                          <span className="text-sm font-bold leading-tight text-[#07164f] truncate">
                            {product?.title}
                          </span>
                          {isVariant && variant ? (
                            <p className="mt-1 text-xs text-[#737d97] capitalize">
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
                            className="text-right text-sm font-bold text-[#07164f]"
                          />
                        )}
                        <div className="ml-auto flex h-8 flex-row items-center rounded-lg border border-[#d9dfed] bg-[#eef3ff]/50">
                          <EditItemQuantityButton item={item} type="minus" />
                          <p className="w-6 text-center text-xs font-semibold text-[#07164f]">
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

            <div className="border-t border-[#e7eaf2] bg-[#eef3ff]/60 px-5 py-4">
              <div className="mb-3 space-y-1.5 text-xs text-[#737d97]">
                <div className="flex items-center justify-between">
                  <span>Delivery</span>
                  <span className="font-medium text-[#07164f]">Calculated at dispatch</span>
                </div>
                {typeof cart?.subtotal === 'number' && (
                  <div className="flex items-center justify-between border-t border-[#d9dfed] pt-2.5 text-base font-bold text-[#07164f]">
                    <span>Total</span>
                    <Price amount={cart?.subtotal} className="text-right text-base text-[#07164f]" />
                  </div>
                )}
              </div>

              <Button
                asChild
                className="w-full rounded-xl bg-[#07164f] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#2454ce]"
              >
                <Link href="/checkout" onClick={() => setIsOpen(false)}>
                  Proceed to Buy
                </Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
