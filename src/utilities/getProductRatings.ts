import configPromise from '@payload-config'
import { getPayload } from 'payload'

export type RatingSummary = {
  average: number
  count: number
}

export async function getProductRatingsMap(
  productIds: (number | string)[],
): Promise<Record<string, RatingSummary>> {
  if (!productIds.length) return {}
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'reviews',
      limit: 500,
      pagination: false,
      where: {
        product: {
          in: productIds.map(Number).filter(Boolean),
        },
      },
      select: {
        product: true,
        rating: true,
      },
    })

    const acc = new Map<string, { sum: number; count: number }>()
    for (const doc of res.docs) {
      const pid = typeof doc.product === 'object' ? String(doc.product?.id) : String(doc.product)
      const current = acc.get(pid) || { sum: 0, count: 0 }
      current.sum += Number(doc.rating) || 0
      current.count += 1
      acc.set(pid, current)
    }

    const result: Record<string, RatingSummary> = {}
    for (const [pid, stats] of acc.entries()) {
      result[pid] = {
        average: Number((stats.sum / stats.count).toFixed(1)),
        count: stats.count,
      }
    }
    return result
  } catch {
    return {}
  }
}
