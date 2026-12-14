import express from 'express';
import { sendEmailCode, verifyEmailCode } from '../controllers/emailAuthController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { otpSendLimiter, otpVerifyLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.post('/auth/email/send', otpSendLimiter, asyncHandler(sendEmailCode));
router.post('/auth/email/verify', otpVerifyLimiter, asyncHandler(verifyEmailCode));

export default router;
