'use client'

import { AddressItem } from '@/components/addresses/AddressItem'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { CheckoutForm } from '@/components/forms/CheckoutForm'
import { FormItem } from '@/components/forms/FormItem'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Media } from '@/components/Media'
import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cssVariables } from '@/cssVariables'
import type { Address, Product, Variant, VariantOption } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { useTheme } from '@/providers/Theme'
import { useAddresses, useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { Suspense, useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

const rawPublishableKey = (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '').trim()
const isStripeConfigured = Boolean(
  rawPublishableKey &&
    rawPublishableKey !== 'pk_test_' &&
    rawPublishableKey !== 'pk_live_' &&
    rawPublishableKey.length > 12,
)
const stripe = isStripeConfigured ? loadStripe(rawPublishableKey) : null

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth()
  const router = useRouter()
  const { cart } = useCart()
  const [error, setError] = useState<null | string>(null)
  const { theme } = useTheme()

  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const [paymentData, setPaymentData] = useState<null | Record<string, unknown>>(null)
  const { initiatePayment } = usePayments()
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddressState, setBillingAddressState] = useState<Partial<Address>>()
  const [billingAddressCleared, setBillingAddressCleared] = useState(false)
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isProcessingPayment, setProcessingPayment] = useState(false)

  const billingAddress =
    billingAddressState ??
    (!billingAddressCleared && !shippingAddress && addresses && addresses.length > 0
      ? addresses[0]
      : undefined)

  const setBillingAddress = useCallback<
    React.Dispatch<React.SetStateAction<Partial<Address> | undefined>>
  >((value) => {
    setBillingAddressState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value
      setBillingAddressCleared(!next)
      return next
    })
  }, [])

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const canGoToPayment = Boolean(
    isStripeConfigured &&
      (email || user) &&
      billingAddress &&
      (billingAddressSameAsShipping || shippingAddress),
  )

  useEffect(() => {
    return () => {
      setShippingAddress(undefined)
      setBillingAddressState(undefined)
      setBillingAddressCleared(false)
      setBillingAddressSameAsShipping(true)
      setEmail('')
      setEmailEditable(true)
    }
  }, [])

  const initiatePaymentIntent = useCallback(
    async (paymentID: string) => {
      try {
        const result = (await initiatePayment(paymentID, {
          additionalData: {
            ...(email ? { customerEmail: email } : {}),
            billingAddress,
            shippingAddress: billingAddressSameAsShipping ? billingAddress : shippingAddress,
          },
        })) as Record<string, unknown>

        if (result) {
          setPaymentData(result)
        }
      } catch (err) {
        let errorMessage = 'An error occurred while initiating payment.'
        try {
          const errorData = err instanceof Error ? JSON.parse(err.message) : {}
          if (errorData?.cause?.code === 'OutOfStock') {
            errorMessage = 'One or more items in your cart are out of stock.'
          }
        } catch {
          // Non-JSON error message
        }

        setError(errorMessage)
        toast.error(errorMessage)
      }
    },
    [billingAddress, billingAddressSameAsShipping, email, initiatePayment, shippingAddress],
  )

  if (cartIsEmpty && isProcessingPayment) {
    return (
      <div className="w-full items-center justify-center py-12">
        <div className="prose mb-8 max-w-none self-center text-center">
          <p className="text-[#07164f]">Processing your payment...</p>
        </div>
        <LoadingSpinner />
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="my-6 rounded-2xl border border-dashed border-[#cbd4e8] bg-[#eef3ff]/40 px-6 py-14 text-center">
        <p
          className="text-xl font-bold text-[#07164f]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Your cart is empty
        </p>
        <p className="mt-1.5 text-xs text-[#737d97]">
          Explore the Wassaki Collection and add your favourite styles before checking out.
        </p>
        <Button asChild className="mt-5 rounded-full bg-[#07164f] text-white hover:bg-[#2454ce]">
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="my-4 flex grow flex-col items-stretch justify-stretch gap-8 md:flex-row">
      <div className="flex basis-full flex-col justify-stretch gap-6 lg:basis-2/3">
        <div className="rounded-2xl border border-[#e7eaf2] bg-white p-6">
          <h2
            className="mb-4 text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            1. Contact Details
          </h2>

          {!user && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#eef3ff] p-4">
              <Button
                asChild
                className="border-[#07164f] text-[#07164f] hover:bg-white"
                variant="outline"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <span className="text-xs text-[#737d97]">or</span>
              <Link
                href="/create-account"
                className="text-xs font-bold text-[#2454ce] underline-offset-2 hover:underline"
              >
                Create an account
              </Link>
            </div>
          )}

          {user ? (
            <div className="rounded-xl bg-[#eef3ff] p-4 text-sm text-[#07164f]">
              <p className="font-semibold">{user.email}</p>
              <p className="mt-1 text-xs text-[#5369a8]">
                Not you?{' '}
                <Link className="font-semibold text-[#2454ce] underline" href="/logout">
                  Log out
                </Link>
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#e7eaf2] bg-[#eef3ff]/40 p-4">
              <p className="mb-3 text-xs text-[#59637b]">
                Enter your email to checkout as a guest.
              </p>

              <FormItem className="mb-4">
                <Label htmlFor="email" className="text-xs font-semibold text-[#07164f]">
                  Email Address
                </Label>
                <Input
                  disabled={!emailEditable}
                  id="email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                  className="border-[#d9dfed] bg-white"
                />
              </FormItem>

              <Button
                disabled={!email || !emailEditable}
                onClick={(e) => {
                  e.preventDefault()
                  setEmailEditable(false)
                }}
                className="rounded-xl bg-[#07164f] text-white hover:bg-[#2454ce]"
              >
                Continue as guest
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#e7eaf2] bg-white p-6">
          <h2
            className="mb-4 text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            2. Delivery &amp; Billing Address
          </h2>

          {billingAddress ? (
            <div className="mb-4">
              <AddressItem
                actions={
                  <Button
                    variant="outline"
                    disabled={Boolean(paymentData)}
                    onClick={(e) => {
                      e.preventDefault()
                      setBillingAddress(undefined)
                    }}
                  >
                    Remove
                  </Button>
                }
                address={billingAddress}
              />
            </div>
          ) : user ? (
            <CheckoutAddresses heading="Billing address" setAddress={setBillingAddress} />
          ) : (
            <CreateAddressModal
              disabled={!email || Boolean(emailEditable)}
              callback={(address) => {
                setBillingAddress(address)
              }}
              skipSubmission={true}
            />
          )}

          <div className="mt-4 flex items-center gap-3">
            <Checkbox
              id="shippingTheSameAsBilling"
              checked={billingAddressSameAsShipping}
              disabled={Boolean(paymentData || (!user && (!email || Boolean(emailEditable))))}
              onCheckedChange={(state) => {
                setBillingAddressSameAsShipping(state as boolean)
              }}
            />
            <Label htmlFor="shippingTheSameAsBilling" className="text-xs text-[#18213c]">
              Shipping is the same as billing
            </Label>
          </div>

          {!billingAddressSameAsShipping && (
            <div className="mt-4">
              {shippingAddress ? (
                <AddressItem
                  actions={
                    <Button
                      variant="outline"
                      disabled={Boolean(paymentData)}
                      onClick={(e) => {
                        e.preventDefault()
                        setShippingAddress(undefined)
                      }}
                    >
                      Remove
                    </Button>
                  }
                  address={shippingAddress}
                />
              ) : user ? (
                <CheckoutAddresses
                  heading="Shipping address"
                  description="Please select a shipping address."
                  setAddress={setShippingAddress}
                />
              ) : (
                <CreateAddressModal
                  callback={(address) => {
                    setShippingAddress(address)
                  }}
                  disabled={!email || Boolean(emailEditable)}
                  skipSubmission={true}
                />
              )}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#e7eaf2] bg-white p-6">
          <h2
            className="mb-4 text-xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            3. Payment
          </h2>

          {!isStripeConfigured || !stripe ? (
            <div className="rounded-xl border border-[#dce5ff] bg-[#eef3ff] p-5 text-[#07164f]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2454ce]" />
                <div>
                  <p
                    className="text-base font-bold text-[#07164f]"
                    style={{ fontFamily: 'Georgia, serif' }}
                  >
                    Online card payments are being finalized—please check back soon to complete
                    payment
                  </p>
                  <p className="mt-1.5 text-xs text-[#5369a8]">
                    Your cart items remain safely saved. For immediate order assistance, message
                    Wassaki Collection on WhatsApp at{' '}
                    <a
                      href="https://wa.me/917008106496"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#2454ce] underline"
                    >
                      +91 7008106496
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {!paymentData && (
                <Button
                  className="rounded-xl bg-[#07164f] px-6 py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#2454ce]"
                  disabled={!canGoToPayment}
                  onClick={(e) => {
                    e.preventDefault()
                    void initiatePaymentIntent('stripe')
                  }}
                >
                  Go to payment
                </Button>
              )}

              {!paymentData?.['clientSecret'] && error && (
                <div className="my-4">
                  <Message error={error} />

                  <Button
                    onClick={(e) => {
                      e.preventDefault()
                      router.refresh()
                    }}
                    variant="default"
                  >
                    Try again
                  </Button>
                </div>
              )}

              <Suspense fallback={<React.Fragment />}>
                {paymentData && typeof paymentData['clientSecret'] === 'string' && (
                  <div className="pt-2">
                    {error && <p className="mb-3 text-sm text-[#c43c58]">{`Error: ${error}`}</p>}
                    <Elements
                      options={{
                        appearance: {
                          theme: 'stripe',
                          variables: {
                            borderRadius: '8px',
                            colorPrimary: '#07164f',
                            gridColumnSpacing: '20px',
                            gridRowSpacing: '20px',
                            colorBackground:
                              theme === 'dark' ? '#0c1742' : cssVariables.colors.base0,
                            colorDanger: cssVariables.colors.error500,
                            colorDangerText: cssVariables.colors.error500,
                            colorIcon: theme === 'dark' ? cssVariables.colors.base0 : '#07164f',
                            colorText: theme === 'dark' ? '#eef3ff' : '#18213c',
                            colorTextPlaceholder: '#737d97',
                            fontFamily: 'Geist, sans-serif',
                            fontSizeBase: '16px',
                            fontWeightBold: '600',
                            fontWeightNormal: '500',
                            spacingUnit: '4px',
                          },
                        },
                        clientSecret: paymentData['clientSecret'],
                      }}
                      stripe={stripe}
                    >
                      <div className="flex flex-col gap-6">
                        <CheckoutForm
                          customerEmail={email}
                          billingAddress={billingAddress}
                          setProcessingPayment={setProcessingPayment}
                        />
                        <Button
                          variant="ghost"
                          className="self-start text-[#07164f]"
                          onClick={() => setPaymentData(null)}
                        >
                          Cancel payment
                        </Button>
                      </div>
                    </Elements>
                  </div>
                )}
              </Suspense>
            </>
          )}
        </div>
      </div>

      {!cartIsEmpty && (
        <div className="flex basis-full flex-col gap-6 rounded-2xl border border-[#dce5ff] bg-[#eef3ff]/60 p-6 lg:basis-1/3 lg:self-start">
          <h2
            className="text-2xl font-bold text-[#07164f]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Order Summary
          </h2>
          <div className="space-y-4">
            {cart?.items?.map((item, index) => {
              if (typeof item.product === 'object' && item.product) {
                const product = item.product as Product
                const { meta, title, gallery } = product
                const quantity = item.quantity
                const variant = item.variant as Variant | number | null | undefined

                if (!quantity) return null

                let image = gallery?.[0]?.image || meta?.image
                let price = product?.priceInUSD

                const isVariant = Boolean(variant) && typeof variant === 'object'

                if (isVariant && variant) {
                  price = variant?.priceInUSD

                  const imageVariant = product.gallery?.find((galleryItem) => {
                    if (!galleryItem.variantOption) return false
                    const variantOptionID =
                      typeof galleryItem.variantOption === 'object'
                        ? galleryItem.variantOption.id
                        : galleryItem.variantOption

                    const hasMatch = variant?.options?.some((option: number | VariantOption) => {
                      if (typeof option === 'object') return option.id === variantOptionID
                      return option === variantOptionID
                    })

                    return hasMatch
                  })

                  if (imageVariant && typeof imageVariant.image !== 'string') {
                    image = imageVariant.image
                  }
                }

                return (
                  <div className="flex items-start gap-3.5" key={item.id || index}>
                    <div className="flex h-20 w-16 shrink-0 items-stretch justify-stretch overflow-hidden rounded-lg border border-[#dce5ff] bg-white">
                      <div className="relative h-full w-full">
                        {image && typeof image !== 'string' && (
                          <Media className="" fill imgClassName="object-cover" resource={image} />
                        )}
                      </div>
                    </div>
                    <div className="flex grow items-center justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-bold text-[#07164f]">{title}</p>
                        {isVariant && variant && (
                          <p className="text-xs text-[#5369a8] capitalize">
                            {variant.options
                              ?.map((option: number | VariantOption) => {
                                if (typeof option === 'object') return option.label
                                return null
                              })
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        )}
                        <div className="text-xs text-[#737d97]">Qty: {quantity}</div>
                      </div>

                      {typeof price === 'number' && (
                        <Price amount={price} className="text-sm font-bold text-[#07164f]" />
                      )}
                    </div>
                  </div>
                )
              }
              return null
            })}
          </div>
          <hr className="border-[#dce5ff]" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5369a8]">
              Total
            </span>
            <Price
              className="text-2xl font-bold text-[#07164f]"
              amount={cart.subtotal || 0}
            />
          </div>
        </div>
      )}
    </div>
  )
}
