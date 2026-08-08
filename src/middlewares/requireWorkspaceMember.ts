import { NextFunction, Request, Response } from "express";
import { prismaClient } from "../index";
import { AppError } from "../utils/AppError";

export const requireWorkspaceMember = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId;
    const workspaceId = Number(req.params.id);

    if (!userId) {
        throw new AppError("Unauthorized: User ID not found", 401);
    }

    const workspaceMember = await prismaClient.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!workspaceMember) {
        throw new AppError("Unauthorized: User is not a member of this workspace", 403);
    }

    next();
}

