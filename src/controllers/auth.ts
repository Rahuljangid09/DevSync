import { Request, Response } from "express";
import { loginUserSchema, registerUserSchema } from "../schema/user";
import { prismaClient } from "..";
import { compareSync, hashSync } from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { JWT_SECRET } from "../secrets";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
    registerUserSchema.parse(req.body);
    const { name, email, password } = req.body;

    const existingUser = await prismaClient.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new AppError("User already exists", 400);
    }

    const user = await prismaClient.user.create({
        data: { name, email, password: hashSync(password, 10) }
    });
    res.json(user);
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    loginUserSchema.parse(req.body);
    const { email, password } = req.body;

    const user = await prismaClient.user.findUnique({ where: { email } });
    if (!user) {
        throw new AppError("User not found", 404);
    }
    if (!compareSync(password, user.password)) {
        throw new AppError("Invalid credentials", 401);
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({ user, token });
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await prismaClient.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, createdAt: true },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    res.json(user);
});