import type { Metadata } from 'next'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: 'Wear Wassaki Wear Elegance. Fashionably affordable styles curated for every moment.',
  images: [
    {
      url: '/wassaki-logo.webp',
    },
  ],
  siteName: 'Wassaki Collection',
  title: 'Wassaki Collection | Wear Wassaki Wear Elegance',
}

export const mergeOpenGraph = (og?: Partial<Metadata['openGraph']>): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
