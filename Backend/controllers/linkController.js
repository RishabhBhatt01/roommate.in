import User from '../models/User.js';
import OtpSession from '../models/OtpSession.js';
import { cleanPhone } from '../utils/validate.js';
import { sendSms, verifySms } from '../utils/sms.js';
import { HttpError } from '../middlewares/errorHandler.js';
import { beginGoogle } from './googleAuthController.js';

const COOLDOWN_MS = 30 * 1000;
const OTP_LIFETIME_MS = 10 * 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

// Step 1: the logged-in user types a phone number and gets a code.
export const sendLinkPhoneOtp = async (req, res) => {
  const phone = cleanPhone(req.body?.phone);
  if (!phone) throw new HttpError(400, 'Enter a valid 10-digit mobile number');
  if (req.user.phone) throw new HttpError(400, 'Your account already has a phone number');
  // No merging in version 1: a number that has its own account is refused.
  if (await User.exists({ phone })) {
    throw new HttpError(409, 'This number belongs to another account');
  }

  const now = Date.now();
  if (await OtpSession.exists({ phone, createdAt: { $gt: new Date(now - COOLDOWN_MS) } })) {
    throw new HttpError(429, 'Please wait 30 seconds before asking for another code');
  }
  const lastHour = await OtpSession.countDocuments({
    phone,
    createdAt: { $gt: new Date(now - 60 * 60 * 1000) },
  });
  if (lastHour >= MAX_SENDS_PER_HOUR) {
    throw new HttpError(429, 'Too many codes sent to this number. Try again in an hour');
  }

  const sessionId = await sendSms(phone);
  await OtpSession.create({ phone, sessionId, purpose: 'link', userId: req.user._id });
  res.json({ message: 'OTP sent', sessionId });
};

// Step 2: the code is checked, then the phone is saved on the account.
export const verifyLinkPhoneOtp = async (req, res) => {
  const { sessionId, otp } = req.body || {};
  if (typeof sessionId !== 'string' || !/^[\w-]{8,64}$/.test(sessionId)) {
    throw new HttpError(400, 'Session id and otp are required');
  }
  if (typeof otp !== 'string' || !/^\d{4,8}$/.test(otp)) {
    throw new HttpError(400, 'Enter the code from the SMS');
  }

  // The session must be a "link" session started by THIS logged-in user.
  const session = await OtpSession.findOneAndUpdate(
    { sessionId, purpose: 'link', userId: req.user._id },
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

  if (!(await verifySms(sessionId, otp))) {
    return res.status(400).json({
      error: 'OTP verification failed',
      message: 'OTP verification failed',
      verified: false,
    });
  }
  await OtpSession.deleteOne({ _id: session._id });

  try {
    await User.updateOne(
      { _id: req.user._id },
      {
        phone: session.phone,
        authProvider: req.user.authProvider === 'phone' ? 'phone' : 'both',
      }
    );
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'This number belongs to another account');
    }
    throw err;
  }
  res.json({ message: 'Phone number linked', verified: true });
};

// Google: the browser is sent to Google; the callback finishes the link.
export const linkGoogleStart = (req, res) => {
  if (req.user.googleId) {
    throw new HttpError(400, 'Your account already has a Google login');
  }
  return beginGoogle(res, { link: true });
};
