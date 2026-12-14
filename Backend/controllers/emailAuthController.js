import crypto from 'crypto';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import EmailCode from '../models/EmailCode.js';
import cookieToken from '../utils/token.js';
import { setAuthCookie } from '../utils/cookie.js';
import { cleanEmail } from '../utils/validate.js';
import { sendMail } from '../utils/mailer.js';
import { HttpError } from '../middlewares/errorHandler.js';
import { JWT_SECRET_KEY, isMailConfigured } from '../config/envConfig.js';

const COOLDOWN_MS = 30 * 1000;
const CODE_LIFETIME_MS = 10 * 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;
const PURPOSES = ['signup', 'reset'];

const hashCode = (email, purpose, code) =>
  crypto
    .createHmac('sha256', JWT_SECRET_KEY)
    .update(`${email}:${purpose}:${code}`)
    .digest('hex');

const readInput = (body) => {
  const email = cleanEmail(body?.email);
  const purpose = body?.purpose;
  if (!email) throw new HttpError(400, 'Enter a valid email address');
  if (!PURPOSES.includes(purpose)) throw new HttpError(400, 'Invalid request');
  return { email, purpose };
};

export const sendEmailCode = async (req, res) => {
  if (!isMailConfigured()) {
    throw new HttpError(503, 'Email sign-in is not available right now');
  }
  const { email, purpose } = readInput(req.body);

  const exists = await User.exists({ email });
  if (purpose === 'signup' && exists) {
    throw new HttpError(409, 'This email is already registered. Please log in.');
  }
  if (purpose === 'reset' && !exists) {
    throw new HttpError(404, 'No account found with this email.');
  }

  const now = Date.now();
  if (await EmailCode.exists({ email, createdAt: { $gt: new Date(now - COOLDOWN_MS) } })) {
    throw new HttpError(429, 'Please wait 30 seconds before asking for another code');
  }
  const lastHour = await EmailCode.countDocuments({
    email,
    createdAt: { $gt: new Date(now - 60 * 60 * 1000) },
  });
  if (lastHour >= MAX_SENDS_PER_HOUR) {
    throw new HttpError(429, 'Too many codes sent to this email. Try again in an hour');
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const record = await EmailCode.create({
    email,
    purpose,
    codeHash: hashCode(email, purpose, code),
  });

  try {
    await sendMail({
      to: email,
      subject: `Your roommate.in code: ${code}`,
      text: `Your roommate.in code is ${code}.\nIt expires in 10 minutes.\nIf you did not ask for it, you can ignore this email.`,
    });
  } catch (err) {
    await EmailCode.deleteOne({ _id: record._id });
    console.error('Send email failed:', err.message);
    throw new HttpError(502, 'Could not send the email. Please try again.');
  }

  res.status(200).json({ message: 'Code sent' });
};

export const verifyEmailCode = async (req, res) => {
  const { email, purpose } = readInput(req.body);
  const { code, password } = req.body;

  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new HttpError(400, 'Enter the 6-digit code from the email');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters');
  }
  if (Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password is too long (max 72 characters)');
  }

  // Only the newest code for this email counts.
  const latest = await EmailCode.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!latest || Date.now() - latest.createdAt.getTime() > CODE_LIFETIME_MS) {
    throw new HttpError(400, 'This code has expired. Request a new one');
  }
  const tried = await EmailCode.findOneAndUpdate(
    { _id: latest._id },
    { $inc: { attempts: 1 } },
    { new: true }
  );
  if (!tried || tried.attempts > MAX_ATTEMPTS) {
    await EmailCode.deleteMany({ email, purpose });
    throw new HttpError(429, 'Too many wrong codes. Request a new one');
  }

  const given = Buffer.from(hashCode(email, purpose, code));
  const saved = Buffer.from(latest.codeHash);
  if (given.length !== saved.length || !crypto.timingSafeEqual(given, saved)) {
    return res.status(400).json({
      error: 'That code did not match',
      message: 'That code did not match',
      verified: false,
    });
  }

  await EmailCode.deleteMany({ email, purpose }); // one-time use
  const hashed = await bcrypt.hash(password, 10);

  let user;
  let isNewUser = false;
  if (purpose === 'signup') {
    try {
      user = await User.create({ email, password: hashed, authProvider: 'email' });
      isNewUser = true;
    } catch (err) {
      if (err.code === 11000) {
        throw new HttpError(409, 'This email is already registered. Please log in.');
      }
      throw err;
    }
  } else {
    user = await User.findOneAndUpdate({ email }, { password: hashed }, { new: true });
    if (!user) throw new HttpError(404, 'No account found with this email.');
  }

  setAuthCookie(res, cookieToken(user));
  res.status(200).json({ message: 'Verified', verified: true, isNewUser });
};
