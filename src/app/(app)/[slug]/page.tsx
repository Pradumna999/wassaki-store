import type { Metadata } from 'next'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { ProductGridItem } from '@/components/ProductGridItem'
import { CategoryPortraits } from '@/components/Wassaki/CategoryPortraits'
import { WassakiHero } from '@/components/Wassaki/WassakiHero'
import { homeStaticData } from '@/endpoints/seed/home-static'
import { RenderHero } from '@/heros/RenderHero'
import type { Category, Page, Product } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { getCategoryPortraits } from '@/utilities/getCategoryPortraits'
import { getProductRatingsMap } from '@/utilities/getProductRatings'
import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return doc.slug !== 'home'
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

function productMatchesDept(product: Product, keywords: string[]): boolean {
  if (!product.categories?.length) return false
  return product.categories.some((cat) => {
    if (typeof cat !== 'object' || !cat) return false
    const c = cat as Category
    const haystack = `${c.slug || ''} ${c.title || ''}`.toLowerCase()
    return keywords.some((kw) => haystack.includes(kw))
  })
}

export default async function Page({ params }: Args) {
  const { slug = 'home' } = await params

  let page = await queryPageBySlug({
    slug,
  })

  if (!page && slug === 'home') {
    page = homeStaticData() as Page
  }

  if (!page) {
    return notFound()
  }

  if (slug === 'home') {
    const payload = await getPayload({ config: configPromise })
    const [categories, productsRes] = await Promise.all([
      getCategoryPortraits(),
      payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        depth: 2,
        limit: 40,
        sort: '-createdAt',
        where: {
          _status: {
            equals: 'published',
          },
        },
      }),
    ])

    const allProducts = productsRes.docs as Product[]
    const ratingsMap = await getProductRatingsMap(allProducts.map((p) => p.id))

    const womenProducts = allProducts.filter((p) => productMatchesDept(p, ['women'])).slice(0, 4)
    const menProducts = allProducts
      .filter((p) => productMatchesDept(p, ['men']) && !productMatchesDept(p, ['women']))
      .slice(0, 4)
    const childrenProducts = allProducts
      .filter((p) => productMatchesDept(p, ['child', 'kid']))
      .slice(0, 4)

    const departments = [
      {
        key: 'women',
        title: "Women's Clothing",
        subtitle: 'Sarees, sharara sets, anarkalis & modern ethnic silhouettes',
        badge: 'Women Edit',
        href: '/shop?category=women',
        products: womenProducts,
      },
      {
        key: 'men',
        title: "Men's Clothing",
        subtitle: 'Tailored kurtas, linen shirts & festive menswear',
        badge: 'Men Edit',
        href: '/shop?category=men',
        products: menProducts,
      },
      {
        key: 'children',
        title: "Children's Clothing",
        subtitle: 'Comfortable festive gowns, ethnic sets & playful wear',
        badge: 'Children Edit',
        href: '/shop?category=children',
        products: childrenProducts,
      },
    ]

    return (
      <article className="pb-16">
        <div className="container space-y-10">
          <WassakiHero />

          <Suspense fallback={null}>
            <CategoryPortraits categories={categories} />
          </Suspense>

          {departments.map((dept) => {
            if (!dept.products.length) return null
            return (
              <section key={dept.key} className="pt-2">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-[#dce6e1] pb-2.5">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#ea580c]">
                      {dept.badge}
                    </span>
                    <h2
                      className="text-2xl font-bold text-[#0f4c3a]"
                      style={{ fontFamily: 'Georgia, serif' }}
                    >
                      {dept.title}
                    </h2>
                    <span className="text-xs text-[#5b7068]">{dept.subtitle}</span>
                  </div>
                  <Link
                    href={dept.href}
                    className="rounded-full border border-[#0f4c3a] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0f4c3a] transition hover:bg-[#0f4c3a] hover:text-white"
                  >
                    Shop {dept.key} →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                  {dept.products.map((product, index) => (
                    <ProductGridItem
                      key={product.id}
                      product={product}
                      priority={dept.key === 'women' && index < 4}
                      ratingSummary={ratingsMap[String(product.id)]}
                    />
                  ))}
                </div>
              </section>
            )
          })}

          <section id="new-and-loved" className="pt-2">
            <div className="mb-4 flex items-end justify-between border-b border-[#dce6e1] pb-2.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#15614a]">
                  All Apparel
                </span>
                <h2
                  className="text-2xl font-bold text-[#0f4c3a]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  New &amp; Loved
                </h2>
                <span className="text-xs text-[#5b7068]">Curated styles across every wardrobe</span>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold uppercase tracking-wider text-[#ea580c] hover:text-[#0f4c3a]"
              >
                View All →
              </Link>
            </div>

            {allProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                {allProducts.slice(0, 8).map((product, index) => (
                  <ProductGridItem
                    key={product.id}
                    product={product}
                    priority={index < 4}
                    ratingSummary={ratingsMap[String(product.id)]}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cfe0d7] bg-[#f2f8f5]/40 p-12 text-center text-sm text-[#5b7068]">
                No published clothing styles yet. Add products in{' '}
                <Link href="/admin" className="font-semibold text-[#ea580c] underline">
                  the admin studio
                </Link>
                .
              </div>
            )}
          </section>
        </div>
      </article>
    )
  }

  const { hero, layout } = page

  return (
    <article className="pt-12 pb-24">
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = 'home' } = await params

  const page = await queryPageBySlug({
    slug,
  })

  if (slug === 'home') {
    return {
      title: 'Wassaki Collection | Clothing for Women, Men & Children',
      description:
        page?.meta?.description ||
        'Wear Wassaki Wear Elegance. Shop curated clothing for Women, Men & Children.',
    }
  }

  return generateMeta({ doc: page })
}

const queryPageBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
  })

  return result.docs?.[0] || null
}
