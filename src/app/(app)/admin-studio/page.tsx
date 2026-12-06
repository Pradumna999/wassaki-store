import { checkRole } from '@/access/utilities'
import { AdminStudioClient } from '@/components/AdminStudio/AdminStudioClient'
import type { Category, Order, Product } from '@/payload-types'
import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin Product Studio',
  description: 'Upload clothing listings, manage stock units, and review orders.',
}

export default async function AdminStudioPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user || !checkRole(['admin'], user)) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#dce6e1] bg-white p-8 text-center shadow-sm">
          <h1
            className="text-2xl font-bold text-[#0f4c3a]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Admin Studio Access Required
          </h1>
          <p className="mt-2 text-xs text-[#5b7068]">
            Please sign in with an administrator account to upload clothing products, manage stock
            units, or delete sold-out listings.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/admin/login"
              className="rounded-full bg-[#0f4c3a] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ea580c]"
            >
              Admin Login
            </Link>
            <Link
              href="/"
              className="rounded-full border border-[#0f4c3a] px-5 py-2.5 text-xs font-bold text-[#0f4c3a] hover:bg-[#f2f8f5]"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    )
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

  return (
    <div className="container py-8">
      <AdminStudioClient
        initialProducts={productsRes.docs as Product[]}
        categories={categoriesRes.docs as Category[]}
        initialOrders={ordersRes.docs as Order[]}
      />
    </div>
  )
}
