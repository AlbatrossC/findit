import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
export async function requireAuth(req, _res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please sign in to continue');
    if (!process.env.JWT_SECRET) throw new ApiError(500, 'Authentication is not configured');
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'findit-api', audience: 'findit-client' });
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, 'Your session is no longer valid');
    req.user = user;
    next();
  } catch (error) { next(error instanceof ApiError ? error : new ApiError(401, 'Your session is invalid or expired')); }
}
