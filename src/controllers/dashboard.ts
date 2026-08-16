import { prismaClient } from "..";
import { Request, Response } from "express";

export const getWorkspaceDashboard = async (req: Request, res: Response) => {
    const workspaceId = Number(req.params.id);

    // 1. Tasks by status
    const todoCount = await prismaClient.task.count({
        where: { project: { workspaceId }, status: "TODO" },
    });
    const inProgressCount = await prismaClient.task.count({
        where: { project: { workspaceId }, status: "IN_PROGRESS" },
    });
    const doneCount = await prismaClient.task.count({
        where: { project: { workspaceId }, status: "DONE" },
    });

    // 2. Overdue count — not done, deadline in the past, across the workspace
    const overdueCount = await prismaClient.task.count({
        where: {
            project: { workspaceId },
            status: { not: "DONE" },
            deadline: { lt: new Date() },
        },
    });

    // 3. Tasks per member — group assigned tasks by assigneeId
    const tasksPerMemberRaw = await prismaClient.task.groupBy({
        by: ["assigneeId"],
        where: {
            project: { workspaceId },
            assigneeId: { not: null },
        },
        _count: { id: true },
    });

    // fetch names for those assignee ids so the response is actually readable
    const memberIds = tasksPerMemberRaw.map(t => t.assigneeId!);
    const members = await prismaClient.user.findMany({
        where: { id: { in: memberIds } },
        select: { id: true, name: true },
    });

    const tasksPerMember = tasksPerMemberRaw.map(t => ({
        userId: t.assigneeId,
        name: members.find(m => m.id === t.assigneeId)?.name ?? "Unknown",
        taskCount: t._count.id,
    }));

    // 4. Most recent AI summary across the workspace's projects
    const latestSummary = await prismaClient.summary.findFirst({
        where: { project: { workspaceId } },
        orderBy: { generatedAt: "desc" },
    });

    res.json({
        tasksByStatus: {
            todo: todoCount,
            inProgress: inProgressCount,
            done: doneCount,
        },
        overdueCount,
        tasksPerMember,
        latestSummary,
    });
};