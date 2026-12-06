import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import { getProductRatingsMap } from '@/utilities/getProductRatings'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

export const metadata = {
  description: 'Search and filter Women, Men & Children clothing in the Wassaki Collection.',
  title: 'Shop Clothing',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const { q: searchValue, sort, category } = await searchParams
  const payload = await getPayload({ config: configPromise })

  let resolvedCategoryId: number | string | undefined =
    typeof category === 'string' ? category : undefined
  let activeCategoryTitle: string | undefined

  if (typeof category === 'string' && category.trim()) {
    const rawCat = category.trim()
    const isNumericId = /^\d+$/.test(rawCat)
    const catResult = await payload.find({
      collection: 'categories',
      limit: 1,
      where: isNumericId
        ? { id: { equals: Number(rawCat) } }
        : {
            or: [
              { slug: { equals: rawCat.toLowerCase() } },
              { title: { like: rawCat } },
            ],
          },
    })
    if (catResult.docs[0]) {
      resolvedCategoryId = catResult.docs[0].id
      activeCategoryTitle = catResult.docs[0].title
    }
  }

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    depth: 2,
    select: {
      title: true,
      slug: true,
      gallery: true,
      externalImageUrl: true,
      compareAtPriceInUSD: true,
      fabric: true,
      occasion: true,
      categories: true,
      priceInUSD: true,
      enableVariants: true,
      variants: true,
      variantTypes: true,
      inventory: true,
      meta: true,
    },
    ...(typeof sort === 'string' && sort ? { sort } : { sort: '-createdAt' }),
    where: {
      and: [
        {
          _status: {
            equals: 'published',
          },
        },
        ...(typeof searchValue === 'string' && searchValue.trim()
          ? [
              {
                or: [
                  {
                    title: {
                      like: searchValue.trim(),
                    },
                  },
                  {
                    slug: {
                      like: searchValue.trim(),
                    },
                  },
                  {
                    fabric: {
                      like: searchValue.trim(),
                    },
                  },
                  {
                    occasion: {
                      like: searchValue.trim(),
                    },
                  },
                ],
              },
            ]
          : []),
        ...(resolvedCategoryId
          ? [
              {
                categories: {
                  contains: resolvedCategoryId,
                },
              },
            ]
          : []),
      ],
    },
  })

  const ratingsMap = await getProductRatingsMap(products.docs.map((p) => p.id))
  const resultsText = products.docs.length === 1 ? 'style' : 'styles'

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[#dce6e1] pb-3">
        <div>
          <h1
            className="text-2xl font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {activeCategoryTitle ? `${activeCategoryTitle}'s Clothing` : 'All Clothing & Apparel'}
          </h1>
          <p className="text-xs text-[#5b7068]">
            {searchValue
              ? `Showing ${products.docs.length} ${resultsText} for "${searchValue}"`
              : `${products.docs.length} ${resultsText} available`}
          </p>
        </div>
      </div>

      {products.docs?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#cfe0d7] bg-[#f2f8f5]/40 px-6 py-14 text-center">
          <p
            className="text-lg font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            No matching clothing styles found
          </p>
          <p className="mt-1 text-xs text-[#5b7068]">
            Try clearing your search or selecting Women, Men, or Children above.
          </p>
        </div>
      )}

      {products?.docs.length > 0 ? (
        <Grid className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {products.docs.map((product, index) => {
            return (
              <ProductGridItem
                key={product.id}
                product={product}
                priority={index < 3}
                ratingSummary={ratingsMap[String(product.id)]}
              />
            )
          })}
        </Grid>
      ) : null}
    </div>
  )
}
