import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
});

export const updateProjectSchema = z.object({
    name: z.string().min(1, "Project name cannot be empty").optional(),
    description: z.string().optional(),
    status: z.enum(["ACTIVE", "ARCHIVED", "ON_HOLD"]).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
});
