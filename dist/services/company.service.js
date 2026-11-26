import { UniqueConstraintError } from "sequelize";
import { Company } from "../model/companies/company.model.js";
export class CompanySlugConflictError extends Error {
    constructor() {
        super("A company with this slug already exists");
        this.name = "CompanySlugConflictError";
    }
}
export class CompanyNotFoundError extends Error {
    constructor() {
        super("Company not found");
        this.name = "CompanyNotFoundError";
    }
}
const slugify = (value) => value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const createCompany = async (input) => {
    const slug = input.slug ?? slugify(input.name);
    if (slug.length < 2) {
        throw new Error("Company name must contain letters or numbers to create a slug");
    }
    try {
        return await Company.create({
            ...input,
            slug,
            email: input.email?.toLowerCase() ?? null,
            phone: input.phone ?? null,
            website: input.website ?? null,
            address: input.address ?? null,
        });
    }
    catch (error) {
        if (error instanceof UniqueConstraintError) {
            throw new CompanySlugConflictError();
        }
        throw error;
    }
};
export const listCompanies = async (page, limit) => {
    const result = await Company.findAndCountAll({
        order: [["createdAt", "DESC"]],
        limit,
        offset: (page - 1) * limit,
    });
    return {
        items: result.rows,
        page,
        limit,
        total: result.count,
        pages: Math.ceil(result.count / limit),
    };
};
export const getCompanyById = async (id) => {
    const company = await Company.findByPk(id);
    if (!company)
        throw new CompanyNotFoundError();
    return company;
};
export const updateCompany = async (id, input) => {
    const company = await getCompanyById(id);
    try {
        await company.update({
            ...input,
            ...(input.email !== undefined
                ? { email: input.email?.toLowerCase() ?? null }
                : {}),
        });
        return company;
    }
    catch (error) {
        if (error instanceof UniqueConstraintError) {
            throw new CompanySlugConflictError();
        }
        throw error;
    }
};
export const deactivateCompany = async (id) => {
    const company = await getCompanyById(id);
    await company.update({ isActive: false });
};
//# sourceMappingURL=company.service.js.map