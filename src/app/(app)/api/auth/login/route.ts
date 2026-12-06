import { normalizePhone } from '@/collections/Users'
import configPromise from '@payload-config'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string
      email?: string
      phone?: string
      password?: string
    }

    const rawIdentifier = (body.identifier || body.email || body.phone || '').trim()
    const password = body.password || ''

    if (!rawIdentifier || !password) {
      return NextResponse.json(
        { error: 'Please enter your email or phone number and password.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })
    let emailToLogin = ''

    if (rawIdentifier.includes('@')) {
      emailToLogin = rawIdentifier.toLowerCase()
    } else {
      const normalized = normalizePhone(rawIdentifier)
      const digitsOnly = rawIdentifier.replace(/\D/g, '')
      if (digitsOnly.length < 7) {
        return NextResponse.json(
          { error: 'Please enter a valid email address or phone number.' },
          { status: 400 },
        )
      }

      const last10 = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly

      const found = await payload.find({
        collection: 'users',
        overrideAccess: true,
        limit: 1,
        where: {
          or: [
            { phone: { equals: normalized } },
            { phone: { equals: digitsOnly } },
            { phone: { like: last10 } },
          ],
        },
      })

      const matchedUser = found.docs[0]
      if (!matchedUser?.email) {
        return NextResponse.json(
          { error: 'No account found with that phone number.' },
          { status: 401 },
        )
      }
      emailToLogin = matchedUser.email
    }

    const result = await payload.login({
      collection: 'users',
      data: {
        email: emailToLogin,
        password,
      },
    })

    if (!result?.token || !result?.user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please check your details and try again.' },
        { status: 401 },
      )
    }

    const isHttps =
      req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https'
    const cookieStore = await cookies()
    const cookiePrefix = payload.config.cookiePrefix || 'payload'
    cookieStore.set(`${cookiePrefix}-token`, result.token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 14,
    })

    return NextResponse.json({
      user: result.user,
      token: result.token,
    })
  } catch (err) {
    const message =
      err instanceof Error && err.message ? err.message : 'Invalid credentials provided.'
    return NextResponse.json({ error: message }, { status: 401 })
  }
}
