import { asyncHandler } from "../middlewares/errorHandler.js";
import express from "express"
import { requireAuth } from "../middlewares/JWT.js";
import userAddressController from "../controllers/userAddressController.js";

const router = express.Router();

router.post('/user-address',requireAuth,asyncHandler(userAddressController));
export default router;