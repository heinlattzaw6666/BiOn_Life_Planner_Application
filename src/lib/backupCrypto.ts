import { z } from 'zod';
import {
  backupPayloadSchema,
  encryptedBackupEnvelopeSchema,
  type BackupPayload,
  type EncryptedBackupEnvelope,
} from '@/src/lib/validation';

const PBKDF2_ITERATIONS = 210_000;
const MAX_BACKUP_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety limit

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function assertWebCryptoAvailable(): SubtleCrypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error(
      'Web Crypto encryption is unavailable in this context. Please use HTTPS or localhost.'
    );
  }
  return globalThis.crypto.subtle;
}

async function deriveAesKey(
  subtle: SubtleCrypto,
  password: string,
  salt: Uint8Array,
  iterations: number,
  usage: KeyUsage[]
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    usage
  );
}

export async function encryptBackupPayload(
  payload: BackupPayload,
  password: string
): Promise<EncryptedBackupEnvelope> {
  if (!password || password.length < 4) {
    throw new Error('Encryption password must be at least 4 characters long.');
  }

  const subtle = assertWebCryptoAvailable();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(subtle, password, salt, PBKDF2_ITERATIONS, ['encrypt']);

  const plaintextBytes = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintextBytes
  );

  return {
    format: 'mylife-encrypted-backup',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    cipher: 'AES-GCM',
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(cipherBuffer)),
    exportedAt: payload.exportedAt,
  };
}

export async function decryptBackupEnvelope(
  envelope: EncryptedBackupEnvelope,
  password: string
): Promise<BackupPayload> {
  if (!password) {
    throw new Error('Please enter the backup password.');
  }

  const subtle = assertWebCryptoAvailable();
  let salt: Uint8Array;
  let iv: Uint8Array;
  let ciphertext: Uint8Array;
  try {
    salt = fromBase64(envelope.salt);
    iv = fromBase64(envelope.iv);
    ciphertext = fromBase64(envelope.ciphertext);
  } catch {
    throw new Error('Corrupted encrypted backup file (invalid encoding).');
  }

  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('Corrupted encrypted backup file (invalid cryptographic parameters).');
  }

  const key = await deriveAesKey(subtle, password, salt, envelope.iterations, ['decrypt']);

  let decryptedBuffer: ArrayBuffer;
  try {
    decryptedBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource
    );
  } catch {
    throw new Error('Incorrect password or corrupted encrypted backup file.');
  }

  const jsonText = new TextDecoder().decode(decryptedBuffer);
  const parsed = safeJsonParse(jsonText);
  return validateBackupPayload(parsed);
}

export function safeJsonParse(rawText: string): unknown {
  if (rawText.length > MAX_BACKUP_FILE_BYTES) {
    throw new Error('Backup file is too large (maximum 25 MB).');
  }
  try {
    return JSON.parse(rawText, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    });
  } catch {
    throw new Error('Invalid JSON file. Please select a valid BiOn backup file.');
  }
}

export function validateBackupPayload(raw: unknown): BackupPayload {
  try {
    return backupPayloadSchema.parse(raw);
  } catch (err) {
    if (err instanceof z.ZodError) {
      throw new Error('Backup data structure is invalid or from an incompatible format.');
    }
    throw err;
  }
}

export type ParsedBackupFile =
  | { kind: 'plain'; payload: BackupPayload }
  | { kind: 'encrypted'; envelope: EncryptedBackupEnvelope };

export function inspectBackupFileText(rawText: string): ParsedBackupFile {
  const parsed = safeJsonParse(rawText);

  if (
    parsed &&
    typeof parsed === 'object' &&
    (parsed as { format?: unknown }).format === 'mylife-encrypted-backup'
  ) {
    const envelopeResult = encryptedBackupEnvelopeSchema.safeParse(parsed);
    if (!envelopeResult.success) {
      throw new Error('Encrypted backup file header is invalid or corrupted.');
    }
    return { kind: 'encrypted', envelope: envelopeResult.data };
  }

  return { kind: 'plain', payload: validateBackupPayload(parsed) };
}
