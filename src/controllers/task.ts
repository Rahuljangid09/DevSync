import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { createTaskSchema, updateTaskSchema } from "../schema/task";
import { TaskStatus } from "../generated/prisma/enums";
import { notifyTaskAssignment } from "../utils/notifyTaskAssignment";

export const createTask = async (req: Request, res: Response) => {
    createTaskSchema.parse(req.body);
    const { title, description, assigneeId } = req.body;
    const projectId = Number(req.params.id);
    const project = await prismaClient.project.findUnique({
        where: {
            id: projectId
        }
    })
    if (!project) {
        throw new AppError("Project not found", 404);
    }
    if (assigneeId) {
        const isMember = await prismaClient.workspaceMember.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId: project.workspaceId,
                    userId: assigneeId,
                },
            },
        });

        if (!isMember) {
            throw new AppError("Assignee must be a member of this workspace", 400);
        }
    }
    const task = await prismaClient.task.create({
        data: {
            title,
            description,
            assigneeId,
            projectId
        }
    })
    if (assigneeId) {
        await notifyTaskAssignment(assigneeId, task.title);
    }
    res.json(task);
}

export const getTasksByProject = async (req: Request, res: Response) => {
    const projectId = Number(req.params.id);
    const { status, assignee, sort } = req.query;

    const tasks = await prismaClient.task.findMany({
        where: {
            projectId,
            ...(status && { status: status as TaskStatus }),
            ...(assignee && { assigneeId: Number(assignee) }),
        },
        orderBy: sort ? { [sort as string]: "asc" } : undefined,
    });

    res.json(tasks);
};

export const getTaskById = async (req: Request, res: Response) => {
    const taskId = Number(req.params.id);
    const task = await prismaClient.task.findUnique({
        where: {
            id: taskId
        }
    })
    if (!task) {
        throw new AppError("Task not found", 404);
    }
    res.json(task);
}

export const updateTask = async (req: Request, res: Response) => {
    updateTaskSchema.parse(req.body);
    const { title, description, assigneeId, status, deadline } = req.body;
    const taskId = Number(req.params.id);
    const updatedTask = await prismaClient.task.update({
        where: {
            id: taskId
        },
        data: {
            title,
            description,
            assigneeId,
            status,
            deadline
        }
    })
    if (req.body.assigneeId !== undefined) {
        await notifyTaskAssignment(Number(updatedTask.assigneeId), updatedTask.title);
    }
    res.json(updatedTask);
}

export const deleteTask = async (req: Request, res: Response) => {
    const taskId = Number(req.params.id);
    await prismaClient.task.delete({
        where: {
            id: taskId
        }
    })
    res.json({
        success: true,
        message: "Task deleted successfully"
    });
}