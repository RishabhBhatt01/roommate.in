import express from 'express';
import { imageResponse } from '../controllers/imageController.js';
import upload from '../middlewares/cloudinaryMulter.js';
import { requireAuth } from '../middlewares/JWT.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

const router = express.Router();

// Upload errors (too big, wrong type) are handled by the central error handler.
router.post('/upload', requireAuth, upload.single('file'), asyncHandler(imageResponse));

export default router;
