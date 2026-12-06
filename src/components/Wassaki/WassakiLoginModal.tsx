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
  const { login, create, sendOtp } = useAuth()
  const router = useRouter()

  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone')
  const [loginAuthMode, setLoginAuthMode] = useState<'otp' | 'password'>('otp')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSentFor, setOtpSentFor] = useState<string | null>(null)
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const resetFormState = () => {
    setError(null)
    setOtpSentFor(null)
    setDemoOtpHint(null)
    setOtpCode('')
  }

  const handleClose = () => {
    resetFormState()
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

  const handleSendOtp = async () => {
    setError(null)
    const target =
      mode === 'login' ? identifier.trim() : (phone.trim() || email.trim())

    if (!target) {
      setError('Please enter your phone number or email address first.')
      return
    }

    setSendingOtp(true)
    try {
      const res = await sendOtp({
        identifier: target,
        purpose: mode === 'login' ? 'login' : 'register',
      })
      setOtpSentFor(target)
      setDemoOtpHint(res.demoOtp || null)
      toast.success(
        res.demoOtp
          ? `OTP sent! Verification code: ${res.demoOtp}`
          : '6-digit verification OTP sent.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (mode === 'login') {
      if (!identifier.trim()) {
        setError('Please enter your phone number or email address.')
        return
      }
      if (loginAuthMode === 'otp') {
        if (!otpSentFor || !otpCode.trim()) {
          setError('Please send and enter the 6-digit verification OTP.')
          return
        }
      } else if (!password) {
        setError('Please enter your password.')
        return
      }
    } else {
      if (!phone.trim() && !email.trim()) {
        setError('Please enter a valid phone number or email address.')
        return
      }
      if (!otpSentFor || !otpCode.trim()) {
        setError('Please send and enter the 6-digit verification OTP.')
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
          otpCode: otpCode.trim(),
          otpIdentifier: otpSentFor || undefined,
        })
        toast.success('Welcome to Wassaki Collection! Account verified & created.')
      } else {
        await login({
          identifier: identifier.trim(),
          ...(loginAuthMode === 'otp' ? { otpCode: otpCode.trim() } : { password }),
        })
        toast.success('Welcome back to Wassaki Collection!')
      }

      setIdentifier('')
      setEmail('')
      setPhone('')
      setPassword('')
      setPasswordConfirm('')
      resetFormState()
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
      className="fixed inset-0 z-[99998] flex items-center justify-center bg-gradient-to-br from-[#0b3b2d]/90 via-[#0f4c3a]/90 to-[#c2410c]/85 p-5 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative my-auto w-full max-w-[430px] rounded-3xl bg-white p-7 text-center text-[#13261f] shadow-[0_20px_65px_rgba(11,59,45,0.45)]">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#dce6e1] text-[#5b7068] transition hover:bg-[#f2f8f5] hover:text-[#0f4c3a] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#fed7aa] shadow-md">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection logo"
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>

        <h2
          className="mt-3 text-xl font-bold text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Welcome to Wassaki
        </h2>
        <p className="mt-1 mb-4 text-xs text-[#5b7068]">
          {mode === 'login'
            ? 'Verify your registered phone or email to sign in.'
            : 'Verify your phone or email with OTP to create your account.'}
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
              resetFormState()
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
              resetFormState()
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
          <div className="mb-3 flex flex-wrap justify-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('phone')
                setIdentifier('')
                resetFormState()
              }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                loginMethod === 'phone'
                  ? 'bg-[#0f4c3a] text-white'
                  : 'bg-[#f2f8f5] text-[#0f4c3a]'
              }`}
            >
              Phone
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('email')
                setIdentifier('')
                resetFormState()
              }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                loginMethod === 'email'
                  ? 'bg-[#0f4c3a] text-white'
                  : 'bg-[#f2f8f5] text-[#0f4c3a]'
              }`}
            >
              Email
            </button>
            <span className="text-[#dce6e1]">|</span>
            <button
              type="button"
              onClick={() => {
                setLoginAuthMode(loginAuthMode === 'otp' ? 'password' : 'otp')
                setError(null)
              }}
              className="rounded-full bg-[#fff4ed] px-3 py-1 font-semibold text-[#c2410c] cursor-pointer"
            >
              {loginAuthMode === 'otp' ? 'Switch to Password' : 'Switch to OTP'}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5 text-left" noValidate>
          {mode === 'login' ? (
            <>
              <div className="flex gap-2">
                <input
                  type={loginMethod === 'phone' ? 'tel' : 'email'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    loginMethod === 'phone'
                      ? '10-digit phone e.g. +91 9876543210'
                      : 'Email address'
                  }
                  aria-label={loginMethod === 'phone' ? 'Phone number' : 'Email address'}
                  className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
                />
                {loginAuthMode === 'otp' && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp}
                    className="shrink-0 rounded-xl bg-[#ea580c] px-3.5 text-xs font-bold text-white hover:bg-[#0f4c3a] cursor-pointer"
                  >
                    {sendingOtp ? '...' : otpSentFor ? 'Resend' : 'Send OTP'}
                  </button>
                )}
              </div>

              {demoOtpHint && loginAuthMode === 'otp' && (
                <div className="rounded-lg border border-[#fed7aa] bg-[#fff4ed] px-3 py-2 text-xs text-[#c2410c]">
                  OTP: <strong className="tracking-widest">{demoOtpHint}</strong>
                </div>
              )}

              {loginAuthMode === 'otp' ? (
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  aria-label="6-digit OTP"
                  className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm tracking-widest text-[#13261f] outline-none focus:border-[#0f4c3a]"
                />
              ) : (
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
                />
              )}
            </>
          ) : (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                aria-label="Full name"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
              />
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                  aria-label="Phone number"
                  className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  className="shrink-0 rounded-xl bg-[#ea580c] px-3.5 text-xs font-bold text-white hover:bg-[#0f4c3a] cursor-pointer"
                >
                  {sendingOtp ? '...' : otpSentFor ? 'Resend' : 'Send OTP'}
                </button>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address (optional if phone entered)"
                aria-label="Email address"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
              />
              {demoOtpHint && (
                <div className="rounded-lg border border-[#fed7aa] bg-[#fff4ed] px-3 py-2 text-xs text-[#c2410c]">
                  Verification OTP: <strong className="tracking-widest">{demoOtpHint}</strong>
                </div>
              )}
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit OTP"
                aria-label="6-digit OTP"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm tracking-widest text-[#13261f] outline-none focus:border-[#0f4c3a]"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                aria-label="Password"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
              />
              <input
                type="password"
                required
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                placeholder="Confirm password"
                aria-label="Confirm password"
                className="w-full rounded-xl border border-[#cfe0d7] px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
              />
            </>
          )}

          {error && (
            <div className="text-xs font-medium text-[#c43c58]" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-[#0f4c3a] py-3 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#ea580c] disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'Verifying...'
              : mode === 'login'
                ? 'Verify & Sign In'
                : 'Verify OTP & Sign Up'}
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
