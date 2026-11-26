import { ZodError } from "zod";
import { createCompanySchema, listCompaniesQuerySchema, updateCompanySchema, } from "./company.schemas.js";
import { CompanyNotFoundError, CompanySlugConflictError, createCompany, deactivateCompany, getCompanyById, listCompanies, updateCompany, } from "./company.service.js";
const sendError = (res, error) => {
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
        res.status(404).json({ error: "COMPANY_NOT_FOUND", message: error.message });
        return;
    }
    if (error instanceof CompanySlugConflictError) {
        res.status(409).json({ error: "COMPANY_SLUG_EXISTS", message: error.message });
        return;
    }
    console.error("Company request failed:", error);
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
};
export const createCompanyHandler = async (req, res) => {
    try {
        const input = createCompanySchema.parse(req.body);
        const company = await createCompany(input);
        res.status(201).json({ data: company });
    }
    catch (error) {
        sendError(res, error);
    }
};
export const listCompaniesHandler = async (req, res) => {
    try {
        const { page, limit } = listCompaniesQuerySchema.parse(req.query);
        const result = await listCompanies(page, limit);
        res.status(200).json({ data: result });
    }
    catch (error) {
        sendError(res, error);
    }
};
export const getCompanyHandler = async (req, res) => {
    try {
        const company = await getCompanyById(req.params.id);
        res.status(200).json({ data: company });
    }
    catch (error) {
        sendError(res, error);
    }
};
export const updateCompanyHandler = async (req, res) => {
    try {
        const input = updateCompanySchema.parse(req.body);
        const company = await updateCompany(req.params.id, input);
        res.status(200).json({ data: company });
    }
    catch (error) {
        sendError(res, error);
    }
};
export const deactivateCompanyHandler = async (req, res) => {
    try {
        await deactivateCompany(req.params.id);
        res.status(204).send();
    }
    catch (error) {
        sendError(res, error);
    }
};
//# sourceMappingURL=company.controller.js.map