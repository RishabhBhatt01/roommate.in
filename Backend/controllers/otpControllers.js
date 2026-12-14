import axios from 'axios';
import User from '../models/User.js';
import OtpSession from '../models/OtpSession.js';
import cookieToken from '../utils/token.js';
import { setAuthCookie } from '../utils/cookie.js';
import { cleanPhone } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';
import { TWOFACTOR_API_KEY } from '../config/envConfig.js';

const COOLDOWN_MS = 30 * 1000;
const OTP_LIFETIME_MS = 10 * 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

export const sendOtp = async (req, res) => {
  const phone = cleanPhone(req.body?.phone);
  if (!phone) {
    throw new HttpError(400, 'Enter a valid 10-digit mobile number');
  }

  const purpose = req.body?.purpose === 'reset' ? 'reset' : 'signup';
  const exists = await User.exists({ phone });
  if (purpose === 'signup' && exists) {
    throw new HttpError(409, 'This number is already registered. Please log in.');
  }
  if (purpose === 'reset' && !exists) {
    throw new HttpError(404, 'No account found with this number.');
  }

  // Limits per phone number (the route also limits per IP).
  const now = Date.now();
  const recent = await OtpSession.exists({
    phone,
    createdAt: { $gt: new Date(now - COOLDOWN_MS) },
  });
  if (recent) {
    throw new HttpError(429, 'Please wait 30 seconds before asking for another code');
  }
  const lastHour = await OtpSession.countDocuments({
    phone,
    createdAt: { $gt: new Date(now - 60 * 60 * 1000) },
  });
  if (lastHour >= MAX_SENDS_PER_HOUR) {
    throw new HttpError(429, 'Too many codes sent to this number. Try again in an hour');
  }

  let sessionId;
  try {
    const url = `https://2factor.in/API/V1/${TWOFACTOR_API_KEY}/SMS/${phone}/AUTOGEN`;
    const { data } = await axios.get(url, { timeout: 10000 });
    if (data?.Status !== 'Success' || !data?.Details) {
      throw new Error('2Factor did not accept the request');
    }
    sessionId = String(data.Details);
  } catch (err) {
    // err.message only: the full axios error contains the URL with the API key.
    console.error('Send OTP failed:', err.message);
    throw new HttpError(502, 'Could not send the code. Please try again.');
  }

  await OtpSession.create({ phone, sessionId, purpose });

  res.status(200).json({ message: 'OTP sent', sessionId });
};

export const verifyOtp = async (req, res) => {
  const { sessionId, otp } = req.body || {};

  if (typeof sessionId !== 'string' || !/^[\w-]{8,64}$/.test(sessionId)) {
    throw new HttpError(400, 'Session id and otp are required');
  }
  if (typeof otp !== 'string' || !/^\d{4,8}$/.test(otp)) {
    throw new HttpError(400, 'Enter the code from the SMS');
  }

  // The phone comes from OUR database, never from the request body.
  const session = await OtpSession.findOneAndUpdate(
    { sessionId, purpose: { $ne: 'link' } }, // link codes are only for /link/phone/verify
    { $inc: { attempts: 1 } },
    { new: true }
  );
  if (!session || Date.now() - session.createdAt.getTime() > OTP_LIFETIME_MS) {
    throw new HttpError(400, 'This code has expired. Request a new one');
  }
  if (session.attempts > MAX_ATTEMPTS) {
    await OtpSession.deleteOne({ _id: session._id });
    throw new HttpError(429, 'Too many wrong codes. Request a new one');
  }

  let details;
  try {
    const url = `https://2factor.in/API/V1/${TWOFACTOR_API_KEY}/SMS/VERIFY/${encodeURIComponent(
      sessionId
    )}/${encodeURIComponent(otp)}`;
    const { data } = await axios.get(url, { timeout: 10000 });
    details = data?.Details;
  } catch (err) {
    // 2Factor may answer a wrong code with an HTTP error; read its message.
    details = err.response?.data?.Details;
    if (!details) {
      console.error('Verify OTP failed:', err.message);
      throw new HttpError(502, 'Could not verify right now. Please try again.');
    }
  }

  if (details !== 'OTP Matched') {
    return res.status(400).json({
      error: 'OTP verification failed',
      message: 'OTP verification failed',
      verified: false,
    });
  }

  // One-time use.
  await OtpSession.deleteOne({ _id: session._id });

  // The phone is the one that really received the code (from our database).
  let user = await User.findOne({ phone: session.phone });
  let isNewUser = false;
  if (session.purpose === 'signup') {
    if (user) {
      throw new HttpError(409, 'This number is already registered. Please log in.');
    }
    try {
      user = await User.create({ phone: session.phone, authProvider: 'phone' });
      isNewUser = true;
    } catch (err) {
      if (err.code === 11000) {
        throw new HttpError(409, 'This number is already registered. Please log in.');
      }
      throw err;
    }
  } else if (!user) {
    throw new HttpError(404, 'No account found with this number.');
  }

  const hasPassword = !!(await User.exists({
    _id: user._id,
    password: { $nin: ['', null] },
  }));

  setAuthCookie(res, cookieToken(user));

  return res.status(200).json({
    message: 'Otp verified',
    verified: true,
    isNewUser,
    hasPassword,
  });
};
