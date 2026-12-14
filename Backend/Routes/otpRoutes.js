import express from 'express';
import { sendOtp, verifyOtp } from '../controllers/otpControllers.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { otpSendLimiter, otpVerifyLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.post('/send-otp', otpSendLimiter, asyncHandler(sendOtp));
router.post('/verify-otp', otpVerifyLimiter, asyncHandler(verifyOtp));

export default router;
