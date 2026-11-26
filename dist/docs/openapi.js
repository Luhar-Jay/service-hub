const swaggerDocument = {
    openapi: "3.0.3",
    info: {
        title: "ServiceHub API",
        version: "1.0.0",
        description: "API documentation for the ServiceHub backend.",
    },
    servers: [{ url: "/", description: "Current server" }],
    tags: [
        { name: "Health", description: "Service status" },
        { name: "Companies", description: "Company management" },
    ],
    paths: {
        "/health": {
            get: {
                tags: ["Health"],
                summary: "Check that the API is running",
                responses: {
                    "200": {
                        description: "API is available",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: { status: { type: "string", example: "ok" } },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/api/companies": {
            post: {
                tags: ["Companies"],
                summary: "Create a company",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/CreateCompany" },
                            example: {
                                name: "Acme Services",
                                email: "admin@acme.example",
                                phone: "+1-555-0100",
                                website: "https://acme.example",
                                address: "123 Main Street",
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "Company created",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/CompanyResponse" },
                            },
                        },
                    },
                    "400": { description: "Invalid request data" },
                    "409": { description: "Company slug already exists" },
                },
            },
            get: {
                tags: ["Companies"],
                summary: "List companies",
                parameters: [
                    {
                        name: "page",
                        in: "query",
                        schema: { type: "integer", minimum: 1, default: 1 },
                    },
                    {
                        name: "limit",
                        in: "query",
                        schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
                    },
                ],
                responses: {
                    "200": { description: "Paginated company list" },
                    "400": { description: "Invalid pagination parameters" },
                },
            },
        },
        "/api/companies/{id}": {
            parameters: [
                {
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "string", format: "uuid" },
                },
            ],
            get: {
                tags: ["Companies"],
                summary: "Get a company by ID",
                responses: {
                    "200": {
                        description: "Company found",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/CompanyResponse" },
                            },
                        },
                    },
                    "404": { description: "Company not found" },
                },
            },
            patch: {
                tags: ["Companies"],
                summary: "Update a company",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/UpdateCompany" },
                        },
                    },
                },
                responses: {
                    "200": { description: "Company updated" },
                    "400": { description: "Invalid request data" },
                    "404": { description: "Company not found" },
                    "409": { description: "Company slug already exists" },
                },
            },
            delete: {
                tags: ["Companies"],
                summary: "Deactivate a company",
                responses: {
                    "204": { description: "Company deactivated" },
                    "404": { description: "Company not found" },
                },
            },
        },
    },
    components: {
        schemas: {
            CreateCompany: {
                type: "object",
                required: ["name"],
                additionalProperties: false,
                properties: {
                    name: { type: "string", minLength: 2, maxLength: 150 },
                    slug: {
                        type: "string",
                        description: "Optional; generated from the company name if omitted.",
                        pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                    },
                    email: { type: "string", format: "email", nullable: true },
                    phone: { type: "string", maxLength: 40, nullable: true },
                    website: { type: "string", format: "uri", nullable: true },
                    address: { type: "string", maxLength: 500, nullable: true },
                },
            },
            UpdateCompany: {
                type: "object",
                minProperties: 1,
                additionalProperties: false,
                properties: {
                    name: { type: "string", minLength: 2, maxLength: 150 },
                    slug: {
                        type: "string",
                        pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                    },
                    email: { type: "string", format: "email", nullable: true },
                    phone: { type: "string", maxLength: 40, nullable: true },
                    website: { type: "string", format: "uri", nullable: true },
                    address: { type: "string", maxLength: 500, nullable: true },
                    isActive: { type: "boolean" },
                },
            },
            Company: {
                type: "object",
                properties: {
                    id: { type: "string", format: "uuid" },
                    name: { type: "string" },
                    slug: { type: "string" },
                    email: { type: "string", nullable: true },
                    phone: { type: "string", nullable: true },
                    website: { type: "string", nullable: true },
                    address: { type: "string", nullable: true },
                    isActive: { type: "boolean" },
                    createdAt: { type: "string", format: "date-time" },
                    updatedAt: { type: "string", format: "date-time" },
                },
            },
            CompanyResponse: {
                type: "object",
                properties: {
                    data: { $ref: "#/components/schemas/Company" },
                },
            },
        },
    },
};
export default swaggerDocument;
//# sourceMappingURL=openapi.js.map