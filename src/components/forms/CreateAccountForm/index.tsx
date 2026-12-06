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
import React, { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  name: string
  phone: string
  email: string
  otpCode: string
  password: string
  passwordConfirm: string
}

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const { create, sendOtp } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otpSentFor, setOtpSentFor] = useState<string | null>(null)
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
  } = useForm<FormData>()

  const handleSendOtp = async () => {
    setError(null)
    const target = (getValues('phone') || getValues('email') || '').trim()
    if (!target) {
      setError('Enter your phone number or email first to receive an OTP.')
      return
    }

    setSendingOtp(true)
    try {
      const res = await sendOtp({ identifier: target, purpose: 'register' })
      setOtpSentFor(target)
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
      if (!data.email?.trim() && !data.phone?.trim()) {
        setError('Please provide at least a valid phone number or an email address.')
        return
      }
      if (!otpSentFor || !data.otpCode?.trim()) {
        setError('Please request and enter the 6-digit verification OTP.')
        return
      }

      setLoading(true)
      try {
        await create({
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          password: data.password,
          passwordConfirm: data.passwordConfirm,
          otpCode: data.otpCode.trim(),
          otpIdentifier: otpSentFor,
        })

        toast.success('Account created & verified!')
        const redirect = getSafeRedirect({
          fallbackTo: `/account?success=${encodeURIComponent('Account created successfully')}`,
          redirectTo: searchParams.get('redirect') ?? '',
        })
        router.push(redirect)
        router.refresh()
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'There was an error creating your account. Please try again.',
        )
      } finally {
        setLoading(false)
      }
    },
    [create, otpSentFor, router, searchParams],
  )

  return (
    <form className="py-2" onSubmit={handleSubmit(onSubmit)}>
      <p className="mb-5 text-xs text-[#5b7068]">
        Register with your phone number (10–15 digits) or email address, verify with OTP, and start
        shopping.
      </p>

      <Message error={error} />

      <div className="mb-6 flex flex-col gap-4">
        <FormItem>
          <Label htmlFor="name" className="text-xs font-semibold text-[#0f4c3a]">
            Full Name
          </Label>
          <Input
            id="name"
            placeholder="Your full name"
            {...register('name', { required: 'Please enter your name.' })}
            type="text"
            className="border-[#cfe0d7] bg-white"
          />
          {errors.name && <FormError message={errors.name.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="phone" className="text-xs font-semibold text-[#0f4c3a]">
            Phone Number (10–15 digits)
          </Label>
          <Input
            id="phone"
            placeholder="e.g. +91 9876543210"
            {...register('phone')}
            type="tel"
            className="border-[#cfe0d7] bg-white"
          />
          {errors.phone && <FormError message={errors.phone.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="email" className="text-xs font-semibold text-[#0f4c3a]">
            Email Address (optional if phone provided)
          </Label>
          <Input
            id="email"
            placeholder="you@example.com"
            {...register('email')}
            type="email"
            className="border-[#cfe0d7] bg-white"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <div className="rounded-xl border border-[#dce6e1] bg-[#f2f8f5] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0f4c3a]">OTP Verification</span>
            <Button
              type="button"
              onClick={handleSendOtp}
              disabled={sendingOtp}
              className="rounded-lg bg-[#ea580c] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0f4c3a] cursor-pointer"
            >
              {sendingOtp ? 'Sending...' : otpSentFor ? 'Resend OTP' : 'Send OTP'}
            </Button>
          </div>

          {demoOtpHint && (
            <div className="rounded-lg border border-[#fed7aa] bg-[#fff4ed] px-3 py-2 text-xs text-[#c2410c]">
              Verification OTP: <strong className="tracking-widest">{demoOtpHint}</strong>
            </div>
          )}

          <FormItem>
            <Label htmlFor="otpCode" className="text-xs font-semibold text-[#0f4c3a]">
              Enter 6-Digit OTP
            </Label>
            <Input
              id="otpCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit verification code"
              {...register('otpCode', { required: 'OTP verification is required.' })}
              className="border-[#cfe0d7] bg-white tracking-widest"
            />
            {errors.otpCode && <FormError message={errors.otpCode.message} />}
          </FormItem>
        </div>

        <FormItem>
          <Label htmlFor="password" className="text-xs font-semibold text-[#0f4c3a]">
            Password
          </Label>
          <Input
            id="password"
            placeholder="At least 6 characters"
            {...register('password', {
              required: 'Password is required.',
              minLength: { value: 6, message: 'Password must be at least 6 characters.' },
            })}
            type="password"
            className="border-[#cfe0d7] bg-white"
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="passwordConfirm" className="text-xs font-semibold text-[#0f4c3a]">
            Confirm Password
          </Label>
          <Input
            id="passwordConfirm"
            placeholder="Re-enter password"
            {...register('passwordConfirm', {
              required: 'Please confirm your password.',
              validate: (value) => value === getValues('password') || 'The passwords do not match',
            })}
            type="password"
            className="border-[#cfe0d7] bg-white"
          />
          {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
        </FormItem>
      </div>

      <Button
        disabled={loading}
        type="submit"
        className="w-full rounded-xl bg-[#0f4c3a] py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ea580c] cursor-pointer"
      >
        {loading ? 'Verifying & Creating Account...' : 'Verify OTP & Create Account'}
      </Button>

      <div className="mt-5 text-center text-xs text-[#5b7068]">
        Already have an account?{' '}
        <Link href={`/login${allParams}`} className="font-semibold text-[#ea580c] hover:underline">
          Sign in
        </Link>
      </div>
    </form>
  )
}
