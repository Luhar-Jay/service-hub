declare const swaggerDocument: {
    readonly openapi: "3.0.3";
    readonly info: {
        readonly title: "ServiceHub API";
        readonly version: "1.0.0";
        readonly description: "API documentation for the ServiceHub backend.";
    };
    readonly servers: readonly [{
        readonly url: "/";
        readonly description: "Current server";
    }];
    readonly tags: readonly [{
        readonly name: "Health";
        readonly description: "Service status";
    }, {
        readonly name: "Companies";
        readonly description: "Company management";
    }];
    readonly paths: {
        readonly "/health": {
            readonly get: {
                readonly tags: readonly ["Health"];
                readonly summary: "Check that the API is running";
                readonly responses: {
                    readonly "200": {
                        readonly description: "API is available";
                        readonly content: {
                            readonly "application/json": {
                                readonly schema: {
                                    readonly type: "object";
                                    readonly properties: {
                                        readonly status: {
                                            readonly type: "string";
                                            readonly example: "ok";
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        readonly "/api/companies": {
            readonly post: {
                readonly tags: readonly ["Companies"];
                readonly summary: "Create a company";
                readonly requestBody: {
                    readonly required: true;
                    readonly content: {
                        readonly "application/json": {
                            readonly schema: {
                                readonly $ref: "#/components/schemas/CreateCompany";
                            };
                            readonly example: {
                                readonly name: "Acme Services";
                                readonly email: "admin@acme.example";
                                readonly phone: "+1-555-0100";
                                readonly website: "https://acme.example";
                                readonly address: "123 Main Street";
                            };
                        };
                    };
                };
                readonly responses: {
                    readonly "201": {
                        readonly description: "Company created";
                        readonly content: {
                            readonly "application/json": {
                                readonly schema: {
                                    readonly $ref: "#/components/schemas/CompanyResponse";
                                };
                            };
                        };
                    };
                    readonly "400": {
                        readonly description: "Invalid request data";
                    };
                    readonly "409": {
                        readonly description: "Company slug already exists";
                    };
                };
            };
            readonly get: {
                readonly tags: readonly ["Companies"];
                readonly summary: "List companies";
                readonly parameters: readonly [{
                    readonly name: "page";
                    readonly in: "query";
                    readonly schema: {
                        readonly type: "integer";
                        readonly minimum: 1;
                        readonly default: 1;
                    };
                }, {
                    readonly name: "limit";
                    readonly in: "query";
                    readonly schema: {
                        readonly type: "integer";
                        readonly minimum: 1;
                        readonly maximum: 100;
                        readonly default: 20;
                    };
                }];
                readonly responses: {
                    readonly "200": {
                        readonly description: "Paginated company list";
                    };
                    readonly "400": {
                        readonly description: "Invalid pagination parameters";
                    };
                };
            };
        };
        readonly "/api/companies/{id}": {
            readonly parameters: readonly [{
                readonly name: "id";
                readonly in: "path";
                readonly required: true;
                readonly schema: {
                    readonly type: "string";
                    readonly format: "uuid";
                };
            }];
            readonly get: {
                readonly tags: readonly ["Companies"];
                readonly summary: "Get a company by ID";
                readonly responses: {
                    readonly "200": {
                        readonly description: "Company found";
                        readonly content: {
                            readonly "application/json": {
                                readonly schema: {
                                    readonly $ref: "#/components/schemas/CompanyResponse";
                                };
                            };
                        };
                    };
                    readonly "404": {
                        readonly description: "Company not found";
                    };
                };
            };
            readonly patch: {
                readonly tags: readonly ["Companies"];
                readonly summary: "Update a company";
                readonly requestBody: {
                    readonly required: true;
                    readonly content: {
                        readonly "application/json": {
                            readonly schema: {
                                readonly $ref: "#/components/schemas/UpdateCompany";
                            };
                        };
                    };
                };
                readonly responses: {
                    readonly "200": {
                        readonly description: "Company updated";
                    };
                    readonly "400": {
                        readonly description: "Invalid request data";
                    };
                    readonly "404": {
                        readonly description: "Company not found";
                    };
                    readonly "409": {
                        readonly description: "Company slug already exists";
                    };
                };
            };
            readonly delete: {
                readonly tags: readonly ["Companies"];
                readonly summary: "Deactivate a company";
                readonly responses: {
                    readonly "204": {
                        readonly description: "Company deactivated";
                    };
                    readonly "404": {
                        readonly description: "Company not found";
                    };
                };
            };
        };
    };
    readonly components: {
        readonly schemas: {
            readonly CreateCompany: {
                readonly type: "object";
                readonly required: readonly ["name"];
                readonly additionalProperties: false;
                readonly properties: {
                    readonly name: {
                        readonly type: "string";
                        readonly minLength: 2;
                        readonly maxLength: 150;
                    };
                    readonly slug: {
                        readonly type: "string";
                        readonly description: "Optional; generated from the company name if omitted.";
                        readonly pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$";
                    };
                    readonly email: {
                        readonly type: "string";
                        readonly format: "email";
                        readonly nullable: true;
                    };
                    readonly phone: {
                        readonly type: "string";
                        readonly maxLength: 40;
                        readonly nullable: true;
                    };
                    readonly website: {
                        readonly type: "string";
                        readonly format: "uri";
                        readonly nullable: true;
                    };
                    readonly address: {
                        readonly type: "string";
                        readonly maxLength: 500;
                        readonly nullable: true;
                    };
                };
            };
            readonly UpdateCompany: {
                readonly type: "object";
                readonly minProperties: 1;
                readonly additionalProperties: false;
                readonly properties: {
                    readonly name: {
                        readonly type: "string";
                        readonly minLength: 2;
                        readonly maxLength: 150;
                    };
                    readonly slug: {
                        readonly type: "string";
                        readonly pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$";
                    };
                    readonly email: {
                        readonly type: "string";
                        readonly format: "email";
                        readonly nullable: true;
                    };
                    readonly phone: {
                        readonly type: "string";
                        readonly maxLength: 40;
                        readonly nullable: true;
                    };
                    readonly website: {
                        readonly type: "string";
                        readonly format: "uri";
                        readonly nullable: true;
                    };
                    readonly address: {
                        readonly type: "string";
                        readonly maxLength: 500;
                        readonly nullable: true;
                    };
                    readonly isActive: {
                        readonly type: "boolean";
                    };
                };
            };
            readonly Company: {
                readonly type: "object";
                readonly properties: {
                    readonly id: {
                        readonly type: "string";
                        readonly format: "uuid";
                    };
                    readonly name: {
                        readonly type: "string";
                    };
                    readonly slug: {
                        readonly type: "string";
                    };
                    readonly email: {
                        readonly type: "string";
                        readonly nullable: true;
                    };
                    readonly phone: {
                        readonly type: "string";
                        readonly nullable: true;
                    };
                    readonly website: {
                        readonly type: "string";
                        readonly nullable: true;
                    };
                    readonly address: {
                        readonly type: "string";
                        readonly nullable: true;
                    };
                    readonly isActive: {
                        readonly type: "boolean";
                    };
                    readonly createdAt: {
                        readonly type: "string";
                        readonly format: "date-time";
                    };
                    readonly updatedAt: {
                        readonly type: "string";
                        readonly format: "date-time";
                    };
                };
            };
            readonly CompanyResponse: {
                readonly type: "object";
                readonly properties: {
                    readonly data: {
                        readonly $ref: "#/components/schemas/Company";
                    };
                };
            };
        };
    };
};
export default swaggerDocument;
