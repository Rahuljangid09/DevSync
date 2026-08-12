import { Request,Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";
import { decrypt, encrypt } from "../utils/encryption";
import { Octokit } from "octokit";
import { number } from "zod";

export const connectGitHub = async(req:Request,res:Response)=>{
    const projectId = Number(req.params.id);
    const project = await prismaClient.project.findUnique({
        where:{
            id:projectId
        }
    })
    if(!project){
        throw new AppError("Project Not Found",404);
    }
    const {repo,token} = req.body;
    const encryptedToken = encrypt(token);
    await prismaClient.project.update({
        where:{ id:projectId },
        data:{ githubRepo:repo, githubToken:encryptedToken}
    })
    return res.status(200).json({
        message:"Connected to GitHub successfully"
    })
}

export const syncGitHub = async (req: Request, res: Response) => {
    const projectId = Number(req.params.id);

    const project = await prismaClient.project.findUnique({
        where: { id: projectId },
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    if (!project.githubRepo || !project.githubToken) {
        throw new AppError("GitHub is not connected to this project", 400);
    }

    const token = decrypt(project.githubToken);
    const [owner, repo] = project.githubRepo.split("/");

    const octokit = new Octokit({ auth: token });

    const { data: commits } = await octokit.rest.repos.listCommits({
        owner,
        repo,
        per_page: 20,
    });

    for (const commit of commits) {
        await prismaClient.commit.upsert({
            where: { sha: commit.sha },
            update: {},
            create: {
                sha: commit.sha,
                message: commit.commit.message,
                author: commit.commit.author?.name ?? "Unknown",
                committedAt: commit.commit.author?.date
                    ? new Date(commit.commit.author.date)
                    : new Date(),
                projectId,
            },
        });
    }

    res.json({ message: `Synced ${commits.length} commits` });
};

export const getCommits = async(req:Request,res:Response)=>{
    const projectId = Number(req.params.id);
    const commits = await prismaClient.commit.findMany({
        where:{ projectId }
    })
    res.json(commits)
}

export const disconnectGithub = async(req:Request,res:Response)=>{
    const projectId = Number(req.params.id);

    await prismaClient.$transaction(async (tx)=>{
        await tx.project.update({
            where:{id:projectId},
            data:{githubRepo:null,githubToken:null}
        })
        await tx.commit.deleteMany({
            where:{projectId}
        })
    })
    res.json({message:"Disconnected from GitHub successfully"})
}