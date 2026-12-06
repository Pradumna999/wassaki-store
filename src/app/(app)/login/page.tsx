import type { Metadata } from 'next'

import { RenderParams } from '@/components/RenderParams'
import Link from 'next/link'
import React from 'react'

import { headers as getHeaders } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { LoginForm } from '@/components/forms/LoginForm'
import { redirect } from 'next/navigation'

export default async function Login() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (user) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <div className="container">
      <div className="max-w-xl mx-auto my-12 rounded-2xl border border-[#e7eaf2] bg-white p-8 shadow-[0_6px_24px_rgba(7,22,79,0.06)]">
        <RenderParams />

        <h1
          className="mb-2 text-2xl sm:text-3xl font-bold text-[#07164f]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Welcome to Wassaki
        </h1>
        <p className="mb-6 text-xs text-[#737d97]">
          Sign in to manage your account, saved addresses, and order history. Store admins can{' '}
          <Link href="/admin/collections/users" className="font-semibold text-[#2454ce] underline">
            log in to the admin dashboard
          </Link>
          .
        </p>
        <LoginForm />
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Login or create an account to get started.',
  openGraph: {
    title: 'Login',
    url: '/login',
  },
  title: 'Login',
}
