import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import  googleAuth  from "../controllers/googleAuthController.js";
import googleAuthCallback from "../controllers/googleAuthCallBackController.js";
const router = express.Router();

router.get("/auth/google", asyncHandler(googleAuth));
router.get("/auth/google/callback", asyncHandler(googleAuthCallback));

export default router;