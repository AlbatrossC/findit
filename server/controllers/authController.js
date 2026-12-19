import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken } from '../utils/generateToken.js';
export async function register(req, res, next) {
  try {
    const email = req.body.email.toLowerCase();
    if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');
    const user = await User.create({ name: req.body.name, email, password: req.body.password });
    res.status(201).json({ success: true, message: 'Your account is ready', data: { user: user.toPublicJSON(), token: generateToken(user._id) } });
  } catch (error) { next(error); }
}
export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Email or password is incorrect');
    res.json({ success: true, message: 'Welcome back', data: { user: user.toPublicJSON(), token: generateToken(user._id) } });
  } catch (error) { next(error); }
}
export function me(req, res) { res.json({ success: true, data: { user: req.user.toPublicJSON() } }); }
