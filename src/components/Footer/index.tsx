import type { Footer } from '@/payload-types'

import { FooterMenu } from '@/components/Footer/menu'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { getCachedGlobal } from '@/utilities/getGlobals'
import Image from 'next/image'
import Link from 'next/link'
import React, { Suspense } from 'react'

const { COMPANY_NAME, SITE_NAME } = process.env

export async function Footer() {
  const footer: Footer = await getCachedGlobal('footer', 1)()
  const menu = footer.navItems || []
  const currentYear = new Date().getFullYear()
  const copyrightName = COMPANY_NAME || SITE_NAME || 'Wassaki Collection'

  return (
    <footer className="mt-12 bg-[#0f4c3a] text-white">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link className="flex items-center gap-3" href="/">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-[#fb923c] bg-white">
                <Image
                  src="/wassaki-logo.webp"
                  alt="Wassaki Collection logo"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3
                  className="text-lg font-bold text-white"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Wassaki Collection
                </h3>
                <p
                  className="text-xs italic text-[#fed7aa]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Wear Wassaki · Wear Elegance
                </p>
              </div>
            </Link>
            <p className="mt-3 text-xs text-[#d6ebe1]">
              Curated clothing &amp; apparel for Women, Men &amp; Children.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#fb923c]">
              Departments &amp; Links
            </h4>
            <ul className="mb-3 space-y-2 text-xs text-[#d6ebe1]">
              <li>
                <Link href="/shop?category=women" className="hover:text-white hover:underline">
                  Women&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link href="/shop?category=men" className="hover:text-white hover:underline">
                  Men&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link href="/shop?category=children" className="hover:text-white hover:underline">
                  Children&apos;s Clothing
                </Link>
              </li>
            </ul>
            <Suspense fallback={null}>
              <div className="text-xs text-[#d6ebe1] [&_a]:text-[#d6ebe1] [&_a:hover]:text-white [&_ul]:space-y-2">
                <FooterMenu menu={menu} />
              </div>
            </Suspense>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#fb923c]">
              Customer Support · WhatsApp
            </h4>
            <ul className="space-y-2 text-xs text-[#d6ebe1]">
              <li>
                <a
                  href="https://wa.me/917008106496"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline"
                >
                  +91 7008106496
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/919040402850"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline"
                >
                  +91 9040402850
                </a>
              </li>
              <li>
                <Link href="/find-order" className="hover:text-white hover:underline">
                  Track / Find My Order
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-start md:items-end justify-between gap-4">
            <div className="text-left md:text-right">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#fb923c]">
                Shopping Information
              </h4>
              <p className="text-xs text-[#d6ebe1]">
                Shipping · Size Guide · Returns · Privacy
              </p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 px-2 py-0.5 text-xs text-white">
              <ThemeSelector />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 py-5 text-xs text-[#d6ebe1]">
        <div className="container flex flex-col items-center justify-between gap-2 md:flex-row">
          <p>
            &copy; {currentYear} {copyrightName}. All rights reserved.
          </p>
          <p className="italic text-[#fed7aa]" style={{ fontFamily: 'Georgia, serif' }}>
            Wear Wassaki · Wear Elegance
          </p>
        </div>
      </div>
    </footer>
  )
}
