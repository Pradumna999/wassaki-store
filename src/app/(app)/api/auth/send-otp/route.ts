import { findUserByIdentifier, parseIdentifier } from '@/utilities/authHelpers'
import configPromise from '@payload-config'
import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

async function deliverOtpViaTwilio(phone: string, code: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const auth = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM_NUMBER
  if (!sid || !auth || !from) return false

  try {
    const body = new URLSearchParams({
      To: phone.startsWith('+') ? phone : `+91${phone}`,
      From: from,
      Body: `Your Wassaki Collection verification OTP is ${code}. Valid for 10 minutes.`,
    })
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${auth}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string
      purpose?: 'login' | 'register'
    }

    const rawIdentifier = (body.identifier || '').trim()
    const purpose = body.purpose === 'register' ? 'register' : 'login'

    const parsed = parseIdentifier(rawIdentifier)
    if (!parsed.valid) {
      return NextResponse.json({ error: parsed.error || 'Invalid phone or email.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const { user } = await findUserByIdentifier(payload, rawIdentifier)

    if (purpose === 'login' && !user) {
      return NextResponse.json(
        {
          error:
            parsed.channel === 'phone'
              ? 'No account registered with this phone number. Please sign up first.'
              : 'No account registered with this email address. Please sign up first.',
        },
        { status: 404 },
      )
    }

    if (purpose === 'register' && user) {
      return NextResponse.json(
        { error: 'An account with this phone number or email already exists. Please sign in.' },
        { status: 409 },
      )
    }

    const code = String(crypto.randomInt(100000, 999999))
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    await payload.create({
      collection: 'otp-codes',
      overrideAccess: true,
      data: {
        identifier: parsed.normalized,
        channel: parsed.channel,
        code,
        purpose,
        expiresAt,
        attempts: 0,
        verified: false,
      },
    })

    let deliveredExternally = false
    if (parsed.channel === 'phone') {
      deliveredExternally = await deliverOtpViaTwilio(parsed.normalized, code)
    }

    payload.logger.info(
      `[Wassaki OTP] ${purpose.toUpperCase()} OTP for ${parsed.normalized} (${parsed.channel}): ${code}`,
    )

    return NextResponse.json({
      sent: true,
      channel: parsed.channel,
      deliveryMode: deliveredExternally ? 'sms' : 'demo',
      // Expose demoOtp only when external SMS provider is not configured
      ...(!deliveredExternally ? { demoOtp: code } : {}),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to send OTP.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
