import {
  findUserByIdentifier,
  issueSessionTokenForUser,
  verifyOtpRecord,
} from '@/utilities/authHelpers'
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
      otpCode?: string
    }

    const rawIdentifier = (body.identifier || body.email || body.phone || '').trim()
    const password = body.password || ''
    const otpCode = (body.otpCode || '').trim()

    if (!rawIdentifier) {
      return NextResponse.json(
        { error: 'Please enter your registered phone number or email address.' },
        { status: 400 },
      )
    }

    if (!otpCode && !password) {
      return NextResponse.json(
        { error: 'Please enter your OTP code or password.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })
    const { user: matchedUser, channel, error: lookupError } = await findUserByIdentifier(
      payload,
      rawIdentifier,
    )

    if (lookupError) {
      return NextResponse.json({ error: lookupError }, { status: 400 })
    }

    if (!matchedUser?.email) {
      return NextResponse.json(
        {
          error:
            channel === 'phone'
              ? 'No account found with that phone number. Please sign up first.'
              : 'No account found with that email address. Please sign up first.',
        },
        { status: 401 },
      )
    }

    let token = ''
    let finalUser = matchedUser

    if (otpCode) {
      const otpCheck = await verifyOtpRecord(payload, {
        identifier: rawIdentifier,
        code: otpCode,
        purpose: 'login',
      })
      if (!otpCheck.ok) {
        return NextResponse.json({ error: otpCheck.error || 'Invalid OTP.' }, { status: 401 })
      }

      const issued = await issueSessionTokenForUser(payload, matchedUser)
      token = issued.token
      finalUser = issued.user
    } else {
      const result = await payload.login({
        collection: 'users',
        data: {
          email: matchedUser.email,
          password,
        },
      })

      if (!result?.token || !result?.user) {
        return NextResponse.json(
          { error: 'Invalid password. Please check your credentials and try again.' },
          { status: 401 },
        )
      }

      token = result.token
      finalUser = result.user
    }

    const isHttps =
      req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https'
    const cookieStore = await cookies()
    const cookiePrefix = payload.config.cookiePrefix || 'payload'
    cookieStore.set(`${cookiePrefix}-token`, token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 14,
    })

    return NextResponse.json({
      user: finalUser,
      token,
    })
  } catch (err) {
    const message =
      err instanceof Error && err.message ? err.message : 'Invalid credentials provided.'
    return NextResponse.json({ error: message }, { status: 401 })
  }
}
