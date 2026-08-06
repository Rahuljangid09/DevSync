import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { JWT_SECRET } from "../secrets";
import { AppError } from "../utils/AppError";

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Unauthorized: No token provided", 401);
    }

    const token = authHeader.split(" ")[1]; // "Bearer <token>" -> just <token>

    try {
        const payload = jwt.verify(token, JWT_SECRET) as { userId: number };
        req.userId = payload.userId;
        next();
    } catch (err) {
        throw new AppError("Unauthorized: Invalid or expired token", 401);
    }
};