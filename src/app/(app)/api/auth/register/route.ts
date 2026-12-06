import { findUserByIdentifier, verifyOtpRecord } from '@/utilities/authHelpers'
import { extractDigits, isValidEmail, isValidPhone, normalizePhone } from '@/utilities/phone'
import configPromise from '@payload-config'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string
      email?: string
      phone?: string
      password?: string
      passwordConfirm?: string
      otpCode?: string
      otpIdentifier?: string
    }

    const name = body.name?.trim() || undefined
    const rawEmail = body.email?.trim().toLowerCase() || ''
    const rawPhone = body.phone?.trim() || ''
    const password = body.password || ''
    const passwordConfirm = body.passwordConfirm
    const otpCode = (body.otpCode || '').trim()

    if (!rawEmail && !rawPhone) {
      return NextResponse.json(
        { error: 'Please provide a valid phone number or email address.' },
        { status: 400 },
      )
    }

    if (rawEmail && !isValidEmail(rawEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    if (rawPhone && !isValidPhone(rawPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10 to 15 digit phone number.' },
        { status: 400 },
      )
    }

    const normalizedPhone = rawPhone ? normalizePhone(rawPhone) : ''

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 },
      )
    }

    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })
    }

    const otpIdentifier = (body.otpIdentifier || normalizedPhone || rawEmail).trim()
    if (!otpCode) {
      return NextResponse.json(
        { error: 'Please verify your phone or email with the 6-digit OTP first.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const otpCheck = await verifyOtpRecord(payload, {
      identifier: otpIdentifier,
      code: otpCode,
      purpose: 'register',
    })

    if (!otpCheck.ok) {
      return NextResponse.json(
        { error: otpCheck.error || 'OTP verification failed.' },
        { status: 400 },
      )
    }

    const emailToSave =
      rawEmail || `${extractDigits(normalizedPhone)}@phone.wassaki.store`

    // Check duplicates by email or phone
    const emailLookup = await findUserByIdentifier(payload, emailToSave)
    if (emailLookup.user) {
      return NextResponse.json(
        { error: 'An account with this email address already exists.' },
        { status: 409 },
      )
    }
    if (normalizedPhone) {
      const phoneLookup = await findUserByIdentifier(payload, normalizedPhone)
      if (phoneLookup.user) {
        return NextResponse.json(
          { error: 'An account with this phone number already exists.' },
          { status: 409 },
        )
      }
    }

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: name || (normalizedPhone ? `Customer ${normalizedPhone.slice(-4)}` : 'Wassaki Member'),
        email: emailToSave,
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        password,
        roles: ['customer'],
      },
    })

    const loginResult = await payload.login({
      collection: 'users',
      data: {
        email: emailToSave,
        password,
      },
    })

    if (loginResult?.token) {
      const isHttps =
        req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https'
      const cookieStore = await cookies()
      const cookiePrefix = payload.config.cookiePrefix || 'payload'
      cookieStore.set(`${cookiePrefix}-token`, loginResult.token, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: isHttps,
        maxAge: 60 * 60 * 24 * 14,
      })
    }

    return NextResponse.json(
      {
        user: loginResult.user,
        token: loginResult.token,
      },
      { status: 201 },
    )
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Unable to create account. Please try again.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
