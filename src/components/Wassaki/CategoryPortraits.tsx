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
  children: '/categories/kids.jpg',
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

  const handleSelect = (categoryKey?: string) => {
    const params = new URLSearchParams(pathname === '/shop' ? searchParams.toString() : '')
    if (!categoryKey || categoryKey === activeCategory) {
      params.delete('category')
    } else {
      params.set('category', categoryKey)
    }
    const query = params.toString()
    router.push(query ? `/shop?${query}` : '/shop')
  }

  if (!categories.length) return null

  return (
    <div
      className={cn(
        'flex items-center justify-start sm:justify-center gap-6 sm:gap-12 md:gap-16 overflow-x-auto py-4 pb-6 mb-4 border-b border-[#dce6e1]',
        className,
      )}
      aria-label="Shop clothing by department"
    >
      {showAll && (
        <button
          type="button"
          onClick={() => handleSelect(undefined)}
          className="group flex shrink-0 flex-col items-center gap-2 border-0 bg-transparent px-1.5 py-1 text-xs font-bold text-[#0f4c3a] cursor-pointer"
        >
          <div
            className={cn(
              'relative flex h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#f2f8f5] to-[#fff4ed] border-[3px] shadow-[0_4px_14px_rgba(15,76,58,0.12)] transition-all duration-200',
              !activeCategory && pathname === '/shop'
                ? 'border-[#ea580c] ring-4 ring-[#ea580c]/25'
                : 'border-[#cfe0d7] group-hover:border-[#ea580c]',
            )}
          >
            <span
              className="text-xl sm:text-2xl font-bold italic text-[#0f4c3a] transition-transform duration-200 group-hover:scale-110"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              All
            </span>
          </div>
          <span>All Apparel</span>
        </button>
      )}

      {categories.map((cat) => {
        const isActive =
          activeCategory === String(cat.id) ||
          activeCategory?.toLowerCase() === cat.slug?.toLowerCase()
        const slugKey = (cat.slug || cat.title || '').toLowerCase()
        const resolvedUrl =
          FALLBACK_PORTRAITS[slugKey] ||
          Object.entries(FALLBACK_PORTRAITS).find(([k]) => slugKey.includes(k))?.[1] ||
          cat.imageUrl ||
          null

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelect(String(cat.id))}
            className="group flex shrink-0 flex-col items-center gap-2 border-0 bg-transparent px-1.5 py-1 text-xs font-bold text-[#0f4c3a] cursor-pointer"
          >
            <div
              className={cn(
                'relative flex h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 items-center justify-center overflow-hidden rounded-full bg-[#f2f8f5] border-[3px] shadow-[0_4px_14px_rgba(15,76,58,0.12)] transition-all duration-200',
                isActive
                  ? 'border-[#ea580c] ring-4 ring-[#ea580c]/25'
                  : 'border-[#cfe0d7] group-hover:border-[#ea580c]',
              )}
            >
              {resolvedUrl ? (
                <Image
                  src={resolvedUrl}
                  alt={cat.imageAlt || `${cat.title} clothing`}
                  fill
                  sizes="(max-width: 768px) 80px, 112px"
                  loading="eager"
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <span
                  className="text-2xl font-bold text-[#0f4c3a] transition-transform duration-200 group-hover:scale-110"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  {cat.title.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <span className={isActive ? 'text-[#ea580c]' : 'text-[#0f4c3a]'}>
              {cat.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}
