import type { RequestHandler } from "express";
import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

/**
 * Route files register their OpenAPI definitions when they are imported.
 * The same Zod request schemas used by controllers are supplied here, so the
 * Swagger request documentation stays aligned with API validation.
 */
export const registry = new OpenAPIRegistry();

type HttpMethod = "get" | "post" | "patch" | "delete";

type DocumentedRoute = {
  method: HttpMethod;
  /** Full OpenAPI path, including prefixes such as /api/auth. */
  path: string;
  tags: string[];
  summary: string;
  description?: string;
  request?: {
    body?: z.ZodType;
    params?: z.ZodType;
    query?: z.ZodType;
  };
  responses: Record<string, { description: string; schema?: z.ZodType }>;
};

const passThrough: RequestHandler = (_req, _res, next) => next();

/** Register a route in OpenAPI and return a no-op Express middleware. */
export const registerRoute = (definition: DocumentedRoute): RequestHandler => {
  const responseDefinitions = Object.fromEntries(
    Object.entries(definition.responses).map(([status, response]) => [
      status,
      response.schema
        ? {
            description: response.description,
            content: {
              "application/json": { schema: response.schema },
            },
          }
        : { description: response.description },
    ]),
  );

  registry.registerPath({
    method: definition.method,
    path: definition.path,
    tags: definition.tags,
    summary: definition.summary,
    description: definition.description,
    request: {
      body: definition.request?.body
        ? {
            content: {
              "application/json": { schema: definition.request.body },
            },
          }
        : undefined,
      params: definition.request?.params as never,
      query: definition.request?.query as never,
    },
    responses: responseDefinitions as never,
  });

  return passThrough;
};

export const generateOpenApiDocument = () =>
  new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: "3.0.3",
    info: {
      title: "ServiceHub API",
      version: "1.0.0",
      description: "API documentation for the ServiceHub backend.",
    },
    servers: [{ url: "/", description: "Current server" }],
    tags: [
      { name: "Health", description: "Service status" },
      { name: "Authentication", description: "Company registration and login" },
      { name: "Companies", description: "Company management" },
    ],
  });
