import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import roomController from "../controllers/roomController.js"
import { requireAuth } from "../middlewares/JWT.js";
import requireOwner from "../middlewares/requireOwner.js";

const router = express.Router();

router.post("/room-info",requireAuth, requireOwner,asyncHandler(roomController));
export default router;