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
    <footer className="mt-12 bg-[#07164f] text-white">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link className="flex items-center gap-3" href="/">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-[#8fb4ff] bg-white">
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
                  className="text-xs italic text-[#dce5ff]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Wear Wassaki Wear Elegance.
                </p>
              </div>
            </Link>
            <p className="mt-3 text-xs text-[#dce5ff]/90">
              Fashionably affordable styles curated for every moment.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#9aaef3]">
              Explore
            </h4>
            <Suspense
              fallback={
                <div className="flex flex-col gap-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
                  <div className="h-4 w-28 animate-pulse rounded bg-white/10" />
                </div>
              }
            >
              <div className="text-xs text-[#dce5ff] [&_a]:text-[#dce5ff] [&_a:hover]:text-white [&_ul]:space-y-2">
                <FooterMenu menu={menu} />
              </div>
            </Suspense>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#9aaef3]">
              Customer Support · WhatsApp
            </h4>
            <ul className="space-y-2 text-xs text-[#dce5ff]">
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
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9aaef3]">
                Shopping Information
              </h4>
              <p className="text-xs text-[#dce5ff]">
                Shipping · Returns · Privacy · Terms
              </p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-white">
              <ThemeSelector />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-xs text-[#dce5ff]/85">
        <div className="container flex flex-col items-center justify-between gap-2 md:flex-row">
          <p>
            &copy; {currentYear} {copyrightName}. All rights reserved.
          </p>
          <p className="italic" style={{ fontFamily: 'Georgia, serif' }}>
            Wear Wassaki Wear Elegance
          </p>
        </div>
      </div>
    </footer>
  )
}
