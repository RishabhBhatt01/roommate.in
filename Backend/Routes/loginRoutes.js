import express from 'express';
import loginController, { logout } from '../controllers/loginController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { loginLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.post('/login', loginLimiter, asyncHandler(loginController));
router.post('/logout', logout);

export default router;
