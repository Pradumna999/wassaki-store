'use client'

import { useAuth } from '@/providers/Auth'
import { useLoginModal } from '@/providers/LoginModal'
import { X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'

export const WassakiLoginModal: React.FC = () => {
  const { isOpen, mode, closeModal, setMode } = useLoginModal()
  const { setUser } = useAuth()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleClose = () => {
    setError(null)
    closeModal()
  }

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setError(null)
        closeModal()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeModal])

  if (!isOpen) return null

  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (mode === 'register' && password !== passwordConfirm) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        const createRes = await fetch(`${serverUrl}/api/users`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim() || undefined,
            email: email.trim(),
            password,
            passwordConfirm,
          }),
        })

        const createData = await createRes.json().catch(() => ({}))
        if (!createRes.ok) {
          const msg =
            createData?.errors?.[0]?.message ||
            createData?.message ||
            'Unable to create account. Please verify your details.'
          setError(msg)
          setSubmitting(false)
          return
        }
      }

      const loginRes = await fetch(`${serverUrl}/api/users/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const loginData = await loginRes.json().catch(() => ({}))
      if (!loginRes.ok || loginData?.errors?.length) {
        const msg =
          loginData?.errors?.[0]?.message ||
          loginData?.message ||
          'Invalid email or password. Please try again.'
        setError(msg)
        setSubmitting(false)
        return
      }

      if (loginData?.user) {
        setUser(loginData.user)
      }

      toast.success(
        mode === 'register'
          ? 'Welcome to Wassaki Collection! Account created.'
          : 'Welcome back to Wassaki Collection!',
      )
      setEmail('')
      setPassword('')
      setPasswordConfirm('')
      setName('')
      closeModal()
      router.refresh()
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      id="wassakiLogin"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Wassaki Collection"
      className="fixed inset-0 z-[99998] flex items-center justify-center bg-gradient-to-br from-[#07164f]/90 via-[#12368f]/90 to-[#2454ce]/90 p-5 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative w-full max-w-[420px] rounded-3xl bg-white p-7 text-center text-[#18213c] shadow-[0_20px_65px_rgba(2,11,43,0.45)]">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#e7eaf2] text-[#536080] transition hover:bg-[#eef3ff] hover:text-[#07164f] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#dce5ff] shadow-md">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection logo"
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>

        <h2
          className="mt-4 text-2xl font-bold text-[#07164f]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Welcome to Wassaki
        </h2>
        <p
          className="mt-1 text-sm italic text-[#5369a8]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Wear Wassaki Wear Elegance
        </p>
        <p className="mt-2 mb-5 text-xs text-[#737d97]">
          {mode === 'login'
            ? 'Sign in to manage your orders, addresses & saved styles.'
            : 'Create your Wassaki Collection customer account.'}
        </p>

        <div
          className="mb-4 flex gap-1 rounded-xl bg-[#eef3ff] p-1"
          role="tablist"
          aria-label="Choose account action"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setError(null)
              setMode('login')
            }}
            className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-[#1747bd] text-white shadow-sm'
                : 'bg-transparent text-[#536080] hover:text-[#07164f]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setError(null)
              setMode('register')
            }}
            className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-[#1747bd] text-white shadow-sm'
                : 'bg-transparent text-[#536080] hover:text-[#07164f]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-left" noValidate>
          {mode === 'register' && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name (optional)"
              aria-label="Full name"
              autoComplete="name"
              className="w-full rounded-xl border border-[#d9dfed] px-3.5 py-3 text-sm text-[#18213c] outline-none transition focus:border-[#2454ce] focus:ring-2 focus:ring-[#2454ce]/15"
            />
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            aria-label="Email address"
            autoComplete="email"
            className="w-full rounded-xl border border-[#d9dfed] px-3.5 py-3 text-sm text-[#18213c] outline-none transition focus:border-[#2454ce] focus:ring-2 focus:ring-[#2454ce]/15"
          />

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className="w-full rounded-xl border border-[#d9dfed] px-3.5 py-3 text-sm text-[#18213c] outline-none transition focus:border-[#2454ce] focus:ring-2 focus:ring-[#2454ce]/15"
          />

          {mode === 'register' && (
            <input
              type="password"
              required
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              placeholder="Confirm password"
              aria-label="Confirm password"
              autoComplete="new-password"
              className="w-full rounded-xl border border-[#d9dfed] px-3.5 py-3 text-sm text-[#18213c] outline-none transition focus:border-[#2454ce] focus:ring-2 focus:ring-[#2454ce]/15"
            />
          )}

          {error && (
            <div className="text-xs font-medium text-[#c43c58]" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-[#07164f] py-3.5 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#2454ce] disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Continue'
                : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-[11px] text-[#737d97]">
          <Link
            href="/forgot-password"
            onClick={closeModal}
            className="hover:text-[#2454ce] underline-offset-2 hover:underline"
          >
            Forgot password?
          </Link>
          <Link
            href={mode === 'login' ? '/login' : '/create-account'}
            onClick={closeModal}
            className="hover:text-[#2454ce] underline-offset-2 hover:underline"
          >
            Open full {mode === 'login' ? 'login' : 'sign up'} page →
          </Link>
        </div>
      </div>
    </div>
  )
}
