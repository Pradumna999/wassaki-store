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

type FormData = {
  name: string
  phone: string
  email: string
  password: string
  passwordConfirm: string
}

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const { create } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
  } = useForm<FormData>()

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      if (!data.email?.trim() && !data.phone?.trim()) {
        setError('Please provide at least a phone number or an email address.')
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
        })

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
    [create, router, searchParams],
  )

  return (
    <form className="py-2" onSubmit={handleSubmit(onSubmit)}>
      <p className="mb-5 text-xs text-[#5b7068]">
        Register with your phone number, email address, or both so you can sign in either way.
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
            Phone Number (optional if email provided)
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
        {loading ? 'Creating account...' : 'Create Account'}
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
