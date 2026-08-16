// routes/notification.ts
import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { getNotifications, markAsRead } from "../controllers/notification";

const notificationRoutes = Router();

notificationRoutes.get("/", authMiddleware, asyncHandler(getNotifications));
notificationRoutes.patch("/:id/read", authMiddleware, asyncHandler(markAsRead));

export default notificationRoutes;