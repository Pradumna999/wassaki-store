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

type FormData = {
  identifier: string
  password: string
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
  const { login } = useAuth()
  const router = useRouter()
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone')
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    resetField,
  } = useForm<FormData>()

  const switchMethod = (method: 'phone' | 'email') => {
    setLoginMethod(method)
    setError(null)
    resetField('identifier')
  }

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      try {
        await login({ identifier: data.identifier, password: data.password })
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
    [login, redirectTo, router],
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Message className="mb-4" error={error} />

      <div
        className="mb-5 flex gap-1 rounded-xl bg-[#f2f8f5] p-1 border border-[#dce6e1]"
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

      <div className="flex flex-col gap-5">
        <FormItem>
          <Label htmlFor="identifier" className="text-xs font-semibold text-[#0f4c3a]">
            {loginMethod === 'phone' ? 'Phone Number' : 'Email Address'}
          </Label>
          <Input
            id="identifier"
            type={loginMethod === 'phone' ? 'tel' : 'email'}
            placeholder={
              loginMethod === 'phone' ? 'e.g. +91 9876543210' : 'you@example.com'
            }
            {...register('identifier', {
              required:
                loginMethod === 'phone'
                  ? 'Phone number is required.'
                  : 'Email address is required.',
            })}
            className="border-[#cfe0d7] bg-white"
          />
          {errors.identifier && <FormError message={errors.identifier.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="password" className="text-xs font-semibold text-[#0f4c3a]">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            {...register('password', { required: 'Please provide a password.' })}
            className="border-[#cfe0d7] bg-white"
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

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
          {isSubmitting ? 'Signing in...' : 'Sign In'}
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
