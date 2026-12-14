import express from "express";
import { requireAuth } from "../middlewares/JWT.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import me from "../controllers/meController.js";

const router = express.Router();

router.get("/me", requireAuth, asyncHandler(me));
export default router;
