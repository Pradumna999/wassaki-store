import type { Media, Product, Review } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import { ProductReviews } from '@/components/product/ProductReviews'
import { Button } from '@/components/ui/button'
import configPromise from '@payload-config'
import { ChevronLeftIcon } from 'lucide-react'
import { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const payload = await getPayload({ config: configPromise })
  const reviewsRes = await payload.find({
    collection: 'reviews',
    limit: 50,
    sort: '-createdAt',
    where: {
      product: {
        equals: product.id,
      },
    },
  })

  const reviews = reviewsRes.docs as Review[]
  const ratingCount = reviews.length
  const ratingAverage =
    ratingCount > 0
      ? Number(
          (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / ratingCount).toFixed(1),
        )
      : 0

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInUSD

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInUSD && acc && variant?.priceInUSD > acc) {
        return variant.priceInUSD
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url || product.externalImageUrl,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'usd',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <div className="container pt-8 pb-6">
        <Button
          asChild
          variant="outline"
          className="mb-5 rounded-full border-[#0f4c3a] text-xs font-semibold text-[#0f4c3a] hover:bg-[#f2f8f5]"
        >
          <Link href="/shop">
            <ChevronLeftIcon className="h-4 w-4" />
            Back to collection
          </Link>
        </Button>

        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#dce6e1] bg-white p-5 sm:p-8 lg:grid-cols-2 lg:gap-10 shadow-[0_6px_26px_rgba(15,76,58,0.06)]">
          <div className="w-full">
            <Suspense
              fallback={
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#f2f8f5]" />
              }
            >
              {(Boolean(gallery?.length) || Boolean(product.externalImageUrl)) && (
                <Gallery
                  gallery={gallery}
                  fallbackImageUrl={product.externalImageUrl}
                  title={product.title}
                />
              )}
            </Suspense>
          </div>

          <div className="w-full">
            <ProductDescription
              product={product}
              ratingAverage={ratingAverage}
              ratingCount={ratingCount}
            />
          </div>
        </div>
      </div>

      <ProductReviews
        productId={product.id}
        productTitle={product.title}
        initialReviews={reviews}
      />

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      {relatedProducts.length ? (
        <div className="container pb-10">
          <RelatedProducts products={relatedProducts as Product[]} />
        </div>
      ) : (
        <></>
      )}
    </React.Fragment>
  )
}

function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <div className="py-8 border-t border-[#dce6e1]">
      <h2
        className="mb-5 text-2xl font-bold text-[#0f4c3a]"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        Related Styles
      </h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1 pb-2">
        {products.map((product) => (
          <li
            className="aspect-[3/4] w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
            key={product.id}
          >
            <Link className="relative block h-full w-full" href={`/products/${product.slug}`}>
              <GridTileImage
                label={{
                  amount: product.priceInUSD!,
                  title: product.title,
                }}
                media={product.meta?.image as Media}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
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
    populate: {
      variants: {
        title: true,
        priceInUSD: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
