import { Router } from "express";
import { z } from "zod";
import {
  loginHandler,
  registerCompanyHandler,
} from "../../controller/auth/authController.js";
import { USER_ROLES } from "../../models/users/userModel.js";
import {
  loginSchema,
  registerCompanySchema,
} from "../../validator/auth/authSchemas.js";
import { registerRoute } from "../../docs/openApiRegistry.js";

const authRouter = Router();

const userResponseSchema = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: z.enum(USER_ROLES),
  isActive: z.boolean(),
});

const authErrorSchema = z.object({
  error: z.string(),
  details: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
});

authRouter.post(
  "/register",
  registerRoute({
    method: "post",
    path: "/api/auth/register",
    tags: ["Authentication"],
    summary: "Register a company and its first administrator",
    request: { body: registerCompanySchema },
    responses: {
      201: {
        description: "Company and administrator registered",
        schema: z.object({
          data: z.object({
            company: z.object({
              id: z.string().uuid(),
              name: z.string(),
              slug: z.string(),
            }),
            user: userResponseSchema,
            accessToken: z.string(),
          }),
        }),
      },
      400: { description: "Invalid registration data", schema: authErrorSchema },
      409: { description: "Company slug or email is already registered", schema: authErrorSchema },
    },
  }),
  registerCompanyHandler,
);

authRouter.post(
  "/login",
  registerRoute({
    method: "post",
    path: "/api/auth/login",
    tags: ["Authentication"],
    summary: "Sign in to ServiceHub",
    request: { body: loginSchema },
    responses: {
      200: {
        description: "Login successful",
        schema: z.object({
          data: z.object({ user: userResponseSchema, accessToken: z.string() }),
        }),
      },
      400: { description: "Invalid login request", schema: authErrorSchema },
      401: { description: "Email or password is incorrect", schema: authErrorSchema },
    },
  }),
  loginHandler,
);

export default authRouter;
