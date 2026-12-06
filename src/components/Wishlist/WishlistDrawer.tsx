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
          className="relative inline-flex items-center gap-1.5 rounded-full border border-[#d9dfed] bg-white px-3 py-1.5 text-xs font-semibold text-[#07164f] transition hover:border-[#2454ce] hover:bg-[#eef3ff] cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${count > 0 ? 'fill-[#df4775] text-[#df4775]' : 'text-[#07164f]'}`}
          />
          <span className="hidden sm:inline">Wishlist</span>
          {count > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2454ce] px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent className="flex flex-col bg-white text-[#18213c] border-l border-[#e7eaf2]">
        <SheetHeader className="border-b border-[#e7eaf2] pb-4">
          <SheetTitle
            className="text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            My Wishlist ♡
          </SheetTitle>
          <SheetDescription className="text-xs text-[#737d97]">
            Your favourite styles, saved in one place.
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eef3ff] text-[#2454ce]">
              <Heart className="h-7 w-7" />
            </div>
            <p
              className="text-lg font-bold text-[#07164f]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Your wishlist is waiting
            </p>
            <p className="text-xs text-[#737d97]">
              Tap the heart on any style to save it here.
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
          <div className="flex flex-1 flex-col justify-between overflow-hidden">
            <ul className="flex-1 divide-y divide-[#e7eaf2] overflow-y-auto px-4 py-2">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e7eaf2] bg-[#eef3ff]"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt || item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#07164f]">
                        WC
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {item.categoryLabel && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#2454ce]">
                        {item.categoryLabel}
                      </span>
                    )}
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="truncate text-sm font-bold text-[#07164f] hover:text-[#2454ce]"
                    >
                      {item.title}
                    </Link>
                    {typeof item.priceInUSD === 'number' && (
                      <Price
                        amount={item.priceInUSD}
                        className="text-xs font-bold text-[#18213c]"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg border border-[#07164f] px-2.5 py-1.5 text-[11px] font-bold text-[#07164f] transition hover:bg-[#07164f] hover:text-white"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.title} from wishlist`}
                      className="rounded-lg p-1.5 text-[#737d97] transition hover:bg-[#fee2e2] hover:text-[#c43c58] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#e7eaf2] bg-[#eef3ff]/60 p-4">
              <Button
                asChild
                className="w-full rounded-xl bg-[#07164f] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#2454ce]"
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
