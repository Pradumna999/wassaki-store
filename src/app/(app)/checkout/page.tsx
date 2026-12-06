import type { Metadata } from 'next'

import { CheckoutPage } from '@/components/checkout/CheckoutPage'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React from 'react'

export default function Checkout() {
  return (
    <div className="container min-h-[80vh] py-6">
      <h1
        className="mb-2 text-2xl font-bold text-[#07164f] sm:text-3xl"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        Secure Checkout
      </h1>
      <p className="mb-6 text-xs text-[#737d97]">
        Review your delivery details and order summary below.
      </p>

      <CheckoutPage />
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Secure checkout at Wassaki Collection.',
  openGraph: mergeOpenGraph({
    title: 'Checkout',
    url: '/checkout',
  }),
  title: 'Checkout',
}
