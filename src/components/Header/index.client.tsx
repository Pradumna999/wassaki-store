'use client'

import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import type { CategoryPortraitItem } from '@/components/Wassaki/CategoryPortraits'
import { WishlistDrawer } from '@/components/Wishlist/WishlistDrawer'
import type { Header } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { useLoginModal } from '@/providers/LoginModal'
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
      className="flex flex-1 max-w-xs items-center gap-2 rounded-full border border-[#cfe0d7] bg-[#f2f8f5]/70 px-3.5 py-1.5 transition focus-within:border-[#ea580c] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#ea580c]/15"
    >
      <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#5b7068]" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search kurtas, shirts, kids..."
        aria-label="Search clothing products"
        className="w-full border-0 bg-transparent text-xs text-[#13261f] placeholder:text-[#5b7068] outline-none focus-visible:ring-0"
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
      <div className="bg-[#0f4c3a] px-4 py-2 text-center text-[11px] font-medium tracking-[1.1px] text-white uppercase">
        <span className="text-[#fed7aa] font-bold">Wear Wassaki, Wear Elegance</span> · Clothing for
        Women, Men &amp; Children
      </div>

      <header className="sticky top-0 z-30 border-b border-[#dce6e1] bg-white/95 backdrop-blur shadow-[0_2px_16px_rgba(15,76,58,0.08)]">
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
              <div className="relative h-11 w-11 sm:h-13 sm:w-13 shrink-0 overflow-hidden rounded-full border-2 border-[#ea580c] bg-[#f2f8f5]">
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
                  className="text-base sm:text-lg font-bold tracking-wide text-[#0f4c3a]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  WASSAKI COLLECTION
                </div>
                <div
                  className="text-[10px] sm:text-xs italic text-[#ea580c]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Wear Wassaki · Wear Elegance
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#13261f]">
            {menu.map((item) => (
              <CMSLink
                key={item.id}
                {...item.link}
                size="clear"
                appearance="nav"
                className={cn(
                  'relative navLink text-xs font-semibold uppercase tracking-wider text-[#0f4c3a] hover:text-[#ea580c] transition',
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
                className="text-xs font-bold uppercase tracking-wider text-[#15614a] transition hover:text-[#ea580c]"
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
              <div className="flex items-center gap-1.5">
                {user.roles?.includes('admin') && (
                  <Link
                    href="/admin-studio"
                    className="hidden sm:inline-flex items-center rounded-full bg-[#0f4c3a] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#ea580c]"
                  >
                    Admin Studio
                  </Link>
                )}
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d7] bg-[#f2f8f5] px-3 py-1.5 text-xs font-semibold text-[#0f4c3a] transition hover:border-[#ea580c]"
                  title={user.phone || user.email}
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#ea580c]" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user.name || 'Account'}
                  </span>
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openModal('login')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ea580c] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0f4c3a] cursor-pointer"
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </nav>

        <div className="border-t border-[#f2f8f5] px-4 py-2 md:hidden">
          <Suspense fallback={null}>
            <HeaderSearchForm />
          </Suspense>
        </div>
      </header>
    </>
  )
}
