import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) return callback(new ApiError(400, 'Upload a JPEG, PNG, or WebP image'));
    callback(null, true);
  },
});

function hasValidSignature(buffer, mimeType) {
  if (mimeType === 'image/jpeg') return buffer?.[0] === 0xff && buffer?.[1] === 0xd8 && buffer?.[2] === 0xff;
  if (mimeType === 'image/png') return buffer?.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === 'image/webp') return buffer?.toString('ascii', 0, 4) === 'RIFF' && buffer?.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

export const imageUpload = upload.single('image');

export function validateUploadedImage(req, _res, next) {
  if (req.file && !hasValidSignature(req.file.buffer, req.file.mimetype)) return next(new ApiError(400, 'The uploaded file is not a valid JPEG, PNG, or WebP image'));
  next();
}

export function normalizeItemForm(req, _res, next) {
  if (typeof req.body.location === 'string') {
    try { req.body.location = JSON.parse(req.body.location); }
    catch { return next(new ApiError(400, 'Location must be valid JSON')); }
  }
  if (req.body['location[city]'] !== undefined || req.body['location[area]'] !== undefined) {
    req.body.location ||= {};
    req.body.location.city ??= req.body['location[city]'];
    req.body.location.area ??= req.body['location[area]'];
  }
  delete req.body['location[city]'];
  delete req.body['location[area]'];
  next();
}
