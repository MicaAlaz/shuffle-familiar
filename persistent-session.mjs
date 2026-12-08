import { createHash, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
export const sessionDigest = id => createHash('sha256').update(id).digest('hex');
export function sealToken(token, key) { const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', key, iv); const encrypted = Buffer.concat([cipher.update(JSON.stringify(token), 'utf8'), cipher.final()]); return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64'); }
export function openToken(value, key) { const bytes = Buffer.from(value, 'base64'); if (bytes.length < 29)
    throw Error('Invalid encrypted session'); const d = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12)); d.setAuthTag(bytes.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(bytes.subarray(28)), d.final()]).toString('utf8')); }
