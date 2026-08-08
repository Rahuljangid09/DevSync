import {Router} from "express";
import { createWorkspace, getWorkspaces, inviteMemberToWorkspace, removeMember } from "../controllers/workspace";
import { asyncHandler } from "../utils/asyncHandler";
import { authMiddleware } from "../middlewares/authMiddleware";

const workspaceRoutes = Router();

workspaceRoutes.post("/",[authMiddleware],asyncHandler(createWorkspace));
workspaceRoutes.post("/:id/invite",[authMiddleware],asyncHandler(inviteMemberToWorkspace));
workspaceRoutes.get("/workspaces",[authMiddleware],asyncHandler(getWorkspaces));
workspaceRoutes.delete("/:id/members/:userId",[authMiddleware],asyncHandler(removeMember));

export default workspaceRoutes;