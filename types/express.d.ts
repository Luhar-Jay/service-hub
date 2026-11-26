import type { UserRole } from "../models/index.js";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        companyId: string;
        role: UserRole;
      };
    }
  }
}

export {};
