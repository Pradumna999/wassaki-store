import type { User } from '@/payload-types'
import { extractDigits, isValidEmail, isValidPhone, normalizePhone } from '@/utilities/phone'
import crypto from 'crypto'
import type { Payload } from 'payload'
import { getFieldsToSign, jwtSign } from 'payload'

export function parseIdentifier(raw: string): {
  valid: boolean
  channel: 'email' | 'phone'
  normalized: string
  error?: string
} {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { valid: false, channel: 'phone', normalized: '', error: 'Please enter a phone number or email address.' }
  }

  if (trimmed.includes('@')) {
    if (!isValidEmail(trimmed)) {
      return { valid: false, channel: 'email', normalized: '', error: 'Please enter a valid email address.' }
    }
    return { valid: true, channel: 'email', normalized: trimmed.toLowerCase() }
  }

  if (!isValidPhone(trimmed)) {
    return {
      valid: false,
      channel: 'phone',
      normalized: '',
      error: 'Please enter a valid 10 to 15 digit phone number.',
    }
  }

  return { valid: true, channel: 'phone', normalized: normalizePhone(trimmed) }
}

export async function findUserByIdentifier(
  payload: Payload,
  rawIdentifier: string,
): Promise<{ user: User | null; channel: 'email' | 'phone'; normalized: string; error?: string }> {
  const parsed = parseIdentifier(rawIdentifier)
  if (!parsed.valid) {
    return { user: null, channel: parsed.channel, normalized: '', error: parsed.error }
  }

  if (parsed.channel === 'email') {
    const res = await payload.find({
      collection: 'users',
      overrideAccess: true,
      limit: 1,
      where: {
        email: { equals: parsed.normalized },
      },
    })
    return { user: (res.docs[0] as User) || null, channel: 'email', normalized: parsed.normalized }
  }

  const digits = extractDigits(parsed.normalized)
  const last10 = digits.slice(-10)

  const res = await payload.find({
    collection: 'users',
    overrideAccess: true,
    limit: 5,
    where: {
      or: [
        { phone: { equals: parsed.normalized } },
        { phone: { equals: digits } },
        { phone: { equals: `+${digits}` } },
        { phone: { like: last10 } },
      ],
    },
  })

  // Exact digit match verification so substring `like` cannot false-match different numbers
  const matched =
    (res.docs as User[]).find((u) => {
      const uDigits = extractDigits(u.phone || '')
      if (!uDigits) return false
      return uDigits === digits || (uDigits.length >= 10 && uDigits.slice(-10) === last10)
    }) || null

  return { user: matched, channel: 'phone', normalized: parsed.normalized }
}

export async function verifyOtpRecord(
  payload: Payload,
  args: {
    identifier: string
    code: string
    purpose: 'login' | 'register'
  },
): Promise<{ ok: boolean; error?: string }> {
  const cleanCode = args.code.trim()
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Please enter the 6-digit OTP code.' }
  }

  const parsed = parseIdentifier(args.identifier)
  if (!parsed.valid) {
    return { ok: false, error: parsed.error || 'Invalid identifier.' }
  }

  const digits = parsed.channel === 'phone' ? extractDigits(parsed.normalized) : ''
  const last10 = digits.length >= 10 ? digits.slice(-10) : ''

  const found = await payload.find({
    collection: 'otp-codes',
    overrideAccess: true,
    sort: '-createdAt',
    limit: 5,
    where: {
      and: [
        { purpose: { equals: args.purpose } },
        { verified: { equals: false } },
        parsed.channel === 'email'
          ? { identifier: { equals: parsed.normalized } }
          : {
              or: [
                { identifier: { equals: parsed.normalized } },
                { identifier: { equals: digits } },
                ...(last10 ? [{ identifier: { like: last10 } }] : []),
              ],
            },
      ],
    },
  })

  const record = found.docs[0]
  if (!record) {
    return { ok: false, error: 'No active OTP found. Please request a new OTP.' }
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    return { ok: false, error: 'OTP has expired. Please request a new code.' }
  }

  const attempts = Number(record.attempts || 0)
  if (attempts >= 5) {
    return { ok: false, error: 'Too many invalid OTP attempts. Please request a new code.' }
  }

  if (record.code !== cleanCode) {
    await payload.update({
      collection: 'otp-codes',
      id: record.id,
      overrideAccess: true,
      data: { attempts: attempts + 1 },
    })
    return { ok: false, error: 'Incorrect OTP code. Please try again.' }
  }

  await payload.update({
    collection: 'otp-codes',
    id: record.id,
    overrideAccess: true,
    data: { verified: true },
  })

  return { ok: true }
}

export async function issueSessionTokenForUser(
  payload: Payload,
  userDoc: User,
): Promise<{ token: string; user: User }> {
  const collectionConfig = payload.collections['users'].config
  const tokenExpSec = collectionConfig.auth.tokenExpiration || 1209600
  let sid: string | undefined

  const rawUser = await payload.db.findOne<User>({
    collection: 'users',
    where: { id: { equals: userDoc.id } },
  })

  const user = rawUser || userDoc

  if (collectionConfig.auth.useSessions) {
    sid = crypto.randomUUID()
    const now = new Date()
    const expiresAt = new Date(now.getTime() + tokenExpSec * 1000)
    const activeSessions = (user.sessions || []).filter(
      (s) => new Date(s.expiresAt).getTime() > now.getTime(),
    )
    activeSessions.push({ id: sid, createdAt: now.toISOString(), expiresAt: expiresAt.toISOString() })

    await payload.db.updateOne({
      collection: 'users',
      id: user.id,
      data: {
        sessions: activeSessions,
      },
      returning: false,
    })
  }

  const fieldsToSign = getFieldsToSign({
    collectionConfig,
    email: user.email,
    sid,
    user: { ...user, collection: 'users' },
  })

  const { token } = await jwtSign({
    fieldsToSign,
    secret: payload.secret,
    tokenExpiration: tokenExpSec,
  })

  const cleanUser = await payload.findByID({
    collection: 'users',
    id: user.id,
    overrideAccess: true,
  })

  return { token, user: cleanUser as User }
}
