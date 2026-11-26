import { Router } from "express";
import authRoutes from "./authRoutes.js";
import companyRoutes from "./companyRoutes.js";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/companies", companyRoutes);

export default apiRouter;
