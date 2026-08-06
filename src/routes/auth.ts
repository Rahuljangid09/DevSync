import {Router} from "express";
import { getCurrentUser, loginUser, registerUser } from "../controllers/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/authMiddleware";

const authRoutes = Router();

authRoutes.post("/register",asyncHandler(registerUser));
authRoutes.post("/login",asyncHandler(loginUser));
authRoutes.get("/me", [authMiddleware], asyncHandler(getCurrentUser));

export default authRoutes;