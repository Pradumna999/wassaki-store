import type { Metadata } from 'next'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { ProductGridItem } from '@/components/ProductGridItem'
import { CategoryPortraits } from '@/components/Wassaki/CategoryPortraits'
import { WassakiHero } from '@/components/Wassaki/WassakiHero'
import { homeStaticData } from '@/endpoints/seed/home-static'
import { RenderHero } from '@/heros/RenderHero'
import type { Page } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { getCategoryPortraits } from '@/utilities/getCategoryPortraits'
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
        limit: 8,
        sort: '-createdAt',
        where: {
          _status: {
            equals: 'published',
          },
        },
      }),
    ])

    return (
      <article className="pb-16">
        <div className="container">
          <WassakiHero />

          <Suspense fallback={null}>
            <CategoryPortraits categories={categories} />
          </Suspense>

          <section id="new-and-loved" className="py-4">
            <div className="mb-4 flex items-end justify-between border-b border-[#e7eaf2] pb-2">
              <div>
                <h2
                  className="text-2xl font-bold text-[#07164f]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  New &amp; Loved
                </h2>
                <span className="text-xs text-[#737d97]">Curated styles for you</span>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold uppercase tracking-wider text-[#2454ce] hover:text-[#07164f]"
              >
                View All →
              </Link>
            </div>

            {productsRes.docs.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                {productsRes.docs.map((product, index) => (
                  <ProductGridItem
                    key={product.id}
                    product={product}
                    priority={index < 4}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cbd4e8] p-12 text-center text-sm text-[#737d97]">
                No published styles yet. Add products in{' '}
                <Link href="/admin" className="font-semibold text-[#2454ce] underline">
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
      title: 'Wassaki Collection | Wear Wassaki Wear Elegance',
      description:
        page?.meta?.description ||
        'Wear Wassaki Wear Elegance. Fashionably affordable styles curated for every moment.',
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
