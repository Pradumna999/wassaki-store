import type { CategoryPortraitItem } from '@/components/Wassaki/CategoryPortraits'
import type { Media, Product } from '@/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

/**
 * Fetches all Payload categories and pairs each with a representative product
 * image (when available) for the circular category portrait bar.
 */
export async function getCategoryPortraits(): Promise<CategoryPortraitItem[]> {
  try {
    const payload = await getPayload({ config: configPromise })

    const [categoriesRes, productsRes] = await Promise.all([
      payload.find({
        collection: 'categories',
        sort: 'title',
        limit: 20,
        pagination: false,
      }),
      payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        depth: 1,
        limit: 50,
        pagination: false,
        where: {
          _status: {
            equals: 'published',
          },
        },
        select: {
          categories: true,
          gallery: true,
          externalImageUrl: true,
          meta: true,
          title: true,
        },
      }),
    ])

    const categoryImageMap = new Map<string, { url: string; alt: string }>()

    for (const prod of productsRes.docs as Product[]) {
      const firstGallery = prod.gallery?.[0]?.image
      const galleryMedia = typeof firstGallery === 'object' ? (firstGallery as Media) : null
      const metaMedia =
        prod.meta?.image && typeof prod.meta.image === 'object'
          ? (prod.meta.image as Media)
          : null
      const chosenUrl =
        galleryMedia?.url || metaMedia?.url || prod.externalImageUrl || null
      const chosenAlt = galleryMedia?.alt || metaMedia?.alt || prod.title
      if (!chosenUrl || !prod.categories?.length) continue

      for (const cat of prod.categories) {
        const catId = typeof cat === 'object' ? String(cat.id) : String(cat)
        if (!categoryImageMap.has(catId)) {
          categoryImageMap.set(catId, {
            url: chosenUrl,
            alt: chosenAlt,
          })
        }
      }
    }

    const priorityOrder = ['women', 'men', 'children']
    const mapped = categoriesRes.docs.map((cat) => {
      const fallback = categoryImageMap.get(String(cat.id))
      return {
        id: cat.id,
        title: cat.title,
        slug: cat.slug,
        imageUrl: fallback?.url || null,
        imageAlt: fallback?.alt || cat.title,
      }
    })

    return mapped.sort((a, b) => {
      const aIdx = priorityOrder.indexOf((a.slug || '').toLowerCase())
      const bIdx = priorityOrder.indexOf((b.slug || '').toLowerCase())
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx
      if (aIdx !== -1) return -1
      if (bIdx !== -1) return 1
      return a.title.localeCompare(b.title)
    })
  } catch {
    return []
  }
}
