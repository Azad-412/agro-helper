import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';

export function isRemoteUrl(filePath?: string | null): boolean {
  return typeof filePath === 'string' && (filePath.startsWith('http://') || filePath.startsWith('https://'));
}

export function isCloudinaryEnabled(): boolean {
  return Boolean(
    config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret
  );
}

/**
 * Upload a local file (image/PDF/document) to Cloudinary using signed REST API.
 * Returns the permanent HTTPS secure_url, or null if Cloudinary is not enabled or upload fails.
 */
export async function uploadFileToCloudinary(
  localFilePath: string,
  folder: string,
  mimeType: string = 'application/octet-stream',
  deleteLocalAfterUpload: boolean = false
): Promise<string | null> {
  if (!isCloudinaryEnabled()) {
    return null;
  }

  try {
    if (!fs.existsSync(localFilePath)) {
      return null;
    }

    const { cloudName, apiKey, apiSecret } = config.cloudinary;
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash('sha1')
      .update(paramsToSign + apiSecret)
      .digest('hex');

    const fileBuffer = fs.readFileSync(localFilePath);
    const filename = path.basename(localFilePath);
    const blob = new Blob([fileBuffer], { type: mimeType });

    const formData = new FormData();
    formData.append('file', blob, filename);
    formData.append('folder', folder);
    formData.append('timestamp', String(timestamp));
    formData.append('api_key', apiKey);
    formData.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    const data = (await response.json().catch(() => null)) as any;
    if (!response.ok || !data?.secure_url) {
      console.warn('[Cloudinary] Upload failed:', data?.error?.message || response.statusText);
      return null;
    }

    if (deleteLocalAfterUpload) {
      try {
        fs.unlinkSync(localFilePath);
      } catch {
        // Ignore cleanup failure
      }
    }

    return data.secure_url as string;
  } catch (err: any) {
    console.warn('[Cloudinary] Upload error (falling back to local storage):', err?.message || err);
    return null;
  }
}

/**
 * Fetch remote image/file bytes as a Buffer (for Gemini multimodal AI analysis of Cloudinary assets)
 */
export async function fetchRemoteBuffer(url: string): Promise<Buffer | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const arrayBuf = await response.arrayBuffer();
    return Buffer.from(arrayBuf);
  } catch (err: any) {
    console.warn('[Cloudinary] Failed to fetch remote media:', err?.message || err);
    return null;
  }
}
