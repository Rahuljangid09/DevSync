import { Router } from "express";
import { createProject, getProjectsByWorkspace, getProjectById, updateProject, deleteProject } from "../controllers/project"
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/authMiddleware";
import { requireWorkspaceMember } from "../middlewares/requireWorkspaceMember";
import { requireProjectMember } from "../middlewares/requireProjectMember";
import { createTask } from "../controllers/task";

const projectRoutes = Router();

projectRoutes.post("/workspace/:id/projects", [authMiddleware, requireWorkspaceMember], asyncHandler(createProject));
projectRoutes.get("/workspace/:id/projects", [authMiddleware, requireWorkspaceMember], asyncHandler(getProjectsByWorkspace));
projectRoutes.get("/:id", authMiddleware, requireProjectMember, asyncHandler(getProjectById));
projectRoutes.put("/:id", authMiddleware, requireProjectMember, asyncHandler(updateProject));
projectRoutes.delete("/:id", authMiddleware, requireProjectMember, asyncHandler(deleteProject));
projectRoutes.post("/:id/tasks", authMiddleware, asyncHandler(requireProjectMember), asyncHandler(createTask));
export default projectRoutes;
