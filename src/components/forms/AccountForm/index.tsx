'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { User } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { useRouter } from 'next/navigation'
import React, { Fragment, useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  email: string
  phone: string
  name: string
  password: string
  passwordConfirm: string
}

export const AccountForm: React.FC = () => {
  const { setUser, user } = useAuth()
  const [changePassword, setChangePassword] = useState(false)

  const {
    formState: { errors, isLoading, isSubmitting, isDirty },
    handleSubmit,
    register,
    reset,
    getValues,
  } = useForm<FormData>()

  const router = useRouter()

  const onSubmit = useCallback(
    async (data: FormData) => {
      if (!user) return

      const bodyPayload: Record<string, unknown> = changePassword
        ? {
            password: data.password,
          }
        : {
            name: data.name,
            email: data.email,
            phone: data.phone || undefined,
          }

      const response = await fetch(`/api/users/${user.id}`, {
        body: JSON.stringify(bodyPayload),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
      })

      if (response.ok) {
        const json = await response.json()
        const updatedUser = json.doc as User
        setUser(updatedUser)
        toast.success('Successfully updated account.')
        setChangePassword(false)
        reset({
          name: updatedUser.name || '',
          email: updatedUser.email || '',
          phone: updatedUser.phone || '',
          password: '',
          passwordConfirm: '',
        })
      } else {
        const errJson = await response.json().catch(() => ({}))
        toast.error(errJson?.errors?.[0]?.message || 'There was a problem updating your account.')
      }
    },
    [user, setUser, reset, changePassword],
  )

  useEffect(() => {
    if (user === null) {
      router.push(
        `/login?error=${encodeURIComponent(
          'You must be logged in to view this page.',
        )}&redirect=${encodeURIComponent('/account')}`,
      )
    }

    if (user) {
      reset({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        passwordConfirm: '',
      })
    }
  }, [user, router, reset, changePassword])

  return (
    <form className="max-w-xl" onSubmit={handleSubmit(onSubmit)}>
      {!changePassword ? (
        <Fragment>
          <div className="mb-6 text-xs text-[#5b7068]">
            <p>
              {'Update your profile details below, or '}
              <Button
                className="h-auto px-0 text-xs font-semibold text-[#ea580c] underline hover:cursor-pointer"
                onClick={() => setChangePassword(true)}
                type="button"
                variant="link"
              >
                click here
              </Button>
              {' to change your password.'}
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-5">
            <FormItem>
              <Label htmlFor="name" className="text-xs font-semibold text-[#0f4c3a]">
                Full Name
              </Label>
              <Input
                id="name"
                {...register('name', { required: 'Please provide a name.' })}
                type="text"
                className="border-[#cfe0d7] bg-white"
              />
              {errors.name && <FormError message={errors.name.message} />}
            </FormItem>

            <FormItem>
              <Label htmlFor="phone" className="text-xs font-semibold text-[#0f4c3a]">
                Phone Number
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
                Email Address
              </Label>
              <Input
                id="email"
                {...register('email', { required: 'Please provide an email.' })}
                type="email"
                className="border-[#cfe0d7] bg-white"
              />
              {errors.email && <FormError message={errors.email.message} />}
            </FormItem>
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <div className="mb-6 text-xs text-[#5b7068]">
            <p>
              {'Enter your new password below, or '}
              <Button
                className="h-auto px-0 text-xs font-semibold text-[#ea580c] underline hover:cursor-pointer"
                onClick={() => setChangePassword(false)}
                type="button"
                variant="link"
              >
                cancel
              </Button>
              .
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-5">
            <FormItem>
              <Label htmlFor="password" className="text-xs font-semibold text-[#0f4c3a]">
                New password
              </Label>
              <Input
                id="password"
                {...register('password', {
                  required: 'Please provide a new password.',
                  minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                })}
                type="password"
                className="border-[#cfe0d7] bg-white"
              />
              {errors.password && <FormError message={errors.password.message} />}
            </FormItem>

            <FormItem>
              <Label htmlFor="passwordConfirm" className="text-xs font-semibold text-[#0f4c3a]">
                Confirm password
              </Label>
              <Input
                id="passwordConfirm"
                {...register('passwordConfirm', {
                  required: 'Please confirm your new password.',
                  validate: (value) => value === getValues('password') || 'The passwords do not match',
                })}
                type="password"
                className="border-[#cfe0d7] bg-white"
              />
              {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
            </FormItem>
          </div>
        </Fragment>
      )}

      <Button
        disabled={isLoading || isSubmitting || !isDirty}
        type="submit"
        className="rounded-xl bg-[#0f4c3a] px-6 py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ea580c] cursor-pointer"
      >
        {isLoading || isSubmitting
          ? 'Saving...'
          : changePassword
            ? 'Change Password'
            : 'Update Account'}
      </Button>
    </form>
  )
}
