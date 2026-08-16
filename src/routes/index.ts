import { Router } from "express";
import authRoutes from "./auth";
import workspaceRoutes from "./workspace";
import projectRoutes from "./project";
import taskRoutes from "./task";
import notificationRoutes from "./notification";

const rootRouter = Router();

rootRouter.use("/auth", authRoutes);
rootRouter.use("/workspace", workspaceRoutes);
rootRouter.use("/project", projectRoutes);
rootRouter.use("/task", taskRoutes);
rootRouter.use("/notification", notificationRoutes);
export default rootRouter;