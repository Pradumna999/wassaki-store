'use client'

import { cn } from '@/utilities/cn'
import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

export type CategoryPortraitItem = {
  id: number | string
  title: string
  slug: string
  imageUrl?: string | null
  imageAlt?: string | null
}

type Props = {
  categories: CategoryPortraitItem[]
  showAll?: boolean
  className?: string
}

const FALLBACK_PORTRAITS: Record<string, string> = {
  women: '/categories/women.jpg',
  men: '/categories/men.jpg',
  kids: '/categories/kids.jpg',
}

export const CategoryPortraits: React.FC<Props> = ({
  categories,
  showAll = true,
  className,
}) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get('category')

  const handleSelect = (categoryId?: number | string) => {
    const params = new URLSearchParams(pathname === '/shop' ? searchParams.toString() : '')
    if (!categoryId || String(categoryId) === activeCategory) {
      params.delete('category')
    } else {
      params.set('category', String(categoryId))
    }
    const query = params.toString()
    router.push(query ? `/shop?${query}` : '/shop')
  }

  if (!categories.length) return null

  return (
    <div
      className={cn(
        'flex items-center justify-start sm:justify-center gap-5 sm:gap-10 md:gap-14 overflow-x-auto py-4 pb-6 mb-4 border-b border-[#e7eaf2]',
        className,
      )}
      aria-label="Shop by category"
    >
      {showAll && (
        <button
          type="button"
          onClick={() => handleSelect(undefined)}
          className="group flex shrink-0 flex-col items-center gap-2 border-0 bg-transparent px-1.5 py-1 text-xs font-bold text-[#07164f] cursor-pointer"
        >
          <div
            className={cn(
              'relative flex h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 items-center justify-center overflow-hidden rounded-full bg-[#eef3ff] border-[3px] shadow-[0_3px_12px_rgba(16,43,112,0.12)] transition-all duration-200',
              !activeCategory && pathname === '/shop'
                ? 'border-[#2454ce] ring-4 ring-[#2454ce]/20'
                : 'border-[#dce6ff] group-hover:border-[#2454ce]',
            )}
          >
            <span
              className="text-xl sm:text-2xl font-bold italic text-[#07164f] transition-transform duration-200 group-hover:scale-110"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              All
            </span>
          </div>
          <span>All Styles</span>
        </button>
      )}

      {categories.map((cat) => {
        const isActive =
          activeCategory === String(cat.id) || activeCategory === cat.slug
        const slugKey = (cat.slug || cat.title || '').toLowerCase()
        const resolvedUrl =
          cat.imageUrl ||
          FALLBACK_PORTRAITS[slugKey] ||
          Object.entries(FALLBACK_PORTRAITS).find(([k]) => slugKey.includes(k))?.[1] ||
          null

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelect(cat.id)}
            className="group flex shrink-0 flex-col items-center gap-2 border-0 bg-transparent px-1.5 py-1 text-xs font-bold text-[#07164f] cursor-pointer"
          >
            <div
              className={cn(
                'relative flex h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 items-center justify-center overflow-hidden rounded-full bg-[#eef3ff] border-[3px] shadow-[0_3px_12px_rgba(16,43,112,0.12)] transition-all duration-200',
                isActive
                  ? 'border-[#2454ce] ring-4 ring-[#2454ce]/20'
                  : 'border-[#dce6ff] group-hover:border-[#2454ce]',
              )}
            >
              {resolvedUrl ? (
                <Image
                  src={resolvedUrl}
                  alt={cat.imageAlt || `${cat.title} collection`}
                  fill
                  sizes="(max-width: 768px) 80px, 112px"
                  loading="eager"
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <span
                  className="text-2xl font-bold text-[#07164f] transition-transform duration-200 group-hover:scale-110"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  {cat.title.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <span className={isActive ? 'text-[#2454ce]' : 'text-[#07164f]'}>
              {cat.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}
