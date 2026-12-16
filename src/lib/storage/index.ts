import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { sanitizeFilename } from "@/lib/security/sanitize";

export interface StoredObject {
  storageKey: string;
  sizeBytes: number;
  mimeType: string;
  originalName: string;
}

const DEFAULT_LOCAL_DIR = process.env.VERCEL ? "/tmp/.uploads" : ".uploads";
const LOCAL_ROOT = path.resolve(
  process.cwd(),
  process.env.LOCAL_UPLOAD_DIR || DEFAULT_LOCAL_DIR
);

function resolveSafeLocalPath(storageKey: string): string {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(LOCAL_ROOT, normalized);
  if (!fullPath.startsWith(LOCAL_ROOT)) {
    throw new Error("Invalid storage path");
  }
  return fullPath;
}

/**
 * Validates file magic bytes against declared MIME type to prevent spoofed uploads.
 */
export function verifyFileSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

/**
 * Stores documents privately outside `public/`.
 * Supports local private filesystem by default, and can be extended to S3/R2
 * via STORAGE_PROVIDER="s3" once bucket credentials are provisioned.
 */
export async function savePrivateFile(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder: "offer-letters" | "weekly-reports" | "certificates" | "other";
}): Promise<StoredObject> {
  const provider = (process.env.STORAGE_PROVIDER ?? "local").toLowerCase();
  const safeName = sanitizeFilename(params.originalName);
  const uniqueId = crypto.randomUUID();
  const storageKey = `${params.folder}/${uniqueId}-${safeName}`;

  if (provider === "s3") {
    if (
      !process.env.S3_BUCKET ||
      !process.env.S3_ACCESS_KEY_ID ||
      !process.env.S3_SECRET_ACCESS_KEY
    ) {
      throw new Error(
        "S3 storage is selected but S3_BUCKET / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY are missing."
      );
    }
    throw new Error(
      "S3 upload adapter requires @aws-sdk/client-s3 installation; see README Storage section or set STORAGE_PROVIDER=local."
    );
  }

  const targetPath = resolveSafeLocalPath(storageKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, params.buffer);

  return {
    storageKey,
    sizeBytes: params.buffer.byteLength,
    mimeType: params.mimeType,
    originalName: safeName,
  };
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  const targetPath = resolveSafeLocalPath(storageKey);
  return fs.readFile(targetPath);
}

export async function deletePrivateFile(storageKey: string): Promise<void> {
  try {
    const targetPath = resolveSafeLocalPath(storageKey);
    await fs.unlink(targetPath);
  } catch {
    // Ignore missing file on cleanup
  }
}
