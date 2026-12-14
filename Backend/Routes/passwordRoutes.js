import { asyncHandler } from "../middlewares/errorHandler.js";
import express from 'express'
import PasswordInput from '../controllers/passwordController.js'
import { requireAuth } from '../middlewares/JWT.js';

const router = express.Router();

router.post('/password', requireAuth,asyncHandler(PasswordInput));

export default router;