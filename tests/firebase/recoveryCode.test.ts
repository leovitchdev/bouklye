import { describe, expect, it } from 'vitest'
import {
  generateRecoveryCode,
  normalizeRecoveryCode,
  recoveryCodeObjectKey,
} from '../../src/lib/recoveryCode'

describe('paper recovery code', () => {
  it('generates a grouped, high-entropy alphanumeric code with a check symbol', () => {
    const code = generateRecoveryCode()
    const groups = code.split('-')

    expect(groups.map((group) => group.length)).toEqual([4, 4, 4, 5])
    expect(groups.join('')).toMatch(/^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{17}$/)
    expect(normalizeRecoveryCode(code)).toBe(groups.join(''))
  })

  it('accepts lowercase, spacing, and common handwritten substitutions', () => {
    const code = generateRecoveryCode()
    const canonical = recoveryCodeObjectKey(code)
    expect(normalizeRecoveryCode(` ${code.toLowerCase().replaceAll('-', ' ')} `)).toBe(canonical)

    const withZero = Array.from({ length: 20 }, generateRecoveryCode)
      .map(recoveryCodeObjectKey)
      .find((candidate) => candidate.includes('0'))
    expect(withZero).toBeDefined()
    expect(normalizeRecoveryCode(withZero!.replace('0', 'O'))).toBe(withZero)
  })

  it('detects a mistyped symbol and rejects unsupported characters', () => {
    const canonical = recoveryCodeObjectKey(generateRecoveryCode())
    const first = canonical[0]
    const replacement = first === '0' ? '1' : '0'
    expect(normalizeRecoveryCode(`${replacement}${canonical.slice(1)}`)).toBeNull()
    expect(normalizeRecoveryCode(`${canonical.slice(0, -1)}*`)).toBeNull()
  })

  it('generates distinct recovery codes', () => {
    const codes = new Set(Array.from({ length: 100 }, generateRecoveryCode))
    expect(codes.size).toBe(100)
  })
})