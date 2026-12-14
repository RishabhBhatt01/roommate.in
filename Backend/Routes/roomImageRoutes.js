import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import { roomImageResponse } from "../controllers/roomImageController.js"
import roomUpload from "../middlewares/roomUpload.js"
import { requireAuth } from "../middlewares/JWT.js"
import requireOwner from "../middlewares/requireOwner.js"

const router = express.Router();

router.post(
  "/upload/room",
  requireAuth,
  requireOwner,
  roomUpload.single("file"),
  asyncHandler(roomImageResponse)
);

export default router;