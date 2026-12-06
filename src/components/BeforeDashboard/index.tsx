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
      <div
        style={{
          margin: '14px 0',
          padding: '14px 18px',
          borderRadius: '10px',
          background: '#f2f8f5',
          border: '1px solid #cfe0d7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <span style={{ color: '#0f4c3a', fontSize: '14px' }}>
          <strong>Quick Upload &amp; Stock Manager:</strong> Add clothing listings with photos,
          sizes, stock units &amp; clean up sold-out items.
        </span>
        <Link
          href="/admin-studio"
          style={{
            background: '#ea580c',
            color: '#fff',
            padding: '8px 16px',
            borderRadius: '999px',
            fontWeight: 700,
            fontSize: '12px',
            textDecoration: 'none',
          }}
        >
          Open Product Upload Studio →
        </Link>
      </div>
      <ul className={`${baseClass}__instructions`}>
        <li>
          {'Manage departments in '}
          <Link href="/admin/collections/categories">Categories</Link>
          {' and detailed product records in '}
          <Link href="/admin/collections/products">Products</Link>.
        </li>
        <li>
          {'Moderate customer ratings & comments in '}
          <Link href="/admin/collections/reviews">Reviews</Link>
          {' and fulfill customer orders in '}
          <Link href="/admin/collections/orders">Orders</Link>.
        </li>
        <li>
          <SeedButton />
          {' to reset starter clothing data, then '}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">visit your Wassaki storefront</a>.
        </li>
      </ul>
    </div>
  )
}
