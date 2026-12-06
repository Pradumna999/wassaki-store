import type { Metadata } from 'next'

import { Button } from '@/components/ui/button'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { AccountForm } from '@/components/forms/AccountForm'
import { Order } from '@/payload-types'
import { OrderItem } from '@/components/OrderItem'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'

export default async function AccountPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  let orders: Order[] | null = null

  if (!user) {
    redirect(
      `/login?warning=${encodeURIComponent('Please login to access your account settings.')}`,
    )
  }

  try {
    const ordersResult = await payload.find({
      collection: 'orders',
      limit: 5,
      user,
      overrideAccess: false,
      pagination: false,
      where: {
        customer: {
          equals: user?.id,
        },
      },
    })

    orders = ordersResult?.docs || []
  } catch (error) {
    // when deploying this template on Payload Cloud, this page needs to build before the APIs are live
    // so swallow the error here and simply render the page with fallback data where necessary
    // in production you may want to redirect to a 404  page or at least log the error somewhere
    // console.error(error)
  }

  return (
    <>
      <div className="rounded-2xl border border-[#dce6e1] bg-white p-8 shadow-[0_4px_20px_rgba(15,76,58,0.04)]">
        <h1
          className="mb-6 text-2xl sm:text-3xl font-bold text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Account Settings
        </h1>
        <AccountForm />
      </div>

      <div className="rounded-2xl border border-[#dce6e1] bg-white p-8 shadow-[0_4px_20px_rgba(15,76,58,0.04)]">
        <h2
          className="mb-4 text-2xl sm:text-3xl font-bold text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Recent Orders
        </h2>

        <div className="mb-6 text-xs text-[#5b7068]">
          <p>
            These are the most recent orders you have placed with Wassaki Collection.
          </p>
        </div>

        {(!orders || !Array.isArray(orders) || orders?.length === 0) && (
          <p className="mb-6 text-sm text-[#5b7068]">You have no orders yet.</p>
        )}

        {orders && orders.length > 0 && (
          <ul className="mb-6 flex flex-col gap-4">
            {orders?.map((order) => (
              <li key={order.id}>
                <OrderItem order={order} />
              </li>
            ))}
          </ul>
        )}

        <Button asChild className="rounded-xl bg-[#0f4c3a] text-white hover:bg-[#ea580c]">
          <Link href="/orders">View all orders</Link>
        </Button>
      </div>
    </>
  )
}

export const metadata: Metadata = {
  description: 'Create an account or log in to your existing account.',
  openGraph: mergeOpenGraph({
    title: 'Account',
    url: '/account',
  }),
  title: 'Account',
}
