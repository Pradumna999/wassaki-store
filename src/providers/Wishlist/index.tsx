'use client'

import React, { createContext, useCallback, useContext, useSyncExternalStore } from 'react'
import { toast } from 'sonner'

export type WishlistItem = {
  id: number | string
  slug: string
  title: string
  priceInUSD?: number | null
  compareAtPriceInUSD?: number | null
  imageUrl?: string | null
  imageAlt?: string | null
  categoryLabel?: string | null
}

type WishlistContextType = {
  items: WishlistItem[]
  isWishlisted: (id: number | string) => boolean
  toggleWishlist: (item: WishlistItem) => void
  removeFromWishlist: (id: number | string) => void
  clearWishlist: () => void
  count: number
}

const STORAGE_KEY = 'wassaki-wishlist'
const EMPTY_ITEMS: WishlistItem[] = []
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedItems: WishlistItem[] = EMPTY_ITEMS

function getSnapshot(): WishlistItem[] {
  if (typeof window === 'undefined') return EMPTY_ITEMS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) return cachedItems
    cachedRaw = raw
    if (!raw) {
      cachedItems = EMPTY_ITEMS
      return cachedItems
    }
    const parsed = JSON.parse(raw)
    cachedItems = Array.isArray(parsed) ? (parsed as WishlistItem[]) : EMPTY_ITEMS
    return cachedItems
  } catch {
    return EMPTY_ITEMS
  }
}

function getServerSnapshot(): WishlistItem[] {
  return EMPTY_ITEMS
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback()
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage)
  }
  return () => {
    listeners.delete(callback)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage)
    }
  }
}

function writeItems(next: WishlistItem[]) {
  const serialized = JSON.stringify(next)
  cachedRaw = serialized
  cachedItems = next
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // Ignore quota errors
  }
  listeners.forEach((listener) => listener())
}

const WishlistContext = createContext<WishlistContextType>({
  items: EMPTY_ITEMS,
  isWishlisted: () => false,
  toggleWishlist: () => {},
  removeFromWishlist: () => {},
  clearWishlist: () => {},
  count: 0,
})

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const isWishlisted = useCallback(
    (id: number | string) => items.some((entry) => String(entry.id) === String(id)),
    [items],
  )

  const toggleWishlist = useCallback((item: WishlistItem) => {
    const current = getSnapshot()
    const exists = current.some((entry) => String(entry.id) === String(item.id))
    if (exists) {
      writeItems(current.filter((entry) => String(entry.id) !== String(item.id)))
      toast.info('Removed from Wishlist')
    } else {
      writeItems([item, ...current])
      toast.success('Added to Wishlist')
    }
  }, [])

  const removeFromWishlist = useCallback((id: number | string) => {
    const current = getSnapshot()
    writeItems(current.filter((entry) => String(entry.id) !== String(id)))
    toast.info('Removed from Wishlist')
  }, [])

  const clearWishlist = useCallback(() => {
    writeItems([])
  }, [])

  return (
    <WishlistContext.Provider
      value={{
        items,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        count: items.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = (): WishlistContextType => useContext(WishlistContext)
