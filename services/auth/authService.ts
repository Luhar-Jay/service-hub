import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UniqueConstraintError } from "sequelize";

import { env } from "../../config/env.js";
import sequelize from "../../db/dbInstance.js";
import { Company } from "../../models/companies/companyModel.js";
import User, {
  type UserAttributes,
  type UserInstance,
} from "../../models/users/userModel.js";
import type { LoginInput, RegisterCompanyInput } from "../../validator/auth/authSchemas.js";

export class CompanySlugConflictError extends Error {
  constructor() {
    super("That company slug is already in use");
    this.name = "CompanySlugConflictError";
  }
}

export class UserEmailConflictError extends Error {
  constructor() {
    super("That email is already registered");
    this.name = "UserEmailConflictError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Email or password is incorrect");
    this.name = "InvalidCredentialsError";
  }
}

type PublicUser = Pick<
  UserAttributes,
  "id" | "companyId" | "firstName" | "lastName" | "email" | "role" | "isActive"
>;

type CompanyRegistrationResult = {
  company: { id: string; name: string; slug: string };
  user: PublicUser;
  accessToken: string;
};

type LoginResult = {
  user: PublicUser;
  accessToken: string;
};

const slugify = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createAccessToken = (user: UserInstance): string => {
  const userId = user.getDataValue("id");

  return jwt.sign(
    {
      companyId: user.getDataValue("companyId"),
      role: user.getDataValue("role"),
    },
    env.JWT_ACCESS_SECRET,
    {
      subject: userId,
      expiresIn: "15m",
      issuer: "servicehub",
    },
  );
};

const publicUser = (user: UserInstance): PublicUser => ({
  id: user.getDataValue("id"),
  companyId: user.getDataValue("companyId"),
  firstName: user.getDataValue("firstName"),
  lastName: user.getDataValue("lastName"),
  email: user.getDataValue("email"),
  role: user.getDataValue("role"),
  isActive: user.getDataValue("isActive"),
});

export const registerCompany = async (
  input: RegisterCompanyInput,
): Promise<CompanyRegistrationResult> => {
  const slug = input.company.slug ?? slugify(input.company.name);

  if (slug.length < 2) {
    throw new Error("Company name must produce a valid slug");
  }

  const passwordHash = await bcrypt.hash(input.admin.password, 12);

  try {
    return await sequelize.transaction(async (transaction) => {
      const company = await Company.create(
        {
          name: input.company.name,
          slug,
          email: input.company.email ?? null,
          phone: input.company.phone ?? null,
          website: input.company.website ?? null,
          address: input.company.address ?? null,
        },
        { transaction },
      );

      const user = await User.create(
        {
          companyId: company.id,
          firstName: input.admin.firstName,
          lastName: input.admin.lastName,
          email: input.admin.email.toLowerCase(),
          passwordHash,
          role: "admin",
          isActive: true,
        },
        { transaction },
      );

      return {
        company: {
          id: company.id,
          name: company.name,
          slug: company.slug,
        },
        user: publicUser(user),
        accessToken: createAccessToken(user),
      };
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      const fields = Object.keys(error.fields ?? {});

      if (fields.some((field) => field.toLowerCase().includes("slug"))) {
        throw new CompanySlugConflictError();
      }

      if (fields.some((field) => field.toLowerCase().includes("email"))) {
        throw new UserEmailConflictError();
      }
    }

    throw error;
  }
};

export const loginUser = async (input: LoginInput): Promise<LoginResult> => {
  const user = await User.findOne({
    where: { email: input.email.toLowerCase() },
  });

  if (!user || !user.getDataValue("isActive")) {
    throw new InvalidCredentialsError();
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.getDataValue("passwordHash"),
  );

  if (!passwordMatches) {
    throw new InvalidCredentialsError();
  }

  return {
    user: publicUser(user),
    accessToken: createAccessToken(user),
  };
};
