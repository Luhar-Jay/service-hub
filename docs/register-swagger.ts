import type { Express } from "express";
import swaggerUi from "swagger-ui-express";

import { generateOpenApiDocument } from "./openApiRegistry.js";

export const registerSwagger = (app: Express): void => {
  const swaggerDocument = generateOpenApiDocument();

  app.get("/api-docs.json", (_req, res) => {
    res.json(swaggerDocument);
  });

  // Swagger UI includes a small inline initializer, so allow inline scripts only
  // on the documentation route while retaining Helmet's other security headers.
  app.use("/api-docs", (_req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self';",
    );
    next();
  });

  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, {
      customSiteTitle: "ServiceHub API Docs",
      swaggerOptions: { persistAuthorization: false },
    }),
  );
};
