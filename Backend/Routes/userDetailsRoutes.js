import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import userDetailsController from "../controllers/userDetailsController.js";
import { requireAuth } from "../middlewares/JWT.js";

const router = express.Router();

router.post("/user-details",requireAuth,asyncHandler(userDetailsController));

export default router;