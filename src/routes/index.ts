import {Router} from "express";
import authRoutes from "./auth";
import workspaceRoutes from "./workspace";

const rootRouter = Router();

rootRouter.use("/auth",authRoutes);
rootRouter.use("/workspace",workspaceRoutes);

export default rootRouter;