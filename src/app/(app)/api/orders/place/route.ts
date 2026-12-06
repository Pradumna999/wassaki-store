import type { Product, Variant } from '@/payload-types'
import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers as getHeaders } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

type ShippingAddressInput = {
  title?: string
  firstName?: string
  lastName?: string
  company?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  country?: string
  phone?: string
}

type OrderItemInput = {
  product: number | string
  variant?: number | string | null
  quantity: number
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    const body = (await req.json()) as {
      cartId?: number | string
      customerEmail?: string
      shippingAddress?: ShippingAddressInput
      items?: OrderItemInput[]
    }

    const customerEmail = (user?.email || body.customerEmail || '').trim().toLowerCase()
    const shippingAddress = body.shippingAddress

    if (!customerEmail) {
      return NextResponse.json(
        { error: 'Please provide an email address or sign in to place your order.' },
        { status: 400 },
      )
    }

    if (
      !shippingAddress?.addressLine1?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: 'Please complete your delivery address (street, city, and postal code).' },
        { status: 400 },
      )
    }

    const rawItems = Array.isArray(body.items) ? body.items : []
    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 })
    }

    let computedSubtotal = 0
    const validatedItems: { product: number; variant?: number; quantity: number }[] = []

    for (const item of rawItems) {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1))
      const productId = Number(item.product)
      if (!productId) continue

      const productDoc = (await payload.findByID({
        collection: 'products',
        id: productId,
        depth: 0,
        overrideAccess: true,
      })) as Product | null

      if (!productDoc) {
        return NextResponse.json(
          { error: `Product #${productId} could not be found.` },
          { status: 400 },
        )
      }

      let unitPrice = typeof productDoc.priceInUSD === 'number' ? productDoc.priceInUSD : 0
      let variantId: number | undefined

      if (item.variant) {
        variantId = Number(item.variant)
        const variantDoc = (await payload.findByID({
          collection: 'variants',
          id: variantId,
          depth: 0,
          overrideAccess: true,
        })) as Variant | null

        if (!variantDoc) {
          return NextResponse.json(
            { error: `Selected option for ${productDoc.title} is unavailable.` },
            { status: 400 },
          )
        }

        if (typeof variantDoc.inventory === 'number' && variantDoc.inventory < qty) {
          return NextResponse.json(
            { error: `${productDoc.title} (${variantDoc.title}) does not have enough stock.` },
            { status: 400 },
          )
        }

        if (typeof variantDoc.priceInUSD === 'number') {
          unitPrice = variantDoc.priceInUSD
        }
      } else if (typeof productDoc.inventory === 'number' && productDoc.inventory < qty) {
        return NextResponse.json(
          { error: `${productDoc.title} does not have enough stock.` },
          { status: 400 },
        )
      }

      computedSubtotal += unitPrice * qty
      validatedItems.push({
        product: productId,
        ...(variantId ? { variant: variantId } : {}),
        quantity: qty,
      })
    }

    if (validatedItems.length === 0) {
      return NextResponse.json({ error: 'No valid items in order.' }, { status: 400 })
    }

    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      data: {
        amount: computedSubtotal,
        currency: 'USD',
        customer: user ? user.id : undefined,
        customerEmail,
        items: validatedItems,
        shippingAddress: {
          title: shippingAddress.title || undefined,
          firstName: shippingAddress.firstName || user?.name || 'Customer',
          lastName: shippingAddress.lastName || '',
          company: shippingAddress.company || undefined,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2 || undefined,
          city: shippingAddress.city,
          state: shippingAddress.state || undefined,
          postalCode: shippingAddress.postalCode,
          country: shippingAddress.country || 'IN',
          phone: shippingAddress.phone || user?.phone || undefined,
        },
        status: 'processing',
      },
    })

    // Decrement inventory and sync parent product inventory
    const touchedSlugs = new Set<string>()
    for (const entry of validatedItems) {
      try {
        const p = (await payload.findByID({
          collection: 'products',
          id: entry.product,
          depth: 0,
          overrideAccess: true,
        })) as Product
        if (p?.slug) touchedSlugs.add(p.slug)

        if (entry.variant) {
          const v = (await payload.findByID({
            collection: 'variants',
            id: entry.variant,
            depth: 0,
            overrideAccess: true,
          })) as Variant
          if (typeof v.inventory === 'number') {
            await payload.update({
              collection: 'variants',
              id: entry.variant,
              overrideAccess: true,
              data: { inventory: Math.max(0, v.inventory - entry.quantity) },
            })
          }

          // Recompute total product inventory across all its variants
          const allVariants = await payload.find({
            collection: 'variants',
            limit: 100,
            overrideAccess: true,
            where: { product: { equals: entry.product } },
          })
          const sumStock = allVariants.docs.reduce(
            (acc, vr) => acc + Math.max(0, Number(vr.inventory) || 0),
            0,
          )
          await payload.update({
            collection: 'products',
            id: entry.product,
            overrideAccess: true,
            data: { inventory: sumStock },
          })
        } else if (typeof p.inventory === 'number') {
          await payload.update({
            collection: 'products',
            id: entry.product,
            overrideAccess: true,
            data: { inventory: Math.max(0, p.inventory - entry.quantity) },
          })
        }
      } catch {
        // Non-fatal inventory update failure
      }
    }

    revalidatePath('/')
    revalidatePath('/shop')
    for (const slug of touchedSlugs) {
      revalidatePath(`/products/${slug}`)
    }

    // Mark cart as purchased if cartId provided
    if (body.cartId) {
      try {
        await payload.update({
          collection: 'carts',
          id: Number(body.cartId),
          overrideAccess: true,
          data: {
            purchasedAt: new Date().toISOString(),
            status: 'purchased',
          },
        })
      } catch {
        // Non-fatal
      }
    }

    return NextResponse.json(
      {
        orderID: order.id,
        accessToken: order.accessToken || '',
        customerEmail: order.customerEmail || customerEmail,
      },
      { status: 201 },
    )
  } catch (err) {
    const message =
      err instanceof Error && err.message ? err.message : 'Unable to place order right now.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
