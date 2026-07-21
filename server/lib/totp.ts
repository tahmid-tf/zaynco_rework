import * as crypto from 'crypto';

const B32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Decode(str: string): Buffer {
  const clean = str.toUpperCase().replace(/=+$/, '');
  let bits = '';
  for (let i = 0; i < clean.length; i++) {
    const idx = B32_CHARS.indexOf(clean[i]);
    if (idx === -1) throw new Error('Invalid base32 character');
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    const byte = bits.slice(i, i + 8);
    if (byte.length === 8) bytes.push(parseInt(byte, 2));
  }
  return Buffer.from(bytes);
}

export function verifyTOTP(token: string, secret: string, windowSteps: number = 1): boolean {
  try {
    const key = base32Decode(secret);
    const epoch = Math.floor(Date.now() / 1000);
    const time = Math.floor(epoch / 30);

    for (let i = -windowSteps; i <= windowSteps; i++) {
      const checkTime = time + i;
      const buffer = Buffer.alloc(8);
      buffer.writeBigInt64BE(BigInt(checkTime), 0);

      const hmac = crypto.createHmac('sha1', key);
      hmac.update(buffer);
      const hmacResult = hmac.digest();

      const offset = hmacResult[hmacResult.length - 1] & 0xf;
      const code =
        ((hmacResult[offset] & 0x7f) << 24) |
        ((hmacResult[offset + 1] & 0xff) << 16) |
        ((hmacResult[offset + 2] & 0xff) << 8) |
        (hmacResult[offset + 3] & 0xff);

      const computed = (code % 1_000_000).toString().padStart(6, '0');
      if (computed === token) return true;
    }
  } catch (e) {
    console.error('Error verifying TOTP:', e);
  }
  return false;
}

export function generateSecret(): string {
  let secret = '';
  for (let i = 0; i < 16; i++) {
    secret += B32_CHARS[Math.floor(Math.random() * B32_CHARS.length)];
  }
  return secret;
}
