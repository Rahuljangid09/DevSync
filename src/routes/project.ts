import { Router } from "express";
import { createProject, getProjectsByWorkspace, getProjectById, updateProject, deleteProject } from "../controllers/project"
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/authMiddleware";
import { requireWorkspaceMember } from "../middlewares/requireWorkspaceMember";
import { requireProjectMember } from "../middlewares/requireProjectMember";
import { createTask, getTasksByProject } from "../controllers/task";
import { connectGitHub, disconnectGithub, getCommits, syncGitHub } from "../controllers/github";
import { generateSummary, getSummary } from "../controllers/summary";
import { generateDocs, getDocs } from "../controllers/documentation";

const projectRoutes = Router();

projectRoutes.post("/workspace/:id/projects", [authMiddleware, requireWorkspaceMember], asyncHandler(createProject));
projectRoutes.get("/workspace/:id/projects", [authMiddleware, requireWorkspaceMember], asyncHandler(getProjectsByWorkspace));
projectRoutes.get("/:id", authMiddleware, requireProjectMember, asyncHandler(getProjectById));
projectRoutes.put("/:id", authMiddleware, requireProjectMember, asyncHandler(updateProject));
projectRoutes.delete("/:id", authMiddleware, requireProjectMember, asyncHandler(deleteProject));

//task routes
projectRoutes.post("/:id/tasks", authMiddleware, asyncHandler(requireProjectMember), asyncHandler(createTask));
projectRoutes.get("/:id/tasks", authMiddleware, asyncHandler(requireProjectMember), asyncHandler(getTasksByProject));

//github routes
projectRoutes.post("/:id/github/connect", [authMiddleware, requireProjectMember], asyncHandler(connectGitHub));
projectRoutes.post("/:id/github/syncCommits", [authMiddleware, requireProjectMember], asyncHandler(syncGitHub));
projectRoutes.get("/:id/commits",[authMiddleware,requireProjectMember],asyncHandler(getCommits));
projectRoutes.delete("/:id/github/disconnect",[authMiddleware,requireProjectMember],asyncHandler(disconnectGithub));


// AI-Summary routes
projectRoutes.post("/:id/summary", [authMiddleware, requireProjectMember], asyncHandler(generateSummary));
projectRoutes.get("/:id/summary", [authMiddleware, requireProjectMember], asyncHandler(getSummary));

// AI-Documentation routes
projectRoutes.post("/:id/docs", [authMiddleware,requireProjectMember],asyncHandler(generateDocs));
projectRoutes.get("/:id/docs", [authMiddleware,requireProjectMember],asyncHandler(getDocs));
export default projectRoutes;
