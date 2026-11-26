import { Buffer } from "node:buffer";
import { z } from "zod";

const passwordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be no more than 72 bytes when encoded as UTF-8",
  });

const companyDetailsSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(160)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
    email: z.email().optional().nullable(),
    phone: z.string().trim().max(40).optional().nullable(),
    website: z.url().optional().nullable(),
    address: z.string().trim().max(500).optional().nullable(),
  })
  .strict();

const adminDetailsSchema = z
  .object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    email: z.email(),
    password: passwordSchema,
  })
  .strict();

// Use this as the body for POST /api/auth/register.
// Assign role="admin" on the server; never accept role or passwordHash here.
export const registerCompanySchema = z
  .object({
    company: companyDetailsSchema,
    admin: adminDetailsSchema,
  })
  .strict();

// Use this as the body for POST /api/auth/login.
export const loginSchema = z
  .object({
    email: z.email(),
    password: z.string().min(1),
  })
  .strict();

export type RegisterCompanyInput = z.infer<typeof registerCompanySchema>;
export type LoginInput = z.infer<typeof loginSchema>;
