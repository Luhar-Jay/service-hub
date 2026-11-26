import { Company } from "../model/companies/company.model.js";
import type { CreateCompanyInput, UpdateCompanyInput } from "../model/companies/company.schemas.js";
export declare class CompanySlugConflictError extends Error {
    constructor();
}
export declare class CompanyNotFoundError extends Error {
    constructor();
}
export declare const createCompany: (input: CreateCompanyInput) => Promise<Company>;
export declare const listCompanies: (page: number, limit: number) => Promise<{
    items: Company[];
    page: number;
    limit: number;
    total: number;
    pages: number;
}>;
export declare const getCompanyById: (id: string) => Promise<Company>;
export declare const updateCompany: (id: string, input: UpdateCompanyInput) => Promise<Company>;
export declare const deactivateCompany: (id: string) => Promise<void>;
