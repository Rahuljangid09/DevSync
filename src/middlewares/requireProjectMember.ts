import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { prismaClient } from "..";

export const requireProjectMember = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId;
    const projectId = Number(req.params.id);
    if (!userId) {
        throw new AppError("Unauthorized: UserId not found", 401);
    }
    if (isNaN(projectId)) {
        throw new AppError("Invalid project ID", 400);
    }

    const project = await prismaClient.project.findUnique({
        where: { id: projectId },
    });
    if (!project) {
        throw new AppError("Project not found", 404);
    }

    const member = await prismaClient.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId: project.workspaceId, userId: userId } }
    })
    if (!member) {
        throw new AppError("You are not a member of this workspace", 403);
    }
    next();

}