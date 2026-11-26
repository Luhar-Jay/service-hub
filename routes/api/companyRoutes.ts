import { Router } from "express";
import { z } from "zod";

import {
  createCompanyHandler,
  deactivateCompanyHandler,
  getCompanyHandler,
  listCompaniesHandler,
  updateCompanyHandler,
} from "../../controller/company/companyController.js";
import {
  createCompanySchema,
  listCompaniesQuerySchema,
  updateCompanySchema,
} from "../../validator/company/companySchemas.js";
import { registerRoute } from "../../docs/openApiRegistry.js";

const companyRouter = Router();

const companySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  address: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const companyResponseSchema = z.object({ data: companySchema });
const validationErrorSchema = z.object({
  error: z.string(),
  details: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
});

companyRouter.post(
  "/",
  registerRoute({
    method: "post",
    path: "/api/companies",
    tags: ["Companies"],
    summary: "Create a company",
    request: { body: createCompanySchema },
    responses: {
      201: { description: "Company created", schema: companyResponseSchema },
      400: { description: "Invalid request data", schema: validationErrorSchema },
      409: { description: "Company slug already exists" },
    },
  }),
  createCompanyHandler,
);

companyRouter.get(
  "/",
  registerRoute({
    method: "get",
    path: "/api/companies",
    tags: ["Companies"],
    summary: "List companies",
    request: { query: listCompaniesQuerySchema },
    responses: {
      200: {
        description: "Paginated company list",
        schema: z.object({
          data: z.object({
            items: z.array(companySchema),
            page: z.number(),
            limit: z.number(),
            total: z.number(),
            pages: z.number(),
          }),
        }),
      },
      400: { description: "Invalid pagination parameters", schema: validationErrorSchema },
    },
  }),
  listCompaniesHandler,
);

companyRouter.get(
  "/:id",
  registerRoute({
    method: "get",
    path: "/api/companies/{id}",
    tags: ["Companies"],
    summary: "Get a company by ID",
    request: { params: z.object({ id: z.string().uuid() }) },
    responses: {
      200: { description: "Company found", schema: companyResponseSchema },
      404: { description: "Company not found" },
    },
  }),
  getCompanyHandler,
);

companyRouter.patch(
  "/:id",
  registerRoute({
    method: "patch",
    path: "/api/companies/{id}",
    tags: ["Companies"],
    summary: "Update a company",
    request: {
      params: z.object({ id: z.string().uuid() }),
      body: updateCompanySchema,
    },
    responses: {
      200: { description: "Company updated", schema: companyResponseSchema },
      400: { description: "Invalid request data", schema: validationErrorSchema },
      404: { description: "Company not found" },
      409: { description: "Company slug already exists" },
    },
  }),
  updateCompanyHandler,
);

companyRouter.delete(
  "/:id",
  registerRoute({
    method: "delete",
    path: "/api/companies/{id}",
    tags: ["Companies"],
    summary: "Deactivate a company",
    request: { params: z.object({ id: z.string().uuid() }) },
    responses: { 204: { description: "Company deactivated" }, 404: { description: "Company not found" } },
  }),
  deactivateCompanyHandler,
);

export default companyRouter;
  
