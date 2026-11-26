# ServiceHub HLD and LLD

**Version:** 1.0  
**Date:** 24 November 2026  
**Status:** Architecture baseline based on the current repository and proposed MVP

> This document distinguishes **Implemented** behavior from **Planned** design. ServiceHub is currently a backend foundation; it does not yet include a client application, access-token authorization middleware, tenant isolation, or a confirmed service workflow.

## 1. Purpose and scope

ServiceHub is intended to provide service businesses with a digital workspace for managing their company and team, then completing an agreed service workflow. The first release is assumed to be a web client backed by a multi-tenant HTTP API. The exact business vertical and operational workflow remain open product decisions.

### MVP actors

| Actor | Intended responsibility |
| --- | --- |
| Business administrator | Registers and configures a company workspace; manages team access |
| Manager | Coordinates the selected service workflow and team |
| Employee | Performs assigned work and updates its progress |
| Platform operator | Supports the platform under a separately defined support-access policy |

### In-scope foundation

- TypeScript / Node.js REST API using Express 5.
- PostgreSQL persistence accessed through Sequelize.
- Company profile CRUD and pagination.
- User/company data model and registration/login endpoints.
- Zod request schemas and Swagger/OpenAPI documentation.

### Implemented identity foundation and planned MVP capabilities

- Company registration and login endpoints.
- Secure authorization middleware and tenant isolation remain planned.
- Tenant-scoped workspace and team administration.
- One product-confirmed service workflow, including relevant status history.
- Production migrations, operational logging/monitoring, backup and recovery practices.

Payments, accounting, payroll, route optimization, native mobile apps, and integrations are outside the initial scope unless discovery changes that decision.

## 2. HLD — High-Level Design

### 2.1 System context

```mermaid
flowchart LR
  Staff[Business staff / administrator]
  Web[Web client<br/>planned]
  API[ServiceHub REST API<br/>Express + TypeScript]
  DB[(PostgreSQL<br/>Sequelize)]
  Docs[Swagger UI / OpenAPI]
  Staff --> Web
  Web -->|HTTPS JSON| API
  Staff -. API exploration .-> Docs
  API --> DB
```

The browser client and deployed infrastructure are planned, not present in this workspace. Today, callers can use the HTTP API directly. The API exposes `/health`, `/api/companies`, and Swagger documentation at `/api-docs` and `/api-docs.json`.

### 2.2 Logical components

| Component | Responsibility | Current state |
| --- | --- | --- |
| HTTP/bootstrap (`server.ts`) | Configure Express middleware, mount routes/docs, connect to DB, start listener | Implemented |
| Routes | Map HTTP methods/paths to handlers | Company and registration/login routes implemented |
| Controllers | Parse input, call services, shape HTTP status/errors | Company and auth controllers implemented |
| Services | Business rules and persistence operations | Company CRUD and registration/login implemented |
| Models/schemas | Sequelize entities, relationships, Zod validation | Company and user models/schemas implemented |
| Authentication middleware | Verify access token and establish actor context | Planned; not mounted |
| PostgreSQL | Durable relational storage | Configured; development schema sync is used |
| OpenAPI | API contract and interactive docs | Health/company endpoints documented; auth docs planned |
| Web client | Onboarding and staff workflows | Not present |

### 2.3 Deployment view (target)

```mermaid
flowchart TB
  Browser[Staff browser]
  Edge[HTTPS ingress / reverse proxy<br/>planned]
  App[ServiceHub API process<br/>Node.js]
  Pg[(Managed PostgreSQL<br/>or secured PostgreSQL service)]
  Secrets[Runtime secret store<br/>planned]
  Monitor[Logs / metrics / error monitoring<br/>planned]
  Browser --> Edge --> App --> Pg
  Secrets -. inject config .-> App
  App -. telemetry .-> Monitor
```

No hosting provider, topology, region, client framework, or deployment configuration is committed yet. Production should use HTTPS, managed secrets, repeatable database migrations, backups, and monitoring. Development currently binds to `localhost` and calls `sequelize.sync()` only when `NODE_ENV=development`.

### 2.4 Main data relationships

```mermaid
erDiagram
  COMPANIES ||--o{ USERS : has
  COMPANIES {
    uuid id PK
    string name
    string slug UK
    string email
    string phone
    string website
    string address
    boolean is_active
    datetime created_at
    datetime updated_at
  }
  USERS {
    uuid id PK
    uuid company_id FK
    string first_name
    string last_name
    string email UK
    string password_hash
    enum role
    boolean is_active
    datetime created_at
    datetime updated_at
  }
```

The current model has one company per user (`users.company_id`) and globally unique user email. Each tenant-owned entity added later should carry a company ID and all reads/writes must be scoped using the authenticated tenant context.

### 2.5 Key flows

**Current company profile request:**

```mermaid
sequenceDiagram
  participant C as API caller
  participant R as Express route
  participant H as Company controller
  participant S as Company service
  participant M as Sequelize model
  participant D as PostgreSQL
  C->>R: HTTP request
  R->>H: route handler
  H->>H: Validate params/body/query with Zod
  H->>S: Call business operation
  S->>M: Read/write Company
  M->>D: SQL query
  D-->>M: Rows/result
  M-->>S: Model/result
  S-->>H: Domain result/error
  H-->>C: JSON response + HTTP status
```

Company routes are currently unauthenticated and unscoped; this is foundation behavior and is not safe to expose as a production multi-tenant API.

**Registration and login:** validate the request, hash the admin password with bcrypt, create company and first admin inside one database transaction, then issue a short-lived signed JWT. These routes are mounted. Access-token verification middleware and tenant authorization remain planned.

## 3. LLD — Low-Level Design

### 3.1 Code organization

```text
servicehub-backend/
  server.ts                       Express setup, middleware, startup
  config/env.ts                   Zod-validated runtime configuration
  controller/auth/                Registration/login HTTP handlers
  controller/company/             Company HTTP handlers
  db/dbInstance.ts                Sequelize/PostgreSQL connection and pool
  db/migrations/                  Database migrations
  db/seeders/                     Database seeders
  models/companies/               Company Sequelize model
  models/users/                   User model and role definitions
  routes/api/                     Feature-based Express routers
  services/auth/                  Registration/login business logic
  services/company/               Company business logic and persistence
  validator/auth/                 Registration/login Zod schemas
  validator/company/              Company Zod schemas
  docs/openApiRegistry.ts         OpenAPI registry and document generation
  docs/register-swagger.ts        Swagger UI and JSON spec endpoints
```

This follows the reference backend's feature-based organization. Lambda-specific `handlers` and unrelated feature folders were not copied because ServiceHub currently runs as an Express API and does not have those features.

The intended dependency direction is `route → controller → service → model/database`. Models do not format API responses. Controllers perform boundary parsing and status-code mapping. Business rules belong in services so they can later be reused by additional entry points.

### 3.2 Current API contract

Base URL is the current server URL. Swagger UI is available at `/api-docs`. Route files register their OpenAPI descriptions using the same Zod request schemas used by controllers; `docs/openApiRegistry.ts` generates the spec at startup.

| Method and path | Purpose | Success | Common errors |
| --- | --- | --- | --- |
| `GET /health` | Report API process status | `200` JSON `{ status: "ok", ... }` | — |
| `POST /api/auth/register` | Register a company and its first admin | `201` with company, user, and access token | `400`, `409` |
| `POST /api/auth/login` | Sign in with email and password | `200` with user and access token | `400`, `401` |
| `POST /api/companies` | Create a company | `201` `{ data: company }` | `400`, `409` slug conflict |
| `GET /api/companies?page=1&limit=20` | List companies, newest first | `200` paginated `{ data: { items, page, limit, total, pages } }` | `400` invalid query |
| `GET /api/companies/:id` | Fetch by UUID | `200` `{ data: company }` | `404` |
| `PATCH /api/companies/:id` | Update supplied fields | `200` `{ data: company }` | `400`, `404`, `409` |
| `DELETE /api/companies/:id` | Soft deactivate (`isActive=false`) | `204` no body | `404` |

All current company routes are unauthenticated. They must be protected and tenant-scoped before production use.

### 3.3 Validation and error behavior

- Zod schemas reject unknown fields for company create/update and auth registration/login payloads.
- Company name is 2–150 characters; slug is lowercase alphanumeric words separated by hyphens (2–160 characters). If omitted, service code derives it from the name.
- Company email, phone, website, and address are optional/nullable, with basic format/length checks.
- Company list defaults to `page=1`, `limit=20`; limit is constrained to 1–100.
- Controllers currently return `400 VALIDATION_ERROR` with field/message details, `404 COMPANY_NOT_FOUND`, `409 COMPANY_SLUG_CONFLICT`, or generic `500 INTERNAL_SERVER_ERROR`.
- A centralized error middleware and one shared response/error contract are planned as the API grows.

### 3.4 Data model details

#### `companies`

| Field | Type | Rules |
| --- | --- | --- |
| `id` | UUID | Primary key; generated by Sequelize |
| `name` | varchar(150) | Required; 2–150 characters |
| `slug` | varchar(160) | Required; globally unique; URL-safe lowercase format |
| `email` | varchar(254) | Nullable; email format when set |
| `phone` | varchar(40) | Nullable |
| `website` | varchar(2048) | Nullable; URL format when set |
| `address` | varchar(500) | Nullable |
| `is_active` | boolean | Required; defaults to true |
| `created_at`, `updated_at` | timestamp | Sequelize timestamps |

#### `users`

| Field | Type | Rules |
| --- | --- | --- |
| `id` | UUID | Primary key; generated by Sequelize |
| `company_id` | UUID | Required FK to companies; update cascades, delete restricted |
| `first_name`, `last_name` | varchar(80) | Required |
| `email` | varchar(254) | Required, globally unique; trimmed and lowercased before validation |
| `password_hash` | varchar(255) | Required; bcrypt hash only |
| `role` | enum | `admin`, `manager`, `employee`; defaults to `employee` |
| `is_active` | boolean | Required; defaults to true |
| `created_at`, `updated_at` | timestamp | Sequelize timestamps |

There is an index on `users.company_id`. The `Company` has many `User` relationship is configured in Sequelize. Registration assigns the initial user the `admin` role server-side.

### 3.5 Authentication design

**Implemented in service/model groundwork:**

- Registration input contains `company` and `admin` objects and rejects extra fields.
- Password length is at least 12 characters and at most 72 UTF-8 bytes (bcrypt input limit).
- Passwords are hashed with bcrypt cost factor 12.
- Company and first admin are inserted transactionally.
- Login normalizes email to lowercase, checks the account is active, and uses bcrypt compare.
- Access JWT is signed with `JWT_ACCESS_SECRET`, issuer `servicehub`, subject user UUID, and claims `companyId` and `role`; expiry is 15 minutes.
- Public user response omits `passwordHash`.

**Planned before exposing business endpoints:**

- Add JWT verification middleware that validates signature, issuer, expiry, and required claims, then loads/validates active user context.
- Attach `userId`, `companyId`, and role from the verified token to request context. Never use a client-provided company ID as authorization.
- Add role/permission checks and scope every tenant query by the actor's company ID.
- Specify refresh-token storage/rotation/revocation, logout, password recovery, email verification, and login throttling. `JWT_REFRESH_SECRET` is configured but no refresh-token flow is implemented.

### 3.6 Tenant isolation and authorization rules (target)

1. A verified identity determines the actor's company and role.
2. Tenant-owned service methods accept a trusted `companyId` context, not a company ID from the request body.
3. SQL reads and mutations include `company_id = actor.companyId` (or equivalent ownership checks).
4. Cross-tenant access returns a non-disclosing not-found/forbidden response according to the final API policy.
5. Admin, manager, and employee permissions are defined explicitly before team/workflow APIs are exposed.
6. Platform-operator support access is separate, audited, and must not be inferred from a tenant role.

These rules are target design requirements; they are not implemented for current company endpoints.

### 3.7 Runtime configuration and startup

Environment values are parsed by Zod at process startup:

| Variable | Required/default |
| --- | --- |
| `NODE_ENV` | `development` default; allowed `development`, `production`, `test` |
| `PORT` | `3001` default |
| `DB_HOST`, `DB_NAME`, `DB_USER` | Required |
| `DB_PASSWORD` | Required value (may be empty only if the environment permits it) |
| `DB_PORT` | `5432` default |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Required; minimum 32 characters |

Startup authenticates the PostgreSQL connection. In development it invokes `sequelize.sync()`, then starts the Express listener. Sequelize pool is configured with max 10 connections, min 0, 30-second acquire timeout, and 10-second idle timeout. Production migration execution is planned; migration/seed directories are currently empty.

Express middleware currently includes Helmet, CORS, JSON parsing, and a simple request method/path console log. Set an explicit CORS policy and structured, privacy-safe logging before production deployment.

## 4. Functional requirements

### Implemented

- Check API process health.
- Create, list, fetch, update, and soft-deactivate company profiles.
- Validate request bodies and pagination query parameters.
- Browse company API contract through Swagger UI.
- Registration and login operations at service level (not available as HTTP endpoints).

### Planned MVP

- Register a company and its initial admin.
- Sign in and securely authorize requests.
- Manage team members and roles within one company.
- View/update the current tenant workspace.
- Complete one service workflow selected during product discovery.
- Record relevant status changes, actor, and timestamp for the workflow.

## 5. Non-functional requirements

| Quality | Design requirement / current position |
| --- | --- |
| Security | Validate inputs, hash passwords, protect secrets, enforce least privilege and tenant isolation. Hashing and boundary validation exist in groundwork; API auth and authorization do not. |
| Privacy | Avoid returning hashes/tokens in user details; avoid logging credentials and unnecessary personal data. Public auth response omits password hash. |
| Reliability | Use migrations in shared environments; document backup/restore and test recovery. These are planned. |
| Performance | Paginate list endpoints; current company list caps page size at 100. Establish response-time and load targets after scale is agreed. |
| Maintainability | Keep typed route/controller/service/model boundaries, Zod validation, OpenAPI contract, and schema migration discipline. |
| Availability | Define deployment redundancy, uptime target, readiness checks, and incident process before launch. No SLA/deployment architecture is set. |
| Observability | Add structured logs, request IDs, metrics, and error monitoring with secret/PII redaction. Current request logging is basic console output. |
| Accessibility | Future web client should support keyboard use, visible focus, labels, and accessible contrast. Client is not present. |

## 6. Risks and open decisions

1. Which service-business vertical and core workflow should the first release support?
2. Is release one a web app plus API, or API-only? Which client framework and hosting environment?
3. Can a user belong to multiple companies, or is one company per user the product rule?
4. Should email be globally unique (current model) or unique within a company?
5. What are the role permission matrix and invitation/account recovery flows?
6. What data region, retention/deletion rules, launch scale, and response-time/availability targets apply?
7. What are the migration, backup, restore, and rollback procedures for production?

## 7. Implementation sequence

1. Confirm target business, workflow, client, hosting, account model, and success measures.
2. Standardize API response/error behavior; create and document migrations and seed workflow.
3. Implement token verification, refresh/revocation policy, rate limits, permissions, and tenant-scoped access for the existing auth and company endpoints.
4. Deliver authenticated workspace and team administration.
5. Build the chosen service workflow and client journeys.
6. Prepare deployment, monitoring, backup/restore, security review, and pilot readiness.

## 8. Glossary

- **Tenant:** one customer business/workspace (a `Company` in the current model).
- **Tenant isolation:** ensuring a business can access only its own records.
- **HLD:** system-level components, relationships, boundaries, and major flows.
- **LLD:** detailed endpoint, schema, validation, service, and execution behavior.
