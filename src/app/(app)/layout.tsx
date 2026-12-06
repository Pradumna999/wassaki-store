import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { WassakiIntro } from '@/components/Wassaki/WassakiIntro'
import { WassakiLoginModal } from '@/components/Wassaki/WassakiLoginModal'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'
import './globals.css'

const baseUrl =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.NEXT_PUBLIC_VERCEL_URL
    ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
    : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  robots: {
    follow: true,
    index: true,
  },
  title: {
    default: 'Wassaki Collection | Wear Wassaki Wear Elegance',
    template: '%s | Wassaki Collection',
  },
  description:
    'Wear Wassaki Wear Elegance. Fashionably affordable styles curated for every moment.',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      className={[GeistSans.variable, GeistMono.variable].filter(Boolean).join(' ')}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/wassaki-logo.webp" rel="icon" type="image/webp" />
      </head>
      <body className="bg-background text-foreground antialiased">
        <Providers>
          <WassakiIntro />
          <WassakiLoginModal />
          <AdminBar />
          <LivePreviewListener />

          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
