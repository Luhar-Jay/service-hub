import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  CompanyNotFoundError,
  CompanySlugConflictError,
  createCompany,
} from "../../services/company/companyService.js";
import { deactivateCompany } from "../../services/company/companyService.js";
import { getCompanyById } from "../../services/company/companyService.js";
import { listCompanies } from "../../services/company/companyService.js";
import { updateCompany } from "../../services/company/companyService.js";
import {
  createCompanySchema,
  listCompaniesQuerySchema,
  updateCompanySchema,
} from "../../validator/company/companySchemas.js";

const sendError = (res: Response, error: unknown): void => {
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

  if (error instanceof CompanyNotFoundError) {
    res
      .status(404)
      .json({ error: "COMPANY_NOT_FOUND", message: error.message });
    return;
  }

  if (error instanceof CompanySlugConflictError) {
    res
      .status(409)
      .json({ error: "COMPANY_SLUG_CONFLICT", message: error.message });
    return;
  }

  console.error("Company request failed:", error);
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
};

export const createCompanyHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const input = createCompanySchema.parse(req.body);
    const company = await createCompany(input);
    res.status(201).json({ data: company });
  } catch (error) {
    sendError(res, error);
  }
};

export const listCompaniesHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { page, limit } = listCompaniesQuerySchema.parse(req.query);
    const result = await listCompanies(page, limit);
    res.status(200).json({ data: result });
  } catch (error) {
    sendError(res, error);
  }
};

export const getCompanyHandler = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    const company = await getCompanyById(req.params.id);
    res.status(200).json({ data: company });
  } catch (error) {
    sendError(res, error);
  }
};

export const updateCompanyHandler = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    const input = updateCompanySchema.parse(req.body);
    const company = await updateCompany(req.params.id, input);
    res.status(200).json({ data: company });
  } catch (error) {
    sendError(res, error);
  }
};

export const deactivateCompanyHandler = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    await deactivateCompany(req.params.id);
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
};
