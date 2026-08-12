import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { callGemini } from "../utils/geminiApi";

export const gatherProjectData = async (projectId: number) => {
    const project = await prismaClient.project.findUnique({
        where: { id: projectId },
    });

    const totalTasks = await prismaClient.task.count({ where: { projectId } });
    const doneTasks = await prismaClient.task.count({ where: { projectId, status: "DONE" } });

    // tasks completed in the last 7 days — needed for velocity/pace reasoning
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentlyCompletedTasks = await prismaClient.task.count({
        where: {
            projectId,
            status: "DONE",
            updatedAt: { gte: sevenDaysAgo },
        },
    });

    const overdueTasks = await prismaClient.task.findMany({
        where: {
            projectId,
            status: { not: "DONE" },
            deadline: { lt: new Date() },
        },
        select: { title: true, deadline: true },
    });

    const recentCommits = await prismaClient.commit.findMany({
        where: { projectId },
        orderBy: { committedAt: "desc" },
        take: 10,
        select: { message: true },
    });

    const daysUntilTarget = project?.endDate
        ? Math.ceil((project.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null;

    return {
        projectName: project?.name,
        totalTasks,
        doneTasks,
        remainingTasks: totalTasks - doneTasks,
        recentlyCompletedTasks,
        overdueTasks,
        recentCommits: recentCommits.map(c => c.message),
        daysUntilTarget,
    };
};

export const buildSummaryPrompt = (data: Awaited<ReturnType<typeof gatherProjectData>>) => {
    const overdueList = data.overdueTasks.length
        ? data.overdueTasks.map(t => `- ${t.title} (was due ${t.deadline?.toDateString()})`).join("\n")
        : "None";

    const commitList = data.recentCommits.length
        ? data.recentCommits.slice(0, 5).map(m => `- ${m}`).join("\n")
        : "No recent commits";

    return `You are summarizing the status of a software project called "${data.projectName}".

Data:
- Total tasks: ${data.totalTasks}
- Completed: ${data.doneTasks}
- Remaining: ${data.remainingTasks}
- Tasks completed in the last 7 days: ${data.recentlyCompletedTasks}
- Days until target date: ${data.daysUntilTarget ?? "no target date set"}

Overdue tasks:
${overdueList}

Recent commits:
${commitList}

Instructions:
1. Calculate the team's recent pace (tasks/week) from the completed-in-7-days number.
2. Using that pace and the remaining task count, estimate whether the project will hit its target date, and by roughly how much time it's ahead or behind.
3. Mention overdue tasks by name if any exist.
4. Write a 2-4 sentence natural-language summary. Be direct about whether the project is on track, at risk, or behind. Do not just restate the numbers — give a real assessment.
5. No preamble, no headers, just the summary text.`;
};

export const generateSummary = async (req: Request, res: Response) => {
    const projectId = Number(req.params.id);

    const data = await gatherProjectData(projectId);

    if (!data.projectName) {
        throw new AppError("Project not found", 404);
    }

    const prompt = buildSummaryPrompt(data);

    let summaryText: string;
    try {
        summaryText = await callGemini(prompt);
    } catch (err) {
        console.error("Gemini API error:", err);
        throw new AppError("Failed to generate summary. Please try again.", 502);
    }

    const summary = await prismaClient.summary.create({
        data: {
            projectId,
            content: summaryText,
        },
    });

    res.json(summary);
};

export const getSummary = async(req:Request,res:Response)=>{
    const projectId = Number(req.params.id)
    const summary = await prismaClient.summary.findMany({
        where:{projectId}
    })
    res.json(summary)
}