import express from 'express';
import {
  sendLinkPhoneOtp,
  verifyLinkPhoneOtp,
  linkGoogleStart,
} from '../controllers/linkController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { requireAuth } from '../middlewares/JWT.js';
import { otpSendLimiter, otpVerifyLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

// All of these work only while logged in.
router.post('/link/phone/send', requireAuth, otpSendLimiter, asyncHandler(sendLinkPhoneOtp));
router.post('/link/phone/verify', requireAuth, otpVerifyLimiter, asyncHandler(verifyLinkPhoneOtp));
// Open this in the browser (a normal link, not fetch): it redirects to Google.
router.get('/link/google', requireAuth, asyncHandler(linkGoogleStart));

export default router;
