export function extractDigits(raw: string): string {
  return raw.replace(/\D/g, '')
}

export function normalizePhone(raw: string): string {
  const trimmed = raw.trim()
  const hasPlus = trimmed.startsWith('+')
  const digits = extractDigits(trimmed)
  if (!digits) return ''
  return hasPlus ? `+${digits}` : digits
}

export function isValidPhone(raw: string): boolean {
  const digits = extractDigits(raw)
  if (digits.length < 10 || digits.length > 15) return false
  // Reject trivial repeated-digit strings like 0000000000 or 1111111111
  if (/^(\d)\1+$/.test(digits)) return false
  return true
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim())
}
