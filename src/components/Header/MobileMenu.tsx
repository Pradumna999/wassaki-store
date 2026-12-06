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
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#cfe0d7] bg-[#f2f8f5] text-[#0f4c3a] transition-colors hover:border-[#ea580c] cursor-pointer"
      >
        <MenuIcon className="h-4 w-4" />
      </SheetTrigger>

      <SheetContent side="left" className="bg-white px-5 text-[#13261f]">
        <SheetHeader className="border-b border-[#dce6e1] px-0 pb-4 pt-2 text-left">
          <SheetTitle
            className="text-xl font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Wassaki Collection
          </SheetTitle>
          <SheetDescription
            className="text-xs italic text-[#ea580c]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Clothing for Women, Men &amp; Children
          </SheetDescription>
        </SheetHeader>

        <div className="py-4">
          {menu?.length ? (
            <ul className="flex w-full flex-col gap-1">
              {menu.map((item) => (
                <li className="py-1.5 text-sm font-semibold text-[#0f4c3a]" key={item.id}>
                  <CMSLink {...item.link} appearance="link" />
                </li>
              ))}
            </ul>
          ) : null}

          {categories.length > 0 && (
            <div className="mt-4 border-t border-[#dce6e1] pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#5b7068]">
                Clothing Departments
              </h3>
              <ul className="flex flex-col gap-2">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/shop?category=${cat.id}`}
                      onClick={() => setIsOpen(false)}
                      className="text-sm font-semibold text-[#0f4c3a] hover:text-[#ea580c]"
                    >
                      {cat.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-2 border-t border-[#dce6e1] pt-4">
          {user ? (
            <div>
              <h2
                className="mb-3 text-lg font-bold text-[#0f4c3a]"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                My Account
              </h2>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <Link href="/orders" className="text-[#13261f] hover:text-[#ea580c]">
                    Orders
                  </Link>
                </li>
                <li>
                  <Link href="/account/addresses" className="text-[#13261f] hover:text-[#ea580c]">
                    Addresses
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="text-[#13261f] hover:text-[#ea580c]">
                    Manage account
                  </Link>
                </li>
                <li className="mt-4">
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-[#0f4c3a] text-[#0f4c3a]"
                  >
                    <Link href="/logout">Log out</Link>
                  </Button>
                </li>
              </ul>
            </div>
          ) : (
            <div>
              <h2
                className="mb-3 text-lg font-bold text-[#0f4c3a]"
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
                  className="w-full rounded-xl bg-[#ea580c] text-white hover:bg-[#0f4c3a]"
                >
                  Sign In (Phone / Email)
                </Button>
                <div className="flex gap-2">
                  <Button asChild className="flex-1 border-[#0f4c3a] text-[#0f4c3a]" variant="outline">
                    <Link href="/login">Log in</Link>
                  </Button>
                  <Button asChild className="flex-1 bg-[#f2f8f5] text-[#0f4c3a] hover:bg-[#dce6e1]" variant="secondary">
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
