'use client'

import { CMSLink } from '@/components/Link'
import type { CategoryPortraitItem } from '@/components/Wassaki/CategoryPortraits'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { Header } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { useLoginModal } from '@/providers/LoginModal'
import { MenuIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'

interface Props {
  menu: Header['navItems']
  categories?: CategoryPortraitItem[]
}

export function MobileMenu({ menu, categories = [] }: Props) {
  const { user } = useAuth()
  const { openModal } = useLoginModal()

  const pathname = usePathname()
  const searchParams = useSearchParams()
  const routeKey = `${pathname}?${searchParams.toString()}`
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey)
  const [isOpen, setIsOpen] = useState(false)

  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey)
    setIsOpen(false)
  }

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#dce5ff] bg-[#eef3ff] text-[#07164f] transition-colors hover:border-[#2454ce] cursor-pointer"
      >
        <MenuIcon className="h-4 w-4" />
      </SheetTrigger>

      <SheetContent side="left" className="bg-white px-5 text-[#18213c]">
        <SheetHeader className="border-b border-[#e7eaf2] px-0 pb-4 pt-2 text-left">
          <SheetTitle
            className="text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Wassaki Collection
          </SheetTitle>
          <SheetDescription
            className="text-xs italic text-[#5369a8]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Wear Wassaki Wear Elegance
          </SheetDescription>
        </SheetHeader>

        <div className="py-4">
          {menu?.length ? (
            <ul className="flex w-full flex-col gap-1">
              {menu.map((item) => (
                <li className="py-1.5 text-sm font-semibold text-[#07164f]" key={item.id}>
                  <CMSLink {...item.link} appearance="link" />
                </li>
              ))}
            </ul>
          ) : null}

          {categories.length > 0 && (
            <div className="mt-4 border-t border-[#e7eaf2] pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#737d97]">
                Categories
              </h3>
              <ul className="flex flex-col gap-2">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/shop?category=${cat.id}`}
                      onClick={() => setIsOpen(false)}
                      className="text-sm font-medium text-[#07164f] hover:text-[#2454ce]"
                    >
                      {cat.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-2 border-t border-[#e7eaf2] pt-4">
          {user ? (
            <div>
              <h2
                className="mb-3 text-lg font-bold text-[#07164f]"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                My Account
              </h2>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <Link href="/orders" className="text-[#18213c] hover:text-[#2454ce]">
                    Orders
                  </Link>
                </li>
                <li>
                  <Link href="/account/addresses" className="text-[#18213c] hover:text-[#2454ce]">
                    Addresses
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="text-[#18213c] hover:text-[#2454ce]">
                    Manage account
                  </Link>
                </li>
                <li className="mt-4">
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-[#07164f] text-[#07164f]"
                  >
                    <Link href="/logout">Log out</Link>
                  </Button>
                </li>
              </ul>
            </div>
          ) : (
            <div>
              <h2
                className="mb-3 text-lg font-bold text-[#07164f]"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                My Account
              </h2>
              <div className="flex flex-col gap-2.5">
                <Button
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    openModal('login')
                  }}
                  className="w-full rounded-xl bg-[#07164f] text-white hover:bg-[#2454ce]"
                >
                  Quick Sign In
                </Button>
                <div className="flex gap-2">
                  <Button asChild className="flex-1 border-[#07164f] text-[#07164f]" variant="outline">
                    <Link href="/login">Log in</Link>
                  </Button>
                  <Button asChild className="flex-1 bg-[#eef3ff] text-[#07164f] hover:bg-[#dce5ff]" variant="secondary">
                    <Link href="/create-account">Sign up</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
