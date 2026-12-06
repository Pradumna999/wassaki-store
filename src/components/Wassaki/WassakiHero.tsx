import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
  title?: string
  subtitle?: string
}

export const WassakiHero: React.FC<Props> = ({
  title = 'Elevated Clothing for Every Moment',
  subtitle = 'Curated ethnic, festive, and everyday apparel crafted for Women, Men & Children.',
}) => {
  return (
    <section
      aria-label="Wassaki Collection featured clothing banner"
      className="relative my-5 flex min-h-[250px] items-center justify-between overflow-hidden rounded-[22px] bg-[linear-gradient(122deg,#0a3629_0%,#145c46_54%,#e8631a_100%)] px-6 py-9 text-white shadow-[0_14px_36px_rgba(15,76,58,0.22)] sm:px-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 right-[7%] h-72 w-72 rounded-full border border-white/30 shadow-[0_0_0_18px_rgba(255,255,255,0.05),0_0_0_36px_rgba(255,255,255,0.03)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-[38%] h-52 w-52 rounded-full bg-[#fb923c]/20 blur-2xl"
      />

      <div className="relative z-10 max-w-xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ffedd5]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#fb923c]" />
          Wassaki Clothing House · Women · Men · Children
        </div>
        <h1
          className="mb-3 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[42px]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          {title}
        </h1>
        <p className="mb-6 max-w-md text-xs leading-relaxed text-[#e6f4ee] sm:text-sm">
          {subtitle}
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/shop"
            className="inline-flex items-center rounded-full bg-[#ea580c] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-md transition hover:bg-[#f97316]"
          >
            Shop All Clothing
          </Link>
          <Link
            href="/shop?category=women"
            className="inline-flex items-center rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#0f4c3a] transition hover:bg-[#f2f8f5]"
          >
            Women
          </Link>
          <Link
            href="/shop?category=men"
            className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Men
          </Link>
          <Link
            href="/shop?category=children"
            className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Children
          </Link>
        </div>
      </div>

      <div className="relative z-10 hidden items-center gap-5 lg:flex mr-[3%]">
        <div
          className="select-none text-7xl italic text-white/85 drop-shadow"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          WC
        </div>
        <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-[#fed7aa] shadow-xl">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection emblem"
            fill
            sizes="112px"
            priority
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
