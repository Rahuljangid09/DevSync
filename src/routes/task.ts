import { Router } from "express";
import { getTaskById, updateTask, deleteTask } from "../controllers/task";
import { authMiddleware } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { requireTaskMember } from "../middlewares/requireTaskMember";

const taskRoutes = Router();

taskRoutes.get("/:id", authMiddleware, asyncHandler(requireTaskMember),asyncHandler(getTaskById));
taskRoutes.put("/:id", authMiddleware, asyncHandler(requireTaskMember), asyncHandler(updateTask));
taskRoutes.delete("/:id", authMiddleware, asyncHandler(requireTaskMember), asyncHandler(deleteTask));

export default taskRoutes;