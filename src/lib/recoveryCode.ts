const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const RANDOM_BYTES = 10
const DATA_SYMBOLS = 16
const GROUP_SIZE = 4
const CODE_PATTERN = /^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{17}$/

/** Generate a paper-friendly locator. It does not encrypt or decrypt backup data. */
export function generateRecoveryCode(): string {
  const cryptoApi = globalThis.crypto
  if (!cryptoApi?.getRandomValues) throw new Error('secure_random_unavailable')

  const random = cryptoApi.getRandomValues(new Uint8Array(RANDOM_BYTES))
  const payload = encodeBase32(random)
  const compact = `${payload}${checksum(payload)}`
  return groupCode(compact)
}

/** Normalize spacing/case and common handwriting substitutions, then verify the check symbol. */
export function normalizeRecoveryCode(input: string): string | null {
  const compact = input
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')

  if (!CODE_PATTERN.test(compact)) return null
  const payload = compact.slice(0, DATA_SYMBOLS)
  if (compact[DATA_SYMBOLS] !== checksum(payload)) return null
  return compact
}

/** Return the canonical, ungrouped capability used in the Storage object path. */
export function recoveryCodeObjectKey(input: string): string {
  const normalized = normalizeRecoveryCode(input)
  if (!normalized) throw new Error('backup_code_invalid')
  return normalized
}

function encodeBase32(bytes: Uint8Array): string {
  let output = ''
  for (let symbol = 0; symbol < DATA_SYMBOLS; symbol += 1) {
    let value = 0
    for (let bit = 0; bit < 5; bit += 1) {
      const bitIndex = symbol * 5 + bit
      value <<= 1
      if (bitIndex < bytes.length * 8) {
        value |= (bytes[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1
      }
    }
    output += ALPHABET[value]
  }
  return output
}

function checksum(payload: string): string {
  const sum = Array.from(payload).reduce((total, character) => total + ALPHABET.indexOf(character), 0)
  return ALPHABET[sum % ALPHABET.length]
}

function groupCode(code: string): string {
  const groups: string[] = []
  for (let start = 0; start < code.length; start += GROUP_SIZE) {
    const group = code.slice(start, start + GROUP_SIZE)
    if (group.length === 1 && groups.length > 0) groups[groups.length - 1] += group
    else groups.push(group)
  }
  return groups.join('-')
}
