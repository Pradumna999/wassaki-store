'use client'

import type { Product } from '@/payload-types'

import { GridTileImage } from '@/components/Grid/tile'
import { Media } from '@/components/Media'
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import NextImage from 'next/image'
import { useSearchParams } from 'next/navigation'
import type { DefaultDocumentIDType } from 'payload'
import React, { useEffect } from 'react'

type Props = {
  gallery: NonNullable<Product['gallery']>
  fallbackImageUrl?: string | null
  title?: string
}

export const Gallery: React.FC<Props> = ({ gallery, fallbackImageUrl, title }) => {
  const searchParams = useSearchParams()
  const [manualIndex, setManualIndex] = React.useState<number | null>(null)
  const [api, setApi] = React.useState<CarouselApi>()

  const searchString = searchParams.toString()
  const [prevSearch, setPrevSearch] = React.useState(searchString)
  if (searchString !== prevSearch) {
    setPrevSearch(searchString)
    setManualIndex(null)
  }

  const matchedIndex = React.useMemo(() => {
    const values = Array.from(searchParams.values())
    if (!values.length) return -1
    return gallery.findIndex((item) => {
      if (!item.variantOption) return false
      const variantID: DefaultDocumentIDType =
        typeof item.variantOption === 'object' ? item.variantOption.id : item.variantOption
      return Boolean(values.find((value) => value === String(variantID)))
    })
  }, [searchParams, gallery])

  const current = manualIndex ?? (matchedIndex !== -1 ? matchedIndex : 0)

  useEffect(() => {
    if (api && matchedIndex !== -1) {
      api.scrollTo(matchedIndex, true)
    }
  }, [matchedIndex, api])

  if (!gallery.length && fallbackImageUrl) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#dce6e1] bg-[#f2f8f5]">
        <NextImage
          src={fallbackImageUrl}
          alt={title || 'Wassaki clothing item'}
          fill
          unoptimized={fallbackImageUrl.startsWith('data:')}
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    )
  }

  return (
    <div>
      <div className="relative mb-5 aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#dce6e1] bg-[#f2f8f5]">
        <Media
          resource={gallery[current].image}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover"
          loading="eager"
          priority
        />
      </div>

      {gallery.length > 1 && (
        <Carousel setApi={setApi} className="w-full" opts={{ align: 'start', loop: false }}>
          <CarouselContent>
            {gallery.map((item, i) => {
              if (typeof item.image !== 'object') return null

              return (
                <CarouselItem
                  className="basis-1/5 cursor-pointer"
                  key={`${item.image.id}-${i}`}
                  onClick={() => setManualIndex(i)}
                >
                  <GridTileImage active={i === current} media={item.image} />
                </CarouselItem>
              )
            })}
          </CarouselContent>
        </Carousel>
      )}
    </div>
  )
}
