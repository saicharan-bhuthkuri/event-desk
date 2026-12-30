import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MAX_UPLOAD_BYTES = Math.max(
  1024,
  Number.parseInt(process.env.MAX_UPLOAD_BYTES || String(8 * 1024 * 1024), 10) ||
    8 * 1024 * 1024
);

// Stored outside the frontend web root; override via UPLOADS_DIR in production
export const UPLOADS_DIR = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(process.cwd(), 'uploads')
);

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export interface AllowedFileType {
  ext: 'png' | 'jpg' | 'webp' | 'gif' | 'pdf';
  mime: string;
  disposition: 'inline' | 'attachment';
}

const MIME_MAP: Record<string, AllowedFileType> = {
  'image/png': { ext: 'png', mime: 'image/png', disposition: 'inline' },
  'image/jpeg': { ext: 'jpg', mime: 'image/jpeg', disposition: 'inline' },
  'image/webp': { ext: 'webp', mime: 'image/webp', disposition: 'inline' },
  'image/gif': { ext: 'gif', mime: 'image/gif', disposition: 'inline' },
  'application/pdf': { ext: 'pdf', mime: 'application/pdf', disposition: 'attachment' },
};

const EXT_MAP: Record<string, AllowedFileType> = {
  png: MIME_MAP['image/png'],
  jpg: MIME_MAP['image/jpeg'],
  webp: MIME_MAP['image/webp'],
  gif: MIME_MAP['image/gif'],
  pdf: MIME_MAP['application/pdf'],
};

const STORED_NAME_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp|gif|pdf)$/i;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

/**
 * Verify actual file signature (magic bytes) — never trust MIME header or extension alone.
 */
function matchesMagicBytes(buf: Buffer, ext: AllowedFileType['ext']): boolean {
  if (buf.length < 12) return false;

  switch (ext) {
    case 'png':
      // 89 50 4E 47 0D 0A 1A 0A
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'jpg':
      // FF D8 FF
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'gif':
      // GIF87a or GIF89a
      return (
        buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
        buf.subarray(0, 6).toString('ascii') === 'GIF89a'
      );
    case 'webp':
      // RIFF....WEBP
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'pdf':
      // %PDF-
      return buf.subarray(0, 5).toString('ascii') === '%PDF-';
    default:
      return false;
  }
}

export function validateAndSaveUpload(dataUrl: string):
  | { ok: true; storedName: string; mime: string; size: number }
  | { ok: false; status: number; error: string } {
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    return { ok: false, status: 400, error: 'Invalid file payload.' };
  }

  const declaredMime = match[1].toLowerCase();
  const base64Payload = match[2].replace(/\s+/g, '');
  const typeInfo = MIME_MAP[declaredMime];
  if (!typeInfo) {
    return {
      ok: false,
      status: 400,
      error: 'Only PNG, JPG, WEBP, GIF images and PDF files are allowed.',
    };
  }

  if (!BASE64_RE.test(base64Payload)) {
    return { ok: false, status: 400, error: 'Malformed base64 file data.' };
  }

  // Rough size pre-check before allocating full buffer
  const approxBytes = Math.floor((base64Payload.length * 3) / 4);
  if (approxBytes > MAX_UPLOAD_BYTES + 1024) {
    return {
      ok: false,
      status: 413,
      error: `File must be ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB or smaller.`,
    };
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      status: 413,
      error: `File must be ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB or smaller.`,
    };
  }

  if (!matchesMagicBytes(buffer, typeInfo.ext)) {
    return {
      ok: false,
      status: 400,
      error: 'File content does not match the declared file type.',
    };
  }

  const storedName = `${crypto.randomUUID()}.${typeInfo.ext}`;
  const fullPath = path.resolve(UPLOADS_DIR, storedName);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { ok: false, status: 400, error: 'Invalid storage path.' };
  }

  fs.writeFileSync(fullPath, buffer, { mode: 0o600 });
  return { ok: true, storedName, mime: typeInfo.mime, size: buffer.length };
}

export function resolveSafeUpload(filename: string): {
  fullPath: string;
  typeInfo: AllowedFileType;
} | null {
  if (!STORED_NAME_RE.test(filename)) return null;
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const typeInfo = EXT_MAP[ext];
  if (!typeInfo) return null;

  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) return null;
  if (!fs.existsSync(fullPath)) return null;

  return { fullPath, typeInfo };
}
