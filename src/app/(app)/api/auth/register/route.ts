import { normalizePhone } from '@/collections/Users'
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
    }

    const name = body.name?.trim() || undefined
    const rawEmail = body.email?.trim().toLowerCase() || ''
    const rawPhone = body.phone?.trim() || ''
    const normalizedPhone = rawPhone ? normalizePhone(rawPhone) : ''
    const password = body.password || ''
    const passwordConfirm = body.passwordConfirm

    if (!rawEmail && !normalizedPhone) {
      return NextResponse.json(
        { error: 'Please provide an email address or a phone number.' },
        { status: 400 },
      )
    }

    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    if (normalizedPhone && normalizedPhone.replace(/\D/g, '').length < 7) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 })
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 },
      )
    }

    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })

    const emailToSave =
      rawEmail || `${normalizedPhone.replace(/\D/g, '')}@phone.wassaki.store`

    // Check existing email or phone
    const existing = await payload.find({
      collection: 'users',
      overrideAccess: true,
      limit: 1,
      where: {
        or: [
          { email: { equals: emailToSave } },
          ...(normalizedPhone ? [{ phone: { equals: normalizedPhone } }] : []),
        ],
      },
    })

    if (existing.docs.length > 0) {
      return NextResponse.json(
        { error: 'An account with that email or phone number already exists.' },
        { status: 409 },
      )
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
