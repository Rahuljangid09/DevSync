import { Router } from "express";
import authRoutes from "./auth";
import workspaceRoutes from "./workspace";
import projectRoutes from "./project";
import taskRoutes from "./task";

const rootRouter = Router();

rootRouter.use("/auth", authRoutes);
rootRouter.use("/workspace", workspaceRoutes);
rootRouter.use("/project", projectRoutes);
rootRouter.use("/task", taskRoutes);

export default rootRouter;