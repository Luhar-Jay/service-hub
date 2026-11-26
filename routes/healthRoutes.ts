import { Router } from "express";
import { z } from "zod";
import { registerRoute } from "../docs/openApiRegistry.js";

const healthRouter = Router();

healthRouter.get(
  "/health",
  registerRoute({
    method: "get",
    path: "/health",
    tags: ["Health"],
    summary: "Check that the API is running",
    responses: {
      200: {
        description: "API is available",
        schema: z.object({
          status: z.literal("ok"),
          message: z.string(),
        }),
      },
    },
  }),
  (_req, res) => {
    res.status(200).json({
      status: "ok",
      message: "ServiceHub API is running",
    });
  },
);

export default healthRouter;
