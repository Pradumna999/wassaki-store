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
        <h4 style={{ fontFamily: 'Georgia, serif', color: '#0f4c3a' }}>
          Welcome to Wassaki Collection Admin Studio
        </h4>
      </Banner>
      <p style={{ marginBottom: '10px' }}>
        Manage your <strong>Wassaki Collection</strong> clothing listings for{' '}
        <strong>Women, Men &amp; Children</strong>, customer reviews, and orders:
      </p>
      <ul className={`${baseClass}__instructions`}>
        <li>
          {'Add or manage departments in '}
          <Link href="/admin/collections/categories">Categories</Link>
          {' and upload clothing products in '}
          <Link href="/admin/collections/products">Products</Link>
          {
            ' (attach uploaded Media when BLOB_READ_WRITE_TOKEN is set on Vercel, or paste an image link in External / Fallback Image URL).'
          }
        </li>
        <li>
          {'Moderate customer ratings & comments in '}
          <Link href="/admin/collections/reviews">Reviews</Link>
          {' and fulfill orders in '}
          <Link href="/admin/collections/orders">Orders</Link>.
        </li>
        <li>
          <SeedButton />
          {' to reset starter clothing data, then '}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">visit your Wassaki storefront</a>
          {' to preview the live site.'}
        </li>
      </ul>
    </div>
  )
}
