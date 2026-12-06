import Link from 'next/link'
import React from 'react'

export const BeforeLogin: React.FC = () => {
  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: '12px',
        background: '#f2f8f5',
        border: '1px solid #cfe0d7',
        color: '#0f4c3a',
        marginBottom: '16px',
      }}
    >
      <p style={{ margin: 0, lineHeight: 1.55, fontSize: '14px' }}>
        <b style={{ fontFamily: 'Georgia, serif', fontSize: '16px' }}>
          Welcome to Wassaki Collection Admin!
        </b>
        <br />
        {
          ' Sign in to upload clothing listings, manage Women / Men / Children categories, and fulfill orders. Customers should '
        }
        <Link
          href="/login"
          style={{ color: '#ea580c', fontWeight: 600, textDecoration: 'underline' }}
        >
          log in to the storefront
        </Link>
        {' using their phone number or email.'}
      </p>
    </div>
  )
}
