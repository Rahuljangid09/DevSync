import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { callGemini } from "../utils/geminiApi";

export const gatherDocData = async (projectId: number) => {
    const project = await prismaClient.project.findUnique({
        where: { id: projectId },
        include: { tasks: true, commits: true },
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    const doneTasks = project.tasks.filter(t => t.status === "DONE");
    const inProgressTasks = project.tasks.filter(t => t.status === "IN_PROGRESS");
    const todoTasks = project.tasks.filter(t => t.status === "TODO");

    const commitMessages = project.commits
        .sort((a, b) => b.committedAt.getTime() - a.committedAt.getTime())
        .slice(0, 10)
        .map(c => c.message);

    return {
        projectName: project.name,
        description: project.description,
        doneTasks: doneTasks.map(t => ({ title: t.title, description: t.description })),
        inProgressTasks: inProgressTasks.map(t => ({ title: t.title, description: t.description })),
        todoTasks: todoTasks.map(t => ({ title: t.title, description: t.description })),
        commitMessages,
    };
};

// utils/buildDocPrompt.ts
export const buildDocPrompt = (data: Awaited<ReturnType<typeof gatherDocData>>) => {
    const formatTasks = (tasks: { title: string; description: string | null }[]) =>
        tasks.length ? tasks.map(t => `- ${t.title}${t.description ? `: ${t.description}` : ""}`).join("\n") : "None";

    return `Generate a project documentation draft in Markdown for "${data.projectName}".

Project description: ${data.description ?? "No description provided"}

Completed features:
${formatTasks(data.doneTasks)}

In progress:
${formatTasks(data.inProgressTasks)}

Planned / not started:
${formatTasks(data.todoTasks)}

Recent commits:
${data.commitMessages.map(m => `- ${m}`).join("\n") || "None"}

Output format — use exactly these Markdown section headers:
## Overview
## Features Completed
## In Progress
## Commit Highlights

Keep it concise and professional, like a real README section. No preamble before the first header.`;
};

export const generateDocs = async (req: Request, res: Response) => {
    const projectId = Number(req.params.id);
    const data = await gatherDocData(projectId);
    const prompt = buildDocPrompt(data);

    let content: string;
    try {
        content = await callGemini(prompt);
    } catch (err) {
        console.error("Gemini API error:", err);
        throw new AppError("Failed to generate documentation. Please try again.", 502);
    }

    const doc = await prismaClient.documentation.create({
        data: { projectId, content },
    });

    res.json(doc);
};

export const getDocs = async (req: Request, res: Response) => {
    const projectId = Number(req.params.id);
    const docs = await prismaClient.documentation.findMany({
        where: { projectId },
        orderBy: { generatedAt: "desc" },
    });
    res.json(docs);
};