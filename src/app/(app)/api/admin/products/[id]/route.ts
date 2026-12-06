import { checkRole } from '@/access/utilities'
import type { Product, Variant } from '@/payload-types'
import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers as getHeaders } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

type RouteParams = {
  params: Promise<{ id: string }>
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const { id } = await params
    const productId = Number(id)
    if (!productId) {
      return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 })
    }

    const body = (await req.json()) as {
      inventory?: number
      addUnits?: number
      priceDollars?: number
      title?: string
      variantUpdates?: { id: number; inventory: number }[]
    }

    const existing = (await payload.findByID({
      collection: 'products',
      id: productId,
      depth: 1,
      overrideAccess: true,
    })) as Product | null

    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
    }

    const variants = (existing.variants?.docs || []).filter(
      (v): v is Variant => Boolean(v) && typeof v === 'object',
    )

    if (Array.isArray(body.variantUpdates) && body.variantUpdates.length > 0) {
      for (const vu of body.variantUpdates) {
        await payload.update({
          collection: 'variants',
          id: Number(vu.id),
          overrideAccess: true,
          data: { inventory: Math.max(0, Math.floor(Number(vu.inventory) || 0)) },
        })
      }
    } else if (typeof body.addUnits === 'number' && body.addUnits !== 0) {
      if (existing.enableVariants && variants.length > 0) {
        for (const v of variants) {
          await payload.update({
            collection: 'variants',
            id: v.id,
            overrideAccess: true,
            data: { inventory: Math.max(0, (v.inventory || 0) + Math.floor(body.addUnits)) },
          })
        }
      }
    } else if (typeof body.inventory === 'number' && existing.enableVariants && variants.length > 0) {
      const perVariant = Math.max(0, Math.floor(body.inventory))
      for (const v of variants) {
        await payload.update({
          collection: 'variants',
          id: v.id,
          overrideAccess: true,
          data: { inventory: perVariant },
        })
      }
    }

    // Recompute product inventory from variants or direct value
    let nextInventory = existing.inventory || 0
    if (existing.enableVariants && variants.length > 0) {
      const refreshed = await payload.find({
        collection: 'variants',
        limit: 50,
        overrideAccess: true,
        where: { product: { equals: productId } },
      })
      nextInventory = refreshed.docs.reduce(
        (sum, v) => sum + Math.max(0, Number(v.inventory) || 0),
        0,
      )
    } else if (typeof body.addUnits === 'number') {
      nextInventory = Math.max(0, nextInventory + Math.floor(body.addUnits))
    } else if (typeof body.inventory === 'number') {
      nextInventory = Math.max(0, Math.floor(body.inventory))
    }

    const updated = await payload.update({
      collection: 'products',
      id: productId,
      overrideAccess: true,
      data: {
        inventory: nextInventory,
        ...(body.title?.trim() ? { title: body.title.trim() } : {}),
        ...(typeof body.priceDollars === 'number' && body.priceDollars > 0
          ? { priceInUSD: Math.round(body.priceDollars * 100) }
          : {}),
      },
    })

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/products/${existing.slug}`)

    return NextResponse.json({ doc: updated })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to update product.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const { id } = await params
    const productId = Number(id)
    if (!productId) {
      return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 })
    }

    const existing = (await payload.findByID({
      collection: 'products',
      id: productId,
      depth: 1,
      overrideAccess: true,
    })) as Product | null

    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
    }

    const variants = (existing.variants?.docs || []).filter(
      (v): v is Variant => Boolean(v) && typeof v === 'object',
    )

    for (const v of variants) {
      await payload.delete({ collection: 'variants', id: v.id, overrideAccess: true })
    }

    await payload.delete({
      collection: 'reviews',
      where: { product: { equals: productId } },
      overrideAccess: true,
    })

    await payload.delete({
      collection: 'products',
      id: productId,
      overrideAccess: true,
    })

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/products/${existing.slug}`)

    return NextResponse.json({ deleted: true, id: productId })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to delete product.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
