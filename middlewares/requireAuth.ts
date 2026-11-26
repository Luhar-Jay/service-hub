import type { RequestHandler } from "express";
import { USER_ROLES } from "../models/index.js";
import type { UserRole } from "../models/index.js";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const isUserRole = (value: unknown): value is UserRole =>
  typeof value === "string" &&
  (USER_ROLES as readonly string[]).includes(value);

export const requireAuth: RequestHandler = (req, res, next): void => {
  const authorization = req.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : undefined;

  if (!token) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: "servicehub",
    });

    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof payload.sub !== "string" ||
      typeof payload.companyId !== "string" ||
      !isUserRole(payload.role)
    ) {
      res.status(401).json({ error: "INVALID_TOKEN" });
      return;
    }

    req.auth = {
      userId: payload.sub,
      companyId: payload.companyId,
      role: payload.role,
    };
    next();
  } catch {
    res.status(401).json({ error: "INVALID_OR_EXPIRED_TOKEN" });
  }
};
