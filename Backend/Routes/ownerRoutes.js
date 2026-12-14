import { asyncHandler } from "../middlewares/errorHandler.js";
import ownerController from "../controllers/ownerController.js";
import { requireAuth } from "../middlewares/JWT.js";
import requireOwner from "../middlewares/requireOwner.js";
import express from "express"

const router = express.Router();

router.post("/owner-info",requireAuth,requireOwner,asyncHandler(ownerController));
export default router;