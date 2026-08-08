import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { createTaskSchema, updateTaskSchema } from "../schema/task";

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
    res.json(task);
}

export const getTaskById = async(req:Request,res:Response)=>{
    const taskId = Number(req.params.id);
    const task = await prismaClient.task.findUnique({
        where:{
            id:taskId
        }
    })
    if(!task){
        throw new AppError("Task not found",404);
    }
    res.json(task);
}

export const updateTask = async(req:Request,res:Response)=>{
    updateTaskSchema.parse(req.body);
    const {title,description,assigneeId,status} = req.body;
    const taskId = Number(req.params.id);
    const updatedTask = await prismaClient.task.update({
        where:{
            id:taskId
        },
        data:{
            title,
            description,
            assigneeId,
            status
        }
    })
    res.json(updatedTask);
}

export const deleteTask = async(req:Request,res:Response)=>{
    const taskId = Number(req.params.id);
    await prismaClient.task.delete({
        where:{
            id:taskId
        }
    })
    res.json({
        success:true,
        message:"Task deleted successfully"
    });
}