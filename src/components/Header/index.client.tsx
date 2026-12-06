'use client'

import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import type { CategoryPortraitItem } from '@/components/Wassaki/CategoryPortraits'
import { WishlistDrawer } from '@/components/Wishlist/WishlistDrawer'
import { useAuth } from '@/providers/Auth'
import { useLoginModal } from '@/providers/LoginModal'
import type { Header } from '@/payload-types'
import { cn } from '@/utilities/cn'
import { SearchIcon, User as UserIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useState } from 'react'

import { MobileMenu } from './MobileMenu'

type Props = {
  header: Header
  categories: CategoryPortraitItem[]
}

function HeaderSearchForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams?.get('q') || '')

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) {
      params.set('q', query.trim())
    }
    const qs = params.toString()
    router.push(qs ? `/shop?${qs}` : '/shop')
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-1 max-w-xs items-center gap-2 rounded-full border border-[#d9dfed] bg-white px-3.5 py-1.5 transition focus-within:border-[#2454ce] focus-within:ring-2 focus-within:ring-[#2454ce]/15"
    >
      <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#737d97]" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search styles..."
        aria-label="Search products"
        className="w-full border-0 bg-transparent text-xs text-[#18213c] placeholder:text-[#737d97] outline-none focus-visible:ring-0"
      />
    </form>
  )
}

export function HeaderClient({ header, categories }: Props) {
  const menu = header.navItems || []
  const pathname = usePathname()
  const { user } = useAuth()
  const { openModal } = useLoginModal()

  return (
    <>
      <div className="bg-[#07164f] px-4 py-2 text-center text-[11px] font-medium tracking-[1.1px] text-white uppercase">
        Wear Wassaki, Wear Elegance · STYLE THAT FEELS LIKE YOU
      </div>

      <header className="sticky top-0 z-30 border-b border-[#e7eaf2] bg-white/95 backdrop-blur shadow-[0_2px_15px_rgba(7,22,79,0.07)]">
        <nav className="container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <div className="block flex-none md:hidden">
              <Suspense fallback={null}>
                <MobileMenu menu={menu} categories={categories} />
              </Suspense>
            </div>

            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg focus-visible:ring-offset-2"
            >
              <div className="relative h-11 w-11 sm:h-13 sm:w-13 shrink-0 overflow-hidden rounded-full border-2 border-[#dce5ff] bg-[#eef3ff]">
                <Image
                  src="/wassaki-logo.webp"
                  alt="Wassaki Collection logo"
                  fill
                  sizes="52px"
                  priority
                  className="object-cover"
                />
              </div>
              <div className="leading-tight">
                <div
                  className="text-base sm:text-lg font-bold tracking-wide text-[#07164f]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  WASSAKI COLLECTION
                </div>
                <div
                  className="text-[10px] sm:text-xs italic text-[#5369a8]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Wear Wassaki Wear Elegance
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#18213c]">
            {menu.map((item) => (
              <CMSLink
                key={item.id}
                {...item.link}
                size="clear"
                appearance="nav"
                className={cn(
                  'relative navLink text-xs font-semibold uppercase tracking-wider text-[#07164f] hover:text-[#2454ce] transition',
                  {
                    active:
                      item.link.url && item.link.url !== '/'
                        ? pathname.includes(item.link.url)
                        : pathname === '/',
                  },
                )}
              />
            ))}

            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.id}`}
                className="text-xs font-semibold uppercase tracking-wider text-[#5369a8] transition hover:text-[#07164f]"
              >
                {cat.title}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto lg:ml-0">
            <div className="hidden md:flex">
              <Suspense fallback={null}>
                <HeaderSearchForm />
              </Suspense>
            </div>

            <WishlistDrawer />

            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>

            {user ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce5ff] bg-[#eef3ff] px-3 py-1.5 text-xs font-semibold text-[#07164f] transition hover:border-[#2454ce]"
                title={user.email}
              >
                <UserIcon className="h-3.5 w-3.5 text-[#2454ce]" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {user.name || 'Account'}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openModal('login')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#07164f] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2454ce] cursor-pointer"
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </nav>

        <div className="border-t border-[#eef3ff] px-4 py-2 md:hidden">
          <Suspense fallback={null}>
            <HeaderSearchForm />
          </Suspense>
        </div>
      </header>
    </>
  )
}
