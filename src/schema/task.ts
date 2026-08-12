import { z } from "zod"

export const createTaskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    assigneeId: z.number().optional()
})

export const updateTaskSchema = z.object({
    title: z.string().min(1, "Title is required").optional(),
    description: z.string().optional(),
    assigneeId: z.number().optional(),
    status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
    deadline: z.string().transform(val => new Date(val)).optional()
})
