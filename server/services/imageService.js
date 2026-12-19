import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { uploadDirectory } from '../config/uploads.js';

const extensionsByMimeType = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]);

export async function uploadImage(buffer, mimeType, request) {
  const extension = extensionsByMimeType.get(mimeType);
  if (!extension) throw new Error('Unsupported image type reached image storage');
  const imageFilename = `${randomUUID()}.${extension}`;
  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(path.join(uploadDirectory, imageFilename), buffer, { flag: 'wx' });
  const publicBaseUrl = (process.env.PUBLIC_SERVER_URL || `${request.protocol}://${request.get('host')}`).replace(/\/+$/, '');
  return { imageUrl: `${publicBaseUrl}/uploads/${imageFilename}`, imageFilename };
}

export async function removeImage(imageFilename) {
  if (typeof imageFilename !== 'string' || !/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(imageFilename)) return;
  try { await unlink(path.join(uploadDirectory, imageFilename)); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
