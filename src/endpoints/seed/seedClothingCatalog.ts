import type { Payload } from 'payload'

type ClothingItemSeed = {
  title: string
  slug: string
  categorySlug: 'women' | 'men' | 'children'
  priceInUSD: number
  compareAtPriceInUSD: number
  imageUrl: string
  occasion: string
  fabric: string
  description: string
  sizes: string[]
  sampleReview: {
    authorName: string
    rating: number
    comment: string
  }
}

const CLOTHING_ITEMS: ClothingItemSeed[] = [
  {
    title: 'Emerald Embroidered Sharara Set',
    slug: 'emerald-embroidered-sharara-set',
    categorySlug: 'women',
    priceInUSD: 2999,
    compareAtPriceInUSD: 4200,
    imageUrl: '/products/emerald-sharara-set.jpg',
    occasion: 'Festive Edit',
    fabric: '100% Pure Chanderi Silk Blend',
    description:
      'Rich emerald festive sharara set detailed with subtle thread embroidery and an airy dupatta for celebrations.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Priya M.',
      rating: 5,
      comment: 'Gorgeous emerald drape and very comfortable for festive evenings!',
    },
  },
  {
    title: 'Navy Blue Zari Anarkali',
    slug: 'navy-blue-zari-anarkali',
    categorySlug: 'women',
    priceInUSD: 3499,
    compareAtPriceInUSD: 4800,
    imageUrl: '/products/navy-zari-anarkali.jpg',
    occasion: 'Occasion Wear',
    fabric: 'Soft Georgette with Cotton Lining',
    description:
      'Floor-grazing anarkali silhouette accented with fine zari border work and breathable inner lining.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Sneha R.',
      rating: 5,
      comment: 'Tailoring is flattering and the zari border looks truly regal.',
    },
  },
  {
    title: 'Lavender Floral Saree',
    slug: 'lavender-floral-saree',
    categorySlug: 'women',
    priceInUSD: 2699,
    compareAtPriceInUSD: 3600,
    imageUrl: '/products/lavender-floral-saree.jpg',
    occasion: 'New Arrival',
    fabric: 'Lightweight Organza Silk',
    description:
      'Breezy lavender saree featuring delicate botanical florals and an unstitched matching blouse piece.',
    sizes: ['Free Size'],
    sampleReview: {
      authorName: 'Kavya D.',
      rating: 4,
      comment: 'Super light and easy to drape for daytime events.',
    },
  },
  {
    title: 'Blush Pink Party Suit',
    slug: 'blush-pink-party-suit',
    categorySlug: 'women',
    priceInUSD: 3199,
    compareAtPriceInUSD: 4300,
    imageUrl: '/products/blush-pink-party-suit.jpg',
    occasion: 'Party Wear',
    fabric: 'Mulberry Silk Cotton',
    description:
      'Soft blush-toned three-piece straight suit crafted for effortless elegance at evening gatherings.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Meera K.',
      rating: 5,
      comment: 'Love the pastel shade and soft breathable lining.',
    },
  },
  {
    title: 'Olive Casual Linen Shirt',
    slug: 'olive-casual-linen-shirt',
    categorySlug: 'men',
    priceInUSD: 1499,
    compareAtPriceInUSD: 2100,
    imageUrl: '/products/olive-casual-shirt.jpg',
    occasion: 'Everyday Style',
    fabric: '100% Breathable Cotton Linen',
    description:
      'Relaxed tailored olive shirt woven from breathable cotton-linen for all-day crisp comfort.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Rohan V.',
      rating: 5,
      comment: 'Great slim-regular fit and cool fabric in warm weather.',
    },
  },
  {
    title: 'Classic Blue Casual Shirt',
    slug: 'classic-blue-casual-shirt',
    categorySlug: 'men',
    priceInUSD: 1599,
    compareAtPriceInUSD: 2200,
    imageUrl: '/products/classic-blue-shirt.jpg',
    occasion: 'New Arrival',
    fabric: 'Combed Egyptian Cotton',
    description:
      'Versatile wardrobe essential button-down in classic slate blue with neat collar structure.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Arjun N.',
      rating: 4,
      comment: 'Clean stitching and holds its shape well after washing.',
    },
  },
  {
    title: 'Mustard Festive Kurta',
    slug: 'mustard-festive-kurta',
    categorySlug: 'men',
    priceInUSD: 1999,
    compareAtPriceInUSD: 2799,
    imageUrl: '/products/mustard-festive-kurta.jpg',
    occasion: 'Festive Edit',
    fabric: 'Slub Cotton Silk',
    description:
      'Vibrant mustard festive kurta finished with a mandarin collar and subtle tonal placket.',
    sizes: ['Small', 'Medium', 'Large', 'X Large'],
    sampleReview: {
      authorName: 'Vikram P.',
      rating: 5,
      comment: 'Rich festive colour and very comfortable around the shoulders.',
    },
  },
  {
    title: 'Maroon Embroidered Kids Gown',
    slug: 'maroon-embroidered-kids-gown',
    categorySlug: 'children',
    priceInUSD: 1699,
    compareAtPriceInUSD: 2400,
    imageUrl: '/products/maroon-embroidered-gown.jpg',
    occasion: 'Kids Occasion Wear',
    fabric: 'Soft Tulle with 100% Cotton Lining',
    description:
      'Charming maroon celebration gown lined with pure soft cotton so children stay comfortable all day.',
    sizes: ['2-3Y', '4-5Y', '6-7Y'],
    sampleReview: {
      authorName: 'Neha T.',
      rating: 5,
      comment: 'So soft on the inside—my daughter wore it comfortably for hours!',
    },
  },
]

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

export async function ensureClothingCatalogSeeded(payload: Payload): Promise<void> {
  // 1. Ensure Women, Men, Children categories exist
  const desiredCategories: { title: string; slug: 'women' | 'men' | 'children' }[] = [
    { title: 'Women', slug: 'women' },
    { title: 'Men', slug: 'men' },
    { title: 'Children', slug: 'children' },
  ]

  const categoryIds: Record<string, number> = {}
  for (const cat of desiredCategories) {
    const existing = await payload.find({
      collection: 'categories',
      limit: 1,
      where: { slug: { equals: cat.slug } },
    })
    if (existing.docs[0]) {
      categoryIds[cat.slug] = existing.docs[0].id
    } else {
      const created = await payload.create({
        collection: 'categories',
        data: { title: cat.title, slug: cat.slug },
      })
      categoryIds[cat.slug] = created.id
    }
  }

  // 2. Ensure Size variant type exists
  const existingSizeType = await payload.find({
    collection: 'variantTypes',
    limit: 1,
    where: { name: { equals: 'size' } },
  })

  const sizeType =
    existingSizeType.docs[0] ||
    (await payload.create({
      collection: 'variantTypes',
      data: { name: 'size', label: 'Size' },
    }))

  const allSizeLabels = ['Small', 'Medium', 'Large', 'X Large', 'Free Size', '2-3Y', '4-5Y', '6-7Y']
  const sizeOptionMap: Record<string, number> = {}

  for (const label of allSizeLabels) {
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
    })
    if (existingOpt.docs[0]) {
      sizeOptionMap[label] = existingOpt.docs[0].id
    } else {
      const createdOpt = await payload.create({
        collection: 'variantOptions',
        data: {
          label,
          value,
          variantType: sizeType.id,
        },
      })
      sizeOptionMap[label] = createdOpt.id
    }
  }

  // 3. Create clothing products if not already present by slug
  for (const item of CLOTHING_ITEMS) {
    const existingProd = await payload.find({
      collection: 'products',
      limit: 1,
      where: { slug: { equals: item.slug } },
    })

    if (existingProd.docs[0]) continue

    const createdProduct = await payload.create({
      collection: 'products',
      depth: 0,
      data: {
        title: item.title,
        slug: item.slug,
        _status: 'published',
        categories: [categoryIds[item.categorySlug]],
        priceInUSDEnabled: true,
        priceInUSD: item.priceInUSD,
        compareAtPriceInUSD: item.compareAtPriceInUSD,
        externalImageUrl: item.imageUrl,
        fabric: item.fabric,
        occasion: item.occasion,
        careInstructions: 'Gentle wash or dry clean. Follow the garment care label.',
        inventory: 40,
        enableVariants: true,
        variantTypes: [sizeType.id],
        description: makeLexicalParagraph(item.description),
        meta: {
          title: `${item.title} | Wassaki Collection`,
          description: item.description,
        },
      },
    })

    for (const sizeLabel of item.sizes) {
      const optId = sizeOptionMap[sizeLabel]
      if (!optId) continue
      await payload.create({
        collection: 'variants',
        depth: 0,
        data: {
          product: createdProduct.id,
          options: [optId],
          priceInUSDEnabled: true,
          priceInUSD: item.priceInUSD,
          inventory: 25,
          _status: 'published',
        },
      })
    }

    await payload.create({
      collection: 'reviews',
      data: {
        product: createdProduct.id,
        authorName: item.sampleReview.authorName,
        rating: item.sampleReview.rating,
        comment: item.sampleReview.comment,
        verifiedPurchase: true,
      },
    })
  }
}
