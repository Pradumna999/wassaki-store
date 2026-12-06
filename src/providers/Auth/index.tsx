'use client'

import type { User } from '@/payload-types'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

type ResetPassword = (args: {
  password: string
  passwordConfirm: string
  token: string
}) => Promise<void>

type ForgotPassword = (args: { email: string }) => Promise<void>

type SendOtp = (args: {
  identifier: string
  purpose: 'login' | 'register'
}) => Promise<{ sent: boolean; channel: 'phone' | 'email'; deliveryMode: string; demoOtp?: string }>

type Create = (args: {
  name?: string
  email?: string
  phone?: string
  password: string
  passwordConfirm: string
  otpCode: string
  otpIdentifier?: string
}) => Promise<User>

type Login = (args: {
  identifier?: string
  email?: string
  phone?: string
  password?: string
  otpCode?: string
}) => Promise<User>

type Logout = () => Promise<void>

type AuthContext = {
  create: Create
  sendOtp: SendOtp
  forgotPassword: ForgotPassword
  login: Login
  logout: Logout
  resetPassword: ResetPassword
  setUser: (user: User | null) => void
  status: 'loggedIn' | 'loggedOut' | undefined
  user?: User | null
}

const Context = createContext({} as AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()
  const [status, setStatus] = useState<'loggedIn' | 'loggedOut' | undefined>()

  const sendOtp = useCallback<SendOtp>(async (args) => {
    const res = await fetch('/api/auth/send-otp', {
      body: JSON.stringify({
        identifier: args.identifier,
        purpose: args.purpose,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data?.error || 'Unable to send OTP.')
    }
    return data
  }, [])

  const create = useCallback<Create>(async (args) => {
    const res = await fetch('/api/auth/register', {
      body: JSON.stringify({
        name: args.name,
        email: args.email,
        phone: args.phone,
        password: args.password,
        passwordConfirm: args.passwordConfirm,
        otpCode: args.otpCode,
        otpIdentifier: args.otpIdentifier,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data?.error || 'Unable to create account.')
    }

    setUser(data.user)
    setStatus('loggedIn')
    return data.user as User
  }, [])

  const login = useCallback<Login>(async (args) => {
    const res = await fetch('/api/auth/login', {
      body: JSON.stringify({
        identifier: args.identifier || args.email || args.phone,
        email: args.email,
        phone: args.phone,
        password: args.password,
        otpCode: args.otpCode,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || 'Invalid login credentials.')
    }

    setUser(data.user)
    setStatus('loggedIn')
    return data.user as User
  }, [])

  const logout = useCallback<Logout>(async () => {
    const res = await fetch('/api/users/logout', {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    if (res.ok) {
      setUser(null)
      setStatus('loggedOut')
    } else {
      throw new Error('An error occurred while attempting to logout.')
    }
  }, [])

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/users/me', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          method: 'GET',
        })

        if (res.ok) {
          const { user: meUser } = await res.json()
          setUser(meUser || null)
          setStatus(meUser ? 'loggedIn' : 'loggedOut')
        } else {
          setUser(null)
          setStatus('loggedOut')
        }
      } catch {
        setUser(null)
        setStatus('loggedOut')
      }
    }

    void fetchMe()
  }, [])

  const forgotPassword = useCallback<ForgotPassword>(async (args) => {
    const res = await fetch('/api/users/forgot-password', {
      body: JSON.stringify({
        email: args.email,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    if (!res.ok) {
      throw new Error('Unable to send password reset email.')
    }
  }, [])

  const resetPassword = useCallback<ResetPassword>(async (args) => {
    const res = await fetch('/api/users/reset-password', {
      body: JSON.stringify({
        password: args.password,
        passwordConfirm: args.passwordConfirm,
        token: args.token,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    if (res.ok) {
      const data = await res.json()
      if (data?.errors) throw new Error(data.errors[0].message)
      setUser(data?.user || null)
      setStatus(data?.user ? 'loggedIn' : 'loggedOut')
    } else {
      throw new Error('Unable to reset password.')
    }
  }, [])

  return (
    <Context.Provider
      value={{
        create,
        sendOtp,
        forgotPassword,
        login,
        logout,
        resetPassword,
        setUser,
        status,
        user,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export const useAuth = () => useContext(Context)
