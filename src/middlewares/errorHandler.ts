import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client";
import { AppError } from "../utils/AppError";

export const errorHandler = (
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Your own thrown errors (AppError("User already exists", 400))
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ error: err.message });
    }

    // Zod validation failures — e.g. registerUserSchema.parse(req.body)
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: "Validation failed",
            details: err.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
    }

    // Prisma known errors — e.g. unique constraint violation (P2002)
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            return res.status(409).json({
                error: `A record with this ${err.meta?.target} already exists`,
            });
        }
        if (err.code === "P2025") {
            return res.status(404).json({ error: "Record not found" });
        }
        return res.status(400).json({ error: "Database request error" });
    }

    // Anything unexpected — log it, never leak internals to the client
    console.error(err);
    return res.status(500).json({ error: "Something went wrong" });
};