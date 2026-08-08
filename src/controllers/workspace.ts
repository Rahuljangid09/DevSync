import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { workspaceSchema } from "../schema/workspace";

export const createWorkspace = async (req: Request, res: Response) => {
  workspaceSchema.parse(req.body);

  const { name, description } = req.body;
  const userId = req.userId;
  console.log("User ID from request:", userId);

  if (!userId) {
    throw new AppError("Unauthorized: User ID not found", 401);
  }

  const workspace = await prismaClient.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({
      data: { name, description, ownerId: userId },
    });
    await tx.workspaceMember.create({
      data: { workspaceId: workspace.id, userId, role: "OWNER" },
    });
    return workspace;
  });

  res.json(workspace);
};

export const inviteMemberToWorkspace = async (req: Request, res: Response) => {
  //check if the user is the owner of the workspace
  const workspace = await prismaClient.workspace.findUnique({
    where: { id: Number(req.params.id) },
  });

  if (!workspace) {
    throw new AppError("Workspace not found", 404);
  }
  if (workspace.ownerId !== req.userId) {
    throw new AppError("Only the owner can perform this action", 403);
  }

  //check if the user to be invited exists
  const { email } = req.body;
  const invitedUser = await prismaClient.user.findUnique({ where: { email } });
  if (!invitedUser) {
    throw new AppError("User not found", 404);
  }

  //check if the user is already a member of the workspace
  const existingMember = await prismaClient.workspaceMember.findUnique({
    where: {
      workspaceId_userId: { workspaceId: workspace.id, userId: invitedUser.id },
    },
  });
  if (existingMember) {
    throw new AppError("User is already a member of this workspace", 400);
  }

  //invite the user to the workspace
  const newMember = await prismaClient.workspaceMember.create({
    data: { workspaceId: workspace.id, userId: invitedUser.id, role: "MEMBER" },
  });
  res.json(newMember);
};

export const removeMember = async (req: Request, res: Response) => {
  const requesterId = req.userId;
  const workspaceId = Number(req.params.id);
  const targetId = Number(req.params.userId);

  if (!requesterId) {
    throw new AppError("Unauthorized", 401);
  }
  if (!workspaceId || !targetId) {
    throw new AppError("Invalid request", 400)
  }

  const workspace = await prismaClient.workspace.findUnique({
    where: {
      id: workspaceId
    }
  })

  if (!workspace) {
    throw new AppError("workspace not found", 404);
  }

  if (workspace.ownerId !== requesterId) {
    throw new AppError("Only the owner can remove the members", 403);
  }
  if (workspace.ownerId === targetId) {
    throw new AppError("You can not remove the owner of the workspace", 403);
  }

  await prismaClient.workspaceMember.delete({
    where: {
      workspaceId_userId: {
        workspaceId: workspaceId,
        userId: targetId
      }
    }
  })

  res.json({ message: "Member removed successfully" })
}

export const getWorkspaces = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    throw new AppError("Unauthorized: User ID not found", 401);
  }
  const memberships = await prismaClient.workspaceMember.findMany({
    where: { userId: userId },
    include: { workspace: true }
  });
  const workspaces = memberships.map(membership => membership.workspace);
  res.json(workspaces);
}
