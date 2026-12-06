import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
  title?: string
  subtitle?: string
}

export const WassakiHero: React.FC<Props> = ({
  title = 'Fashionably affordable',
  subtitle = 'Discover elegant looks for every moment.',
}) => {
  return (
    <section
      aria-label="Wassaki Collection featured banner"
      className="relative my-5 flex min-h-[210px] items-center justify-between overflow-hidden rounded-[18px] bg-[linear-gradient(115deg,#081750,#2454ce_60%,#9aaef3)] px-6 py-8 text-white shadow-[0_12px_32px_rgba(7,22,79,0.16)] sm:px-12"
    >
      {/* Decorative rings matching Wassaki template */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-[8%] h-64 w-64 rounded-full border border-white/35 shadow-[0_0_0_15px_rgba(255,255,255,0.05),0_0_0_30px_rgba(255,255,255,0.04)]"
      />

      <div className="relative z-10 max-w-lg">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dce5ff]">
          Wear Wassaki · Wear Elegance
        </p>
        <h1
          className="mb-2.5 text-2xl font-bold leading-tight text-white sm:text-4xl"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          {title}
        </h1>
        <p className="mb-5 text-xs text-[#e5eaff] sm:text-sm">{subtitle}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#07164f] uppercase shadow-sm transition hover:bg-[#eef3ff]"
          >
            Explore Collection
          </Link>
          <Link
            href="/shop?sort=-createdAt"
            className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            New Arrivals
          </Link>
        </div>
      </div>

      <div className="relative z-10 hidden items-center gap-4 sm:flex mr-[4%]">
        <div
          className="select-none text-6xl italic text-white/85 md:text-7xl"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          WC
        </div>
        <div className="relative hidden h-24 w-24 overflow-hidden rounded-full border-2 border-white/60 shadow-lg md:block">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection emblem"
            fill
            sizes="96px"
            priority
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
