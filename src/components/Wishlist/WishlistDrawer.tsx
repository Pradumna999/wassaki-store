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
import { useWishlist } from '@/providers/Wishlist'
import { Heart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

export function WishlistDrawer() {
  const { items, count, removeFromWishlist } = useWishlist()
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const [prevPathname, setPrevPathname] = useState(pathname)

  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setIsOpen(false)
  }

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={`Open wishlist (${count} items)`}
          className="relative inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f4c3a] transition hover:border-[#ea580c] hover:bg-[#fff4ed] cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${count > 0 ? 'fill-[#ea580c] text-[#ea580c]' : 'text-[#0f4c3a]'}`}
          />
          <span className="hidden sm:inline">Wishlist</span>
          {count > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ea580c] px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent className="flex flex-col bg-white text-[#13261f] border-l border-[#dce6e1]">
        <SheetHeader className="border-b border-[#dce6e1] pb-4">
          <SheetTitle
            className="text-xl font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            My Wishlist ♡
          </SheetTitle>
          <SheetDescription className="text-xs text-[#5b7068]">
            Your favourite styles, saved in one place.
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fff4ed] text-[#ea580c]">
              <Heart className="h-7 w-7" />
            </div>
            <p
              className="text-lg font-bold text-[#0f4c3a]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Your wishlist is waiting
            </p>
            <p className="text-xs text-[#5b7068]">
              Tap the heart on any clothing style to save it here.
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
          <div className="flex flex-1 flex-col justify-between overflow-hidden">
            <ul className="flex-1 divide-y divide-[#dce6e1] overflow-y-auto px-4 py-2">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[#dce6e1] bg-[#f2f8f5]"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt || item.title}
                        fill
                        unoptimized={item.imageUrl.startsWith('data:')}
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#0f4c3a]">
                        WC
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {item.categoryLabel && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#ea580c]">
                        {item.categoryLabel}
                      </span>
                    )}
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="truncate text-sm font-bold text-[#0f4c3a] hover:text-[#ea580c]"
                    >
                      {item.title}
                    </Link>
                    {typeof item.priceInUSD === 'number' && (
                      <Price
                        amount={item.priceInUSD}
                        className="text-xs font-bold text-[#13261f]"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg border border-[#0f4c3a] px-2.5 py-1.5 text-[11px] font-bold text-[#0f4c3a] transition hover:bg-[#0f4c3a] hover:text-white"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.title} from wishlist`}
                      className="rounded-lg p-1.5 text-[#5b7068] transition hover:bg-[#fee2e2] hover:text-[#c43c58] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#dce6e1] bg-[#f2f8f5] p-4">
              <Button
                asChild
                className="w-full rounded-xl bg-[#0f4c3a] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ea580c]"
              >
                <Link href="/shop" onClick={() => setIsOpen(false)}>
                  Continue Shopping
                </Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
