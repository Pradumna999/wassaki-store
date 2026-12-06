import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers as getHeaders } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

async function getReviewSummary(productId: number) {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'reviews',
    limit: 100,
    sort: '-createdAt',
    where: {
      product: {
        equals: productId,
      },
    },
  })

  const totalReviews = res.totalDocs
  const sum = res.docs.reduce((acc, doc) => acc + (Number(doc.rating) || 0), 0)
  const averageRating = totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0

  return {
    docs: res.docs,
    totalReviews,
    averageRating,
  }
}

export async function GET(req: NextRequest) {
  try {
    const productIdParam = req.nextUrl.searchParams.get('productId')
    const productId = Number(productIdParam)
    if (!productId) {
      return NextResponse.json({ error: 'Valid productId is required.' }, { status: 400 })
    }

    const summary = await getReviewSummary(productId)
    return NextResponse.json(summary)
  } catch {
    return NextResponse.json({ error: 'Failed to load reviews.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    const body = (await req.json()) as {
      productId?: number | string
      rating?: number
      comment?: string
      authorName?: string
    }

    const productId = Number(body.productId)
    const rating = Math.round(Number(body.rating))
    const comment = (body.comment || '').trim()
    const authorName = (
      body.authorName?.trim() ||
      user?.name ||
      (user?.email && !user.email.endsWith('@phone.wassaki.store') ? user.email.split('@')[0] : '') ||
      (user?.phone ? `Customer ${user.phone.slice(-4)}` : '') ||
      'Verified Shopper'
    ).trim()

    if (!productId) {
      return NextResponse.json({ error: 'Product is required.' }, { status: 400 })
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5 stars.' }, { status: 400 })
    }
    if (comment.length < 3) {
      return NextResponse.json(
        { error: 'Please write a short comment (at least 3 characters).' },
        { status: 400 },
      )
    }

    let verifiedPurchase = false
    if (user) {
      const ordersRes = await payload.find({
        collection: 'orders',
        overrideAccess: true,
        limit: 20,
        where: {
          customer: {
            equals: user.id,
          },
        },
      })
      verifiedPurchase = ordersRes.docs.some((order) =>
        order.items?.some((item) => {
          const pid = typeof item.product === 'object' ? item.product?.id : item.product
          return Number(pid) === productId
        }),
      )
    }

    const created = await payload.create({
      collection: 'reviews',
      overrideAccess: true,
      data: {
        product: productId,
        user: user ? user.id : undefined,
        authorName,
        rating,
        comment,
        verifiedPurchase,
      },
    })

    const summary = await getReviewSummary(productId)

    revalidatePath('/')
    revalidatePath('/shop')
    try {
      const prodDoc = await payload.findByID({
        collection: 'products',
        id: productId,
        depth: 0,
        overrideAccess: true,
      })
      if (prodDoc?.slug) {
        revalidatePath(`/products/${prodDoc.slug}`)
      }
    } catch {
      // Non-fatal revalidation
    }

    return NextResponse.json(
      {
        doc: created,
        ...summary,
      },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to submit review.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
