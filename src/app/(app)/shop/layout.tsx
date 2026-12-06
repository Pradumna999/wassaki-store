import { Categories } from '@/components/layout/search/Categories'
import { FilterList } from '@/components/layout/search/filter'
import { Search } from '@/components/Search'
import { CategoryPortraits } from '@/components/Wassaki/CategoryPortraits'
import { sorting } from '@/lib/constants'
import { getCategoryPortraits } from '@/utilities/getCategoryPortraits'
import React, { Suspense } from 'react'

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategoryPortraits()

  return (
    <div className="container flex flex-col gap-6 my-8 pb-8">
      <Suspense fallback={null}>
        <CategoryPortraits categories={categories} />
      </Suspense>

      <Suspense fallback={null}>
        <Search className="mb-2" />
      </Suspense>

      <div className="flex flex-col md:flex-row items-start justify-between gap-10 md:gap-8">
        <aside className="w-full flex-none flex flex-col gap-6 md:w-52 rounded-2xl border border-[#dce6e1] bg-[#f2f8f5]/70 p-5">
          <Categories />
          <FilterList list={sorting} title="Sort by" />
        </aside>
        <div className="min-h-[60vh] w-full flex-1">{children}</div>
      </div>
    </div>
  )
}
