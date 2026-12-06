'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { getSafeRedirect } from 'payload/shared'
import React, { useCallback, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  identifier: string
  password: string
  otpCode: string
}

export const LoginForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const redirectTo = useMemo(
    () =>
      getSafeRedirect({
        fallbackTo: '/account',
        redirectTo: searchParams.get('redirect') ?? '',
      }),
    [searchParams],
  )
  const { login, sendOtp } = useAuth()
  const router = useRouter()

  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone')
  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp')
  const [otpSent, setOtpSent] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    getValues,
    resetField,
  } = useForm<FormData>()

  const switchMethod = (method: 'phone' | 'email') => {
    setLoginMethod(method)
    setError(null)
    setOtpSent(false)
    setDemoOtpHint(null)
    resetField('identifier')
    resetField('otpCode')
  }

  const handleSendOtp = async () => {
    setError(null)
    const identifier = (getValues('identifier') || '').trim()
    if (!identifier) {
      setError(
        loginMethod === 'phone'
          ? 'Please enter your registered 10-digit phone number.'
          : 'Please enter your registered email address.',
      )
      return
    }

    setSendingOtp(true)
    try {
      const res = await sendOtp({ identifier, purpose: 'login' })
      setOtpSent(true)
      setDemoOtpHint(res.demoOtp || null)
      toast.success(
        res.demoOtp
          ? `OTP sent! Verification code: ${res.demoOtp}`
          : 'A 6-digit verification OTP has been sent.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.')
    } finally {
      setSendingOtp(false)
    }
  }

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      try {
        if (authMode === 'otp') {
          if (!otpSent) {
            setError('Please click "Send OTP" first to receive your verification code.')
            return
          }
          await login({ identifier: data.identifier, otpCode: data.otpCode })
        } else {
          await login({ identifier: data.identifier, password: data.password })
        }
        toast.success('Signed in successfully!')
        router.push(redirectTo)
        router.refresh()
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'There was an error with the credentials provided. Please try again.',
        )
      }
    },
    [authMode, login, otpSent, redirectTo, router],
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Message className="mb-4" error={error} />

      <div
        className="mb-4 flex gap-1 rounded-xl bg-[#f2f8f5] p-1 border border-[#dce6e1]"
        role="tablist"
        aria-label="Choose sign in method"
      >
        <button
          type="button"
          role="tab"
          aria-selected={loginMethod === 'phone'}
          onClick={() => switchMethod('phone')}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
            loginMethod === 'phone'
              ? 'bg-[#0f4c3a] text-white shadow-sm'
              : 'text-[#5b7068] hover:text-[#0f4c3a]'
          }`}
        >
          Phone Number
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={loginMethod === 'email'}
          onClick={() => switchMethod('email')}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
            loginMethod === 'email'
              ? 'bg-[#0f4c3a] text-white shadow-sm'
              : 'text-[#5b7068] hover:text-[#0f4c3a]'
          }`}
        >
          Email Address
        </button>
      </div>

      <div className="mb-5 flex justify-center gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => {
            setAuthMode('otp')
            setError(null)
          }}
          className={`rounded-full px-3.5 py-1 font-semibold transition cursor-pointer ${
            authMode === 'otp'
              ? 'bg-[#ea580c] text-white'
              : 'bg-[#fff4ed] text-[#c2410c] hover:bg-[#fed7aa]/50'
          }`}
        >
          Verify with OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode('password')
            setError(null)
          }}
          className={`rounded-full px-3.5 py-1 font-semibold transition cursor-pointer ${
            authMode === 'password'
              ? 'bg-[#ea580c] text-white'
              : 'bg-[#fff4ed] text-[#c2410c] hover:bg-[#fed7aa]/50'
          }`}
        >
          Use Password
        </button>
      </div>

      <div className="flex flex-col gap-5">
        <FormItem>
          <Label htmlFor="identifier" className="text-xs font-semibold text-[#0f4c3a]">
            {loginMethod === 'phone' ? 'Registered Phone Number' : 'Registered Email Address'}
          </Label>
          <div className="flex gap-2">
            <Input
              id="identifier"
              type={loginMethod === 'phone' ? 'tel' : 'email'}
              placeholder={
                loginMethod === 'phone' ? '10-digit number e.g. +91 9876543210' : 'you@example.com'
              }
              {...register('identifier', {
                required:
                  loginMethod === 'phone'
                    ? 'Phone number is required.'
                    : 'Email address is required.',
              })}
              className="border-[#cfe0d7] bg-white"
            />
            {authMode === 'otp' && (
              <Button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="shrink-0 rounded-xl bg-[#ea580c] px-4 text-xs font-bold text-white hover:bg-[#0f4c3a] cursor-pointer"
              >
                {sendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
              </Button>
            )}
          </div>
          {errors.identifier && <FormError message={errors.identifier.message} />}
        </FormItem>

        {authMode === 'otp' ? (
          <div className="space-y-2">
            {demoOtpHint && (
              <div className="rounded-xl border border-[#fed7aa] bg-[#fff4ed] px-3.5 py-2.5 text-xs text-[#c2410c]">
                Verification OTP sent: <strong className="tracking-widest">{demoOtpHint}</strong>
              </div>
            )}
            <FormItem>
              <Label htmlFor="otpCode" className="text-xs font-semibold text-[#0f4c3a]">
                6-Digit Verification OTP
              </Label>
              <Input
                id="otpCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                {...register('otpCode', {
                  required: authMode === 'otp' ? 'Please enter the 6-digit OTP.' : false,
                })}
                className="border-[#cfe0d7] bg-white tracking-widest"
              />
              {errors.otpCode && <FormError message={errors.otpCode.message} />}
            </FormItem>
          </div>
        ) : (
          <FormItem>
            <Label htmlFor="password" className="text-xs font-semibold text-[#0f4c3a]">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              {...register('password', {
                required: authMode === 'password' ? 'Please provide a password.' : false,
              })}
              className="border-[#cfe0d7] bg-white"
            />
            {errors.password && <FormError message={errors.password.message} />}
          </FormItem>
        )}

        <div className="text-xs text-[#5b7068]">
          Forgot your password?{' '}
          <Link
            href={`/forgot-password${allParams}`}
            className="font-semibold text-[#ea580c] hover:underline"
          >
            Reset it here
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          className="flex-1 rounded-xl bg-[#0f4c3a] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ea580c] cursor-pointer"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Verifying...' : 'Sign In'}
        </Button>
        <Button
          asChild
          variant="outline"
          className="flex-1 rounded-xl border-[#0f4c3a] py-5 text-xs font-bold uppercase tracking-wider text-[#0f4c3a] hover:bg-[#f2f8f5]"
        >
          <Link href={`/create-account${allParams}`}>Create Account</Link>
        </Button>
      </div>
    </form>
  )
}
