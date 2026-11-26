import type { Request, Response } from "express";
export declare const createCompanyHandler: (req: Request, res: Response) => Promise<void>;
export declare const listCompaniesHandler: (req: Request, res: Response) => Promise<void>;
export declare const getCompanyHandler: (req: Request<{
    id: string;
}>, res: Response) => Promise<void>;
export declare const updateCompanyHandler: (req: Request<{
    id: string;
}>, res: Response) => Promise<void>;
export declare const deactivateCompanyHandler: (req: Request<{
    id: string;
}>, res: Response) => Promise<void>;
