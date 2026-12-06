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
  const { login, create } = useAuth()
  const router = useRouter()

  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [identifier, setIdentifier] = useState('')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (mode === 'login') {
      if (!identifier.trim() || !password) {
        setError(
          loginMethod === 'phone'
            ? 'Please enter your phone number and password.'
            : 'Please enter your email address and password.',
        )
        return
      }
    } else {
      if (!phone.trim() && !email.trim()) {
        setError('Please enter a phone number or email address.')
        return
      }
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters.')
        return
      }
      if (password !== passwordConfirm) {
        setError('Passwords do not match.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        await create({
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          password,
          passwordConfirm,
        })
        toast.success('Welcome to Wassaki Collection! Account created.')
      } else {
        await login({
          identifier: identifier.trim(),
          password,
        })
        toast.success('Welcome back to Wassaki Collection!')
      }

      setIdentifier('')
      setEmail('')
      setPhone('')
      setPassword('')
      setPasswordConfirm('')
      setName('')
      closeModal()
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to authenticate. Please verify your details.',
      )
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
      className="fixed inset-0 z-[99998] flex items-center justify-center bg-gradient-to-br from-[#0b3b2d]/90 via-[#0f4c3a]/90 to-[#c2410c]/85 p-5 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative w-full max-w-[430px] rounded-3xl bg-white p-7 text-center text-[#13261f] shadow-[0_20px_65px_rgba(11,59,45,0.45)]">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#dce6e1] text-[#5b7068] transition hover:bg-[#f2f8f5] hover:text-[#0f4c3a] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#fed7aa] shadow-md">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection logo"
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>

        <h2
          className="mt-4 text-2xl font-bold text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Welcome to Wassaki
        </h2>
        <p
          className="mt-1 text-sm italic text-[#ea580c]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Wear Wassaki Wear Elegance
        </p>
        <p className="mt-2 mb-4 text-xs text-[#5b7068]">
          {mode === 'login'
            ? 'Sign in with your phone number or email address.'
            : 'Create an account with your phone number or email.'}
        </p>

        <div
          className="mb-3 flex gap-1 rounded-xl bg-[#f2f8f5] p-1 border border-[#dce6e1]"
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
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-[#0f4c3a] text-white shadow-sm'
                : 'bg-transparent text-[#5b7068] hover:text-[#0f4c3a]'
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
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-[#0f4c3a] text-white shadow-sm'
                : 'bg-transparent text-[#5b7068] hover:text-[#0f4c3a]'
            }`}
          >
            Create Account
          </button>
        </div>

        {mode === 'login' && (
          <div className="mb-3 flex justify-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('phone')
                setIdentifier('')
                setError(null)
              }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                loginMethod === 'phone'
                  ? 'bg-[#ea580c] text-white'
                  : 'bg-[#fff4ed] text-[#c2410c] hover:bg-[#fed7aa]/50'
              }`}
            >
              Use Phone
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('email')
                setIdentifier('')
                setError(null)
              }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                loginMethod === 'email'
                  ? 'bg-[#ea580c] text-white'
                  : 'bg-[#fff4ed] text-[#c2410c] hover:bg-[#fed7aa]/50'
              }`}
            >
              Use Email
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-left" noValidate>
          {mode === 'login' ? (
            <input
              type={loginMethod === 'phone' ? 'tel' : 'email'}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                loginMethod === 'phone' ? 'Phone number (e.g. +91 9876543210)' : 'Email address'
              }
              aria-label={loginMethod === 'phone' ? 'Phone number' : 'Email address'}
              autoComplete={loginMethod === 'phone' ? 'tel' : 'email'}
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-3 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a] focus:ring-2 focus:ring-[#0f4c3a]/15"
            />
          ) : (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                aria-label="Full name"
                autoComplete="name"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number (e.g. +91 9876543210)"
                aria-label="Phone number"
                autoComplete="tel"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address (optional if phone entered)"
                aria-label="Email address"
                autoComplete="email"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a]"
              />
            </>
          )}

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a]"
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
              className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none transition focus:border-[#0f4c3a]"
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
            className="mt-2 w-full rounded-xl bg-[#0f4c3a] py-3.5 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#ea580c] disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-[11px] text-[#5b7068]">
          <Link
            href="/forgot-password"
            onClick={handleClose}
            className="hover:text-[#ea580c] underline-offset-2 hover:underline"
          >
            Forgot password?
          </Link>
          <Link
            href={mode === 'login' ? '/login' : '/create-account'}
            onClick={handleClose}
            className="hover:text-[#ea580c] underline-offset-2 hover:underline"
          >
            Open full {mode === 'login' ? 'login' : 'sign up'} page →
          </Link>
        </div>
      </div>
    </div>
  )
}
