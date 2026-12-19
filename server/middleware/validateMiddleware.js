import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(new ApiError(400, 'Please correct the highlighted fields', result.array().map(({ path, msg }) => ({ field: path, message: msg }))));
  }
  return next();
}
