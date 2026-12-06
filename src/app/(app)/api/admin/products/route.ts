import { checkRole } from '@/access/utilities'
import type { Category, Product, Variant } from '@/payload-types'
import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers as getHeaders } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import sharp from 'sharp'

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function makeLexicalParagraph(text: string) {
  return {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            {
              type: 'text',
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
              text,
              version: 1,
            },
          ],
          direction: null,
          format: '' as const,
          indent: 0,
          textFormat: 0,
          version: 1,
        },
      ],
      direction: null,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  }
}

export async function GET() {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const [productsRes, categoriesRes, ordersRes] = await Promise.all([
      payload.find({
        collection: 'products',
        depth: 2,
        limit: 100,
        sort: '-createdAt',
        overrideAccess: true,
      }),
      payload.find({
        collection: 'categories',
        limit: 50,
        sort: 'title',
        overrideAccess: true,
      }),
      payload.find({
        collection: 'orders',
        depth: 2,
        limit: 30,
        sort: '-createdAt',
        overrideAccess: true,
      }),
    ])

    return NextResponse.json({
      products: productsRes.docs,
      categories: categoriesRes.docs,
      orders: ordersRes.docs,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to load admin products.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 403 })
    }

    const contentType = req.headers.get('content-type') || ''
    let title = ''
    let descriptionText = ''
    let priceDollars = 0
    let compareAtDollars = 0
    let stockUnits = 10
    let categoryId: number | undefined
    let fabric = ''
    let occasion = ''
    let careInstructions = 'Follow the garment care label supplied with the product.'
    let externalImageUrl = ''
    let sizes: string[] = []
    let imageFile: File | null = null

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData()
      title = String(form.get('title') || '').trim()
      descriptionText = String(form.get('description') || '').trim()
      priceDollars = Number(form.get('price') || 0)
      compareAtDollars = Number(form.get('compareAtPrice') || 0)
      stockUnits = Math.max(0, Math.floor(Number(form.get('inventory') ?? 10)))
      const catVal = form.get('categoryId')
      categoryId = catVal ? Number(catVal) : undefined
      fabric = String(form.get('fabric') || '').trim()
      occasion = String(form.get('occasion') || '').trim()
      careInstructions =
        String(form.get('careInstructions') || '').trim() ||
        'Follow the garment care label supplied with the product.'
      externalImageUrl = String(form.get('externalImageUrl') || '').trim()
      const sizesRaw = String(form.get('sizes') || '').trim()
      if (sizesRaw) {
        sizes = sizesRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      }
      const maybeFile = form.get('image')
      if (maybeFile && maybeFile instanceof File && maybeFile.size > 0) {
        imageFile = maybeFile
      }
    } else {
      const body = (await req.json()) as Record<string, unknown>
      title = String(body.title || '').trim()
      descriptionText = String(body.description || '').trim()
      priceDollars = Number(body.price || 0)
      compareAtDollars = Number(body.compareAtPrice || 0)
      stockUnits = Math.max(0, Math.floor(Number(body.inventory ?? 10)))
      categoryId = body.categoryId ? Number(body.categoryId) : undefined
      fabric = String(body.fabric || '').trim()
      occasion = String(body.occasion || '').trim()
      careInstructions =
        String(body.careInstructions || '').trim() ||
        'Follow the garment care label supplied with the product.'
      externalImageUrl = String(body.externalImageUrl || '').trim()
      if (Array.isArray(body.sizes)) {
        sizes = body.sizes.map(String).filter(Boolean)
      }
    }

    if (!title) {
      return NextResponse.json({ error: 'Product title is required.' }, { status: 400 })
    }
    if (!Number.isFinite(priceDollars) || priceDollars <= 0) {
      return NextResponse.json({ error: 'Please enter a valid positive price.' }, { status: 400 })
    }

    const priceInCents = Math.round(priceDollars * 100)
    const compareAtInCents =
      Number.isFinite(compareAtDollars) && compareAtDollars > priceDollars
        ? Math.round(compareAtDollars * 100)
        : undefined

    // Handle uploaded image safely for both Vercel Blob and Blob-less Vercel deployments
    let mediaId: number | undefined
    let resolvedExternalImage = externalImageUrl

    if (imageFile) {
      const arrayBuf = await imageFile.arrayBuffer()
      const rawBuf = Buffer.from(arrayBuf)

      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const uploadedMedia = await payload.create({
          collection: 'media',
          overrideAccess: true,
          data: {
            alt: title,
          },
          file: {
            name: imageFile.name || `${slugify(title)}.jpg`,
            data: rawBuf,
            mimetype: imageFile.type || 'image/jpeg',
            size: rawBuf.byteLength,
          },
        })
        mediaId = uploadedMedia.id
      } else {
        // Compress & resize via sharp so Postgres stores a lightweight crisp WebP image without EROFS on Vercel
        const optimized = await sharp(rawBuf)
          .resize(800, 1066, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer()
        resolvedExternalImage = `data:image/webp;base64,${optimized.toString('base64')}`
      }
    }

    const baseSlug = slugify(title) || `product-${Date.now()}`
    const existingSlug = await payload.find({
      collection: 'products',
      limit: 1,
      where: { slug: { equals: baseSlug } },
      overrideAccess: true,
    })
    const finalSlug = existingSlug.docs.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug

    // Prepare size variants if sizes selected
    let sizeTypeId: number | undefined
    const sizeOptionIds: number[] = []
    if (sizes.length > 0) {
      const existingSizeType = await payload.find({
        collection: 'variantTypes',
        limit: 1,
        where: { name: { equals: 'size' } },
        overrideAccess: true,
      })
      const sizeType =
        existingSizeType.docs[0] ||
        (await payload.create({
          collection: 'variantTypes',
          overrideAccess: true,
          data: { name: 'size', label: 'Size' },
        }))
      sizeTypeId = sizeType.id

      for (const label of sizes) {
        const value = label.toLowerCase().replace(/[^a-z0-9]+/g, '')
        const existingOpt = await payload.find({
          collection: 'variantOptions',
          limit: 1,
          where: {
            and: [
              { variantType: { equals: sizeType.id } },
              { value: { equals: value } },
            ],
          },
          overrideAccess: true,
        })
        if (existingOpt.docs[0]) {
          sizeOptionIds.push(existingOpt.docs[0].id)
        } else {
          const createdOpt = await payload.create({
            collection: 'variantOptions',
            overrideAccess: true,
            data: { label, value, variantType: sizeType.id },
          })
          sizeOptionIds.push(createdOpt.id)
        }
      }
    }

    const totalInventory =
      sizeOptionIds.length > 0 ? stockUnits * sizeOptionIds.length : stockUnits

    const createdProduct = (await payload.create({
      collection: 'products',
      overrideAccess: true,
      data: {
        title,
        slug: finalSlug,
        _status: 'published',
        ...(categoryId ? { categories: [categoryId] } : {}),
        ...(mediaId ? { gallery: [{ image: mediaId }] } : {}),
        ...(resolvedExternalImage ? { externalImageUrl: resolvedExternalImage } : {}),
        priceInUSDEnabled: true,
        priceInUSD: priceInCents,
        ...(compareAtInCents ? { compareAtPriceInUSD: compareAtInCents } : {}),
        ...(fabric ? { fabric } : {}),
        ...(occasion ? { occasion } : {}),
        careInstructions,
        inventory: totalInventory,
        enableVariants: sizeOptionIds.length > 0,
        ...(sizeTypeId ? { variantTypes: [sizeTypeId] } : {}),
        ...(descriptionText ? { description: makeLexicalParagraph(descriptionText) } : {}),
        meta: {
          title: `${title} | Wassaki Collection`,
          description: descriptionText || `${title} from Wassaki Collection.`,
          ...(mediaId ? { image: mediaId } : {}),
        },
      },
    })) as Product

    if (sizeOptionIds.length > 0) {
      for (const optId of sizeOptionIds) {
        await payload.create({
          collection: 'variants',
          overrideAccess: true,
          data: {
            product: createdProduct.id,
            options: [optId],
            priceInUSDEnabled: true,
            priceInUSD: priceInCents,
            inventory: stockUnits,
            _status: 'published',
          },
        })
      }
    }

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/products/${createdProduct.slug}`)

    return NextResponse.json({ doc: createdProduct }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to upload product.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const requestHeaders = await getHeaders()
    const { user } = await payload.auth({ headers: requestHeaders })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const soldOutOnly = req.nextUrl.searchParams.get('soldOutOnly') === 'true'
    if (!soldOutOnly) {
      return NextResponse.json({ error: 'Specify ?soldOutOnly=true or a product ID.' }, { status: 400 })
    }

    const productsRes = await payload.find({
      collection: 'products',
      depth: 1,
      limit: 200,
      overrideAccess: true,
    })

    let deletedCount = 0
    for (const prod of productsRes.docs as Product[]) {
      const variants = (prod.variants?.docs || []).filter(
        (v): v is Variant => Boolean(v) && typeof v === 'object',
      )
      const totalStock = prod.enableVariants
        ? variants.reduce((sum, v) => sum + Math.max(0, Number(v.inventory) || 0), 0)
        : Math.max(0, Number(prod.inventory) || 0)

      if (totalStock <= 0) {
        for (const v of variants) {
          await payload.delete({ collection: 'variants', id: v.id, overrideAccess: true })
        }
        await payload.delete({
          collection: 'reviews',
          where: { product: { equals: prod.id } },
          overrideAccess: true,
        })
        await payload.delete({ collection: 'products', id: prod.id, overrideAccess: true })
        deletedCount += 1
      }
    }

    revalidatePath('/')
    revalidatePath('/shop')

    return NextResponse.json({ deletedCount })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete sold-out products.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
