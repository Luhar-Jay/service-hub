import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  CompanySlugConflictError,
  InvalidCredentialsError,
  registerCompany,
  UserEmailConflictError,
  loginUser,
} from "../../services/auth/authService.js";

import {
  loginSchema,
  registerCompanySchema,
} from "../../validator/auth/authSchemas.js";

const sendAuthError = (res: Response, error: unknown): void => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      details: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof CompanySlugConflictError) {
    res.status(409).json({ error: "COMPANY_SLUG_CONFLICT" });
    return;
  }

  if (error instanceof UserEmailConflictError) {
    res.status(409).json({ error: "EMAIL_ALREADY_REGISTERED" });
    return;
  }

  if (error instanceof InvalidCredentialsError) {
    res.status(401).json({ error: "INVALID_CREDENTIALS" });
    return;
  }

  // Do not send internal error details to the client.
  console.error("Authentication request failed");
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
};

export const registerCompanyHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const input = registerCompanySchema.parse(req.body);
    const result = await registerCompany(input);

    res.status(201).json({ data: result });
  } catch (error) {
    sendAuthError(res, error);
  }
};

export const loginHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await loginUser(input);

    res.status(200).json({ data: result });
  } catch (error) {
    sendAuthError(res, error);
  }
};