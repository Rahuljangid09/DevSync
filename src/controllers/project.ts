import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { createProjectSchema, updateProjectSchema } from "../schema/project";


export const createProject = async (req: Request, res: Response) => {
  const { name, description } = createProjectSchema.parse(req.body);
  const workspaceId = Number(req.params.id);
  const project = await prismaClient.project.create({
    data:{name,description,workspaceId:workspaceId}
  })
  res.json(project);
};

export const getProjectsByWorkspace = async (req: Request, res: Response) => {
  const projects = await prismaClient.project.findMany({
    where:{workspaceId:Number(req.params.id)}
  })
  res.json(projects);
};

export const getProjectById = async (req: Request, res: Response) => {
  const projectId = req.params.id;
  const project = await prismaClient.project.findUnique({
    where: { id: Number(projectId) }
  });
  if(!project){
    throw new AppError("Project not found",404);
  }
  res.json(project);
};

export const updateProject = async (req: Request, res: Response) => {
  const { name, description, status, startDate, endDate } = updateProjectSchema.parse(req.body);
  const projectId = Number(req.params.id);
  const updatedProject = await prismaClient.project.update({
    where: { id: projectId },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(startDate !== undefined && { startDate }),
      ...(endDate !== undefined && { endDate }),
    },
  });

  res.json(updatedProject);
};

export const deleteProject = async (req: Request, res: Response) => {
  const deletedProject = await prismaClient.project.delete({
    where: { id: Number(req.params.id) }
  })
  
  res.json(deletedProject);
};
