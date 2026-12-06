import { AuthProvider } from '@/providers/Auth'
import { EcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'
import { stripeAdapterClient } from '@payloadcms/plugin-ecommerce/payments/stripe'
import React from 'react'

import { HeaderThemeProvider } from './HeaderTheme'
import { LoginModalProvider } from './LoginModal'
import { ThemeProvider } from './Theme'
import { WishlistProvider } from './Wishlist'
import { SonnerProvider } from '@/providers/Sonner'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HeaderThemeProvider>
          <WishlistProvider>
            <LoginModalProvider>
              <SonnerProvider />
              <EcommerceProvider
                enableVariants={true}
                api={{
                  cartsFetchQuery: {
                    depth: 2,
                    populate: {
                      products: {
                        slug: true,
                        title: true,
                        gallery: true,
                        inventory: true,
                      },
                      variants: {
                        title: true,
                        inventory: true,
                      },
                    },
                  },
                }}
                paymentMethods={[
                  stripeAdapterClient({
                    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
                  }),
                ]}
              >
                {children}
              </EcommerceProvider>
            </LoginModalProvider>
          </WishlistProvider>
        </HeaderThemeProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
