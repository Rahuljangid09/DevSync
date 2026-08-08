// middlewares/requireTaskMember.ts
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { prismaClient } from "..";

export const requireTaskMember = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId;
    const taskId = Number(req.params.id);

    if (!userId) {
        throw new AppError("Unauthorized", 401);
    }

    if (isNaN(taskId)) {
        throw new AppError("Invalid task ID", 400);
    }

    const task = await prismaClient.task.findUnique({
        where: { id: taskId },
        include: { project: true },
    });

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    const member = await prismaClient.workspaceMember.findUnique({
        where: {
            workspaceId_userId: { workspaceId: task.project.workspaceId, userId },
        },
    });

    if (!member) {
        throw new AppError("Access denied: You are not a member of this workspace", 403);
    }

    next();
};