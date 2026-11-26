import { Router } from "express";
import { createCompanyHandler, deactivateCompanyHandler, getCompanyHandler, listCompaniesHandler, updateCompanyHandler, } from "../controller/company.controller.js";
const companyRouter = Router();
companyRouter.post("/", createCompanyHandler);
companyRouter.get("/", listCompaniesHandler);
companyRouter.get("/:id", getCompanyHandler);
companyRouter.patch("/:id", updateCompanyHandler);
companyRouter.delete("/:id", deactivateCompanyHandler);
export default companyRouter;
//# sourceMappingURL=company.routes.js.map