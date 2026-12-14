import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import nearbyRoom from "../controllers/nearbyRoom.js";
import { requireAuth } from "../middlewares/JWT.js";


const router = express.Router();

router.get('/nearby-rooms',requireAuth,asyncHandler(nearbyRoom))
export default router;
