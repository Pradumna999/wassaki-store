import React from 'react'

export const BeforeLogin: React.FC = () => {
  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: '12px',
        background: '#eef3ff',
        border: '1px solid #dce5ff',
        color: '#07164f',
        marginBottom: '16px',
      }}
    >
      <p style={{ margin: 0, lineHeight: 1.55, fontSize: '14px' }}>
        <b style={{ fontFamily: 'Georgia, serif', fontSize: '16px' }}>
          Welcome to Wassaki Collection Admin!
        </b>
        <br />
        {' Sign in to manage products, categories, orders, and storefront content. Customers should '}
        <a
          href={`${process.env.PAYLOAD_PUBLIC_SERVER_URL || ''}/login`}
          style={{ color: '#2454ce', fontWeight: 600, textDecoration: 'underline' }}
        >
          log in to the storefront
        </a>
        {' to access their account and order history.'}
      </p>
    </div>
  )
}
