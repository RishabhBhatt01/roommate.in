import express from 'express';
import rateLimit from 'express-rate-limit';
import { publicRooms, searchRooms, getRoom } from '../controllers/roomsController.js';
import { suggestPlaces } from '../controllers/roomSuggestController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { requireAuth } from '../middlewares/JWT.js';

const router = express.Router();

// 60 suggestion requests per minute per IP.
const suggestLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many searches. Try again in a minute.' },
});

// Anyone: a few random live rooms (photo, rent, room type only).
router.get('/rooms/public', asyncHandler(publicRooms));

// Anyone: place names for the search box.
router.get('/rooms/suggest', suggestLimiter, asyncHandler(suggestPlaces));

// Login needed. Keep /rooms/search and /rooms/suggest above /rooms/:id.
router.get('/rooms/search', requireAuth, asyncHandler(searchRooms));
router.get('/rooms/:id', requireAuth, asyncHandler(getRoom));

export default router;