'use client'

import type { Category, Order, Product, Variant } from '@/payload-types'
import { PackagePlus, Plus, RefreshCw, ShoppingBag, Trash2, Upload } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'
import { toast } from 'sonner'

type Props = {
  initialProducts: Product[]
  categories: Category[]
  initialOrders: Order[]
}

const SIZE_PRESETS = ['Small', 'Medium', 'Large', 'X Large', 'Free Size', '2-3Y', '4-5Y', '6-7Y']

export const AdminStudioClient: React.FC<Props> = ({
  initialProducts,
  categories,
  initialOrders,
}) => {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [orders, setOrders] = useState<Order[]>(initialOrders)

  // New Product Form State
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState<string>(
    categories[0] ? String(categories[0].id) : '',
  )
  const [price, setPrice] = useState('')
  const [compareAtPrice, setCompareAtPrice] = useState('')
  const [inventory, setInventory] = useState('20')
  const [fabric, setFabric] = useState('')
  const [occasion, setOccasion] = useState('')
  const [careInstructions, setCareInstructions] = useState(
    'Gentle wash or dry clean. Follow the garment care label.',
  )
  const [description, setDescription] = useState('')
  const [externalImageUrl, setExternalImageUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['Small', 'Medium', 'Large', 'X Large'])
  const [submitting, setSubmitting] = useState(false)
  const [stockDrafts, setStockDrafts] = useState<Record<number, string>>({})
  const [busyId, setBusyId] = useState<number | null>(null)

  const refreshData = async () => {
    const res = await fetch('/api/admin/products', { credentials: 'include' })
    if (res.ok) {
      const data = await res.json()
      setProducts(data.products || [])
      setOrders(data.orders || [])
    }
  }

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    )
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setImageFile(file)
    if (file) {
      const reader = new FileReader()
      reader.onload = () => setPreviewUrl(String(reader.result || ''))
      reader.readAsDataURL(file)
    } else {
      setPreviewUrl(null)
    }
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !price) {
      toast.error('Please enter a product title and price.')
      return
    }

    setSubmitting(true)
    try {
      const form = new FormData()
      form.append('title', title.trim())
      form.append('price', price)
      if (compareAtPrice) form.append('compareAtPrice', compareAtPrice)
      form.append('inventory', inventory || '0')
      if (categoryId) form.append('categoryId', categoryId)
      if (fabric.trim()) form.append('fabric', fabric.trim())
      if (occasion.trim()) form.append('occasion', occasion.trim())
      if (careInstructions.trim()) form.append('careInstructions', careInstructions.trim())
      if (description.trim()) form.append('description', description.trim())
      if (externalImageUrl.trim()) form.append('externalImageUrl', externalImageUrl.trim())
      if (selectedSizes.length > 0) form.append('sizes', selectedSizes.join(','))
      if (imageFile) form.append('image', imageFile)

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        credentials: 'include',
        body: form,
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data?.error || 'Could not upload product.')
        return
      }

      toast.success(`"${title}" uploaded and published to storefront!`)
      setTitle('')
      setPrice('')
      setCompareAtPrice('')
      setInventory('20')
      setFabric('')
      setOccasion('')
      setDescription('')
      setExternalImageUrl('')
      setImageFile(null)
      setPreviewUrl(null)
      await refreshData()
    } catch {
      toast.error('Network error while uploading product.')
    } finally {
      setSubmitting(false)
    }
  }

  const getProductTotalStock = (prod: Product): number => {
    if (prod.enableVariants && prod.variants?.docs?.length) {
      return prod.variants.docs.reduce<number>((sum, v) => {
        if (typeof v === 'object' && v) {
          return sum + Math.max(0, Number((v as Variant).inventory) || 0)
        }
        return sum
      }, 0)
    }
    return Math.max(0, Number(prod.inventory) || 0)
  }

  const handleUpdateStock = async (prod: Product, addUnits?: number) => {
    setBusyId(prod.id)
    try {
      const payloadBody =
        typeof addUnits === 'number'
          ? { addUnits }
          : { inventory: Math.max(0, Number(stockDrafts[prod.id] ?? prod.inventory ?? 0)) }

      const res = await fetch(`/api/admin/products/${prod.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        toast.error(d?.error || 'Failed to update stock.')
        return
      }
      toast.success(`Updated stock for ${prod.title}`)
      await refreshData()
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteProduct = async (prod: Product) => {
    setBusyId(prod.id)
    try {
      const res = await fetch(`/api/admin/products/${prod.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        toast.error(d?.error || 'Failed to delete product.')
        return
      }
      toast.success(`Deleted "${prod.title}"`)
      setProducts((prev) => prev.filter((p) => p.id !== prod.id))
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteSoldOut = async () => {
    const res = await fetch('/api/admin/products?soldOutOnly=true', {
      method: 'DELETE',
      credentials: 'include',
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      toast.error(data?.error || 'Could not clear sold-out items.')
      return
    }
    toast.success(`Deleted ${data.deletedCount || 0} sold-out product(s).`)
    await refreshData()
  }

  const soldOutCount = products.filter((p) => getProductTotalStock(p) <= 0).length

  return (
    <div className="space-y-10">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0f4c3a] to-[#ea580c] p-6 text-white shadow-md">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#fed7aa]">
            Wassaki Collection Seller Control
          </p>
          <h1 className="mt-1 text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
            Product Upload &amp; Inventory Studio
          </h1>
          <p className="mt-1 text-xs text-white/90">
            Upload clothing listings with images, sizes, prices &amp; stock units, or remove sold-out
            items.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
          >
            Payload CMS Admin
          </Link>
          <Link
            href="/shop"
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0f4c3a] transition hover:bg-[#f2f8f5]"
          >
            View Live Store →
          </Link>
        </div>
      </div>

      {/* Upload New Product Form */}
      <section className="rounded-2xl border border-[#dce6e1] bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center gap-2 border-b border-[#dce6e1] pb-3">
          <PackagePlus className="h-5 w-5 text-[#ea580c]" />
          <h2 className="text-xl font-bold text-[#0f4c3a]" style={{ fontFamily: 'Georgia, serif' }}>
            Upload New Clothing Product
          </h2>
        </div>

        <form onSubmit={handleCreateProduct} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">Product Title*</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Saffron Silk Festive Kurta"
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Department (Women / Men / Children)*
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-[#cfe0d7] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">Selling Price ($)*</label>
            <input
              type="number"
              step="0.01"
              min="0.5"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 29.99"
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Compare-at MRP ($) <span className="font-normal text-[#5b7068]">(optional)</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="e.g. 42.00"
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Number of Units (per selected size, or total if no sizes)*
            </label>
            <input
              type="number"
              min="0"
              required
              value={inventory}
              onChange={(e) => setInventory(e.target.value)}
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">Fabric / Material</label>
            <input
              type="text"
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="e.g. 100% Pure Cotton Linen"
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">Occasion / Edit</label>
            <input
              type="text"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="e.g. Festive Edit, Everyday Wear"
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">Care Instructions</label>
            <input
              type="text"
              value={careInstructions}
              onChange={(e) => setCareInstructions(e.target.value)}
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-[#0f4c3a]">
              Available Clothing Sizes
            </label>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((sz) => {
                const active = selectedSizes.includes(sz)
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'border-[#0f4c3a] bg-[#0f4c3a] text-white'
                        : 'border-[#cfe0d7] bg-white text-[#0f4c3a] hover:border-[#ea580c]'
                    }`}
                  >
                    {sz}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Product Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the garment silhouette, embroidery, comfort, and fit..."
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Upload Product Photo (File)
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#0f4c3a]/40 bg-[#f2f8f5] px-4 py-3 text-xs font-semibold text-[#0f4c3a] hover:border-[#ea580c]">
              <Upload className="h-4 w-4 text-[#ea580c]" />
              <span>{imageFile ? imageFile.name : 'Choose an image file from device...'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0f4c3a]">
              Or Image URL <span className="font-normal text-[#5b7068]">(optional)</span>
            </label>
            <input
              type="text"
              value={externalImageUrl}
              onChange={(e) => setExternalImageUrl(e.target.value)}
              placeholder="https://... or /products/..."
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c3a]"
            />
          </div>

          {(previewUrl || externalImageUrl) && (
            <div className="md:col-span-2 flex items-center gap-4 rounded-xl bg-[#f2f8f5] p-3 border border-[#dce6e1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl || externalImageUrl}
                alt="Preview"
                className="h-20 w-16 rounded-lg object-cover border border-[#cfe0d7]"
              />
              <span className="text-xs text-[#5b7068]">Product image preview ready</span>
            </div>
          )}

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#ea580c] py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0f4c3a] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Uploading & Publishing...' : 'Publish Clothing Product'}
            </button>
          </div>
        </form>
      </section>

      {/* Product Inventory & Sold-Out Cleanup */}
      <section className="rounded-2xl border border-[#dce6e1] bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#dce6e1] pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#0f4c3a]" />
            <h2
              className="text-xl font-bold text-[#0f4c3a]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Listed Clothing &amp; Stock Control ({products.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d7] px-3.5 py-1.5 text-xs font-semibold text-[#0f4c3a] hover:bg-[#f2f8f5] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            {soldOutCount > 0 && (
              <button
                type="button"
                onClick={handleDeleteSoldOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c43c58] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#9f2d47] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete All Sold-Out ({soldOutCount})
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-[#dce6e1]">
          {products.map((prod) => {
            const totalStock = getProductTotalStock(prod)
            const firstGallery =
              typeof prod.gallery?.[0]?.image === 'object' ? prod.gallery[0].image?.url : null
            const thumb = firstGallery || prod.externalImageUrl
            const isSoldOut = totalStock <= 0
            const deptTitle =
              prod.categories?.[0] && typeof prod.categories[0] === 'object'
                ? (prod.categories[0] as Category).title
                : 'General'

            return (
              <div
                key={prod.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="flex items-center gap-3.5 min-w-[220px] flex-1">
                  <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-[#dce6e1] bg-[#f2f8f5]">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt={prod.title} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <Link
                      href={`/products/${prod.slug}`}
                      className="text-sm font-bold text-[#0f4c3a] hover:text-[#ea580c]"
                    >
                      {prod.title}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#5b7068]">
                      <span>{deptTitle}</span>
                      <span>·</span>
                      <span>
                        ${((Number(prod.priceInUSD) || 0) / 100).toFixed(2)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isSoldOut
                            ? 'bg-[#fee2e2] text-[#c43c58]'
                            : totalStock <= 5
                              ? 'bg-[#fff4ed] text-[#ea580c]'
                              : 'bg-[#f2f8f5] text-[#15614a]'
                        }`}
                      >
                        {isSoldOut ? 'OUT OF STOCK (0)' : `${totalStock} units left`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === prod.id}
                    onClick={() => handleUpdateStock(prod, 10)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#0f4c3a] bg-[#f2f8f5] px-2.5 py-1.5 text-xs font-bold text-[#0f4c3a] hover:bg-[#0f4c3a] hover:text-white cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    10 Units
                  </button>

                  <input
                    type="number"
                    min="0"
                    placeholder="Qty"
                    value={stockDrafts[prod.id] ?? ''}
                    onChange={(e) =>
                      setStockDrafts((prev) => ({ ...prev, [prod.id]: e.target.value }))
                    }
                    className="w-20 rounded-lg border border-[#cfe0d7] px-2.5 py-1.5 text-xs"
                  />

                  <button
                    type="button"
                    disabled={busyId === prod.id || stockDrafts[prod.id] === undefined}
                    onClick={() => handleUpdateStock(prod)}
                    className="rounded-lg bg-[#0f4c3a] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ea580c] disabled:opacity-50 cursor-pointer"
                  >
                    Set
                  </button>

                  <button
                    type="button"
                    disabled={busyId === prod.id}
                    onClick={() => handleDeleteProduct(prod)}
                    title="Delete product"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#fee2e2] bg-[#fee2e2]/60 px-2.5 py-1.5 text-xs font-bold text-[#c43c58] hover:bg-[#c43c58] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Customer Orders */}
      <section className="rounded-2xl border border-[#dce6e1] bg-white p-6 shadow-xs">
        <h2
          className="mb-4 text-xl font-bold text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Recent Customer Orders ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-xs text-[#5b7068]">No orders placed yet.</p>
        ) : (
          <div className="divide-y divide-[#dce6e1] text-xs">
            {orders.map((order) => {
              const customerName =
                (typeof order.customer === 'object' && order.customer?.name) ||
                `${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}`.trim() ||
                order.customerEmail ||
                'Customer'

              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <span className="font-bold text-[#0f4c3a]">Order #{order.id}</span> ·{' '}
                    <span className="font-semibold text-[#13261f]">{customerName}</span>{' '}
                    <span className="text-[#5b7068]">
                      ({order.shippingAddress?.phone || order.customerEmail})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#0f4c3a]">
                      ${((Number(order.amount) || 0) / 100).toFixed(2)}
                    </span>
                    <span className="rounded-full bg-[#fff4ed] px-2.5 py-0.5 font-semibold uppercase text-[#ea580c]">
                      {order.status || 'processing'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
