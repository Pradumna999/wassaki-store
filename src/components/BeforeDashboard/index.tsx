import { Banner } from '@payloadcms/ui'
import Link from 'next/link'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

export const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4 style={{ fontFamily: 'Georgia, serif', color: '#07164f' }}>
          Welcome to Wassaki Collection Dashboard
        </h4>
      </Banner>
      <p style={{ marginBottom: '10px' }}>
        Manage your <strong>Wassaki Collection</strong> catalogue, categories, customer orders, and
        storefront pages:
      </p>
      <ul className={`${baseClass}__instructions`}>
        <li>
          <SeedButton />
          {' to populate starter products and pages, then '}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">visit your Wassaki storefront</a>
          {' to preview the live experience.'}
        </li>
        <li>
          {'Add or organize collections in '}
          <Link href="/admin/collections/categories">Categories</Link>
          {' and '}
          <Link href="/admin/collections/products">Products</Link>
          {' (including size/color variants and gallery images).'}
        </li>
        <li>
          {'When ready to accept live card payments, update your '}
          <a
            href="https://dashboard.stripe.com/apikeys"
            rel="noopener noreferrer"
            target="_blank"
          >
            Stripe API Keys
          </a>
          {' in your deployment environment variables.'}
        </li>
      </ul>
    </div>
  )
}
