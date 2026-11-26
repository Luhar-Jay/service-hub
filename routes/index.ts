import { Router } from "express";
import apiRoutes from "./api/index.js";
import healthRoutes from "./healthRoutes.js";

const router = Router();

router.use(healthRoutes);
router.use("/api", apiRoutes);

export default router;
