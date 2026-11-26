# ServiceHub Project Plan — Initial Baseline

**Prepared:** 23 November 2026  
**Plan version:** 0.1  
**Status:** Proposed; scope assumptions need product confirmation

## 1. Product overview

ServiceHub is intended to help service businesses run their operations from a shared digital workspace. Each business should have its own tenant, with staff assigned roles and access limited to that tenant. The repository currently establishes a backend foundation rather than a complete product: company profile CRUD is working in the codebase, and authentication building blocks exist, but there is no customer-facing application or complete operational workflow yet.

### Product objective

Deliver a secure, usable MVP in which a service business can create its workspace, invite/manage its staff, and complete one agreed core service workflow from start to finish.

### Initial user groups

- **Business owner / administrator:** creates and configures the workspace; manages people and access.
- **Manager:** coordinates the service workflow and team.
- **Employee / service staff:** performs assigned work and updates its status.
- **Platform operator:** supports the service and manages platform-level operations, subject to a separately defined support access policy.

The exact service category (for example, home repair, cleaning, or another service vertical) is not established in the repository. Domain terminology and workflow should be confirmed before implementing vertical-specific features.

## 2. Current state in the repository

| Area | Present in code | Not yet complete |
| --- | --- | --- |
| API foundation | Express 5, TypeScript, Helmet, CORS, JSON parsing, `/health` | Centralized request logging/observability policy, deployment setup |
| Company management | Create, list with page/limit, get, patch, deactivate; validation and slug uniqueness | Authentication/authorization; tenant scoping; filtering/sorting; contract completeness |
| Persistence | PostgreSQL/Sequelize; company and user models; company-user association | Migration and seeder files; production migration workflow; backups/restore plan |
| Identity | Registration/login schemas, services, routes, and controllers; bcrypt hashing; JWT access-token creation | Access-token verification middleware, refresh/logout lifecycle, rate limiting, recovery flow |
| Roles | `admin`, `manager`, `employee` values on users | Defined permission matrix and enforced authorization |
| API documentation | Swagger UI/OpenAPI descriptions registered from health, company, and auth routes | Future workflow documentation |
| Client application | None found in this workspace | Web UI, responsive design, onboarding and user flows |
| Quality/release | Build and typecheck scripts | Tests, CI, deployment environments, monitoring and release process |

The user registration service creates the company and first admin in one database transaction. The company API currently operates without requiring an authenticated identity, so it must not be treated as production-ready multi-tenant access control.

## 3. MVP scope

### Proposed MVP

1. **Workspace onboarding:** register a business and its first administrator; validate the company identity and create the initial tenant.
2. **Secure sign-in:** authenticate users and issue/revoke credentials using a documented token lifecycle.
3. **Team administration:** allow authorized admins to create/deactivate users, assign roles, and manage membership within their workspace.
4. **Company workspace:** view and update the current tenant profile; prevent access to another tenant's data.
5. **One core service workflow:** select and implement the smallest end-to-end workflow that matches the target service business (candidate: customer/request intake → assignment/scheduling → work completion/status history).
6. **Operational readiness:** migrations, validation/error conventions, audit-relevant events, deployment configuration, monitoring, and recovery procedures.

### Out of initial scope pending discovery

Payments, complex accounting, payroll, route optimization, customer self-service portals, native mobile apps, AI automation, and third-party integrations. Add these only when user research or launch requirements establish their priority.

## 4. Milestones and sequence

The sequence below is dependency-led. Dates and estimates should be assigned after confirming team capacity and the workflow scope.

### Milestone 0 — Confirm product and release scope

- Identify target service business and primary buyer/user.
- Map the core workflow, terminology, roles, and MVP success measures.
- Confirm whether the first release includes a web frontend and which deployment environment is targeted.
- Produce short user journeys and a prioritized backlog.

**Exit:** product owner approves the target user, workflow, and MVP boundary.

### Milestone 1 — Make the backend foundation safe to extend

- Define stable API response/error conventions and request validation behavior.
- Replace production schema synchronization with versioned migrations; add a development seed path.
- Add database constraints/indexes and document backup, restore, and migration rollback expectations.
- Add baseline automated tests for models, services, and HTTP contracts.
- Add structured logging, request IDs, environment validation guidance, and safe secret handling.

**Exit:** a clean environment can be provisioned and migrated repeatably; build/typecheck and baseline tests run in CI.

### Milestone 2 — Complete identity and tenant access control

- Harden and document the existing company registration and login routes.
- Add JWT verification and derive actor, tenant, and role from verified credentials.
- Enforce tenant ownership on every tenant-scoped query and mutation; deny cross-tenant access by default.
- Define and enforce the permission matrix for admin, manager, and employee.
- Add account activation/deactivation, token refresh/revocation policy, and rate limits for authentication endpoints.
- Ensure password hashes and tokens never appear in API responses or logs.

**Exit:** registration, login, and protected requests work; tests prove role rules and cross-tenant isolation, including negative cases.

### Milestone 3 — Deliver workspace and team administration

- Add authenticated current-workspace profile endpoints.
- Add authorized member creation/invitation, listing, role change, and deactivation.
- Decide whether email is globally unique or unique within a tenant and align database constraints and UX.
- Document pagination, filtering, validation, and conflict behavior.

**Exit:** an admin can configure a workspace and its team; other roles cannot perform admin-only actions.

### Milestone 4 — Implement the selected service workflow

- Model the agreed domain entities and lifecycle transitions.
- Implement API operations and UI journeys for intake, assignment/scheduling, execution/status updates, and completion as appropriate to the chosen vertical.
- Record relevant actor and timestamp history; apply tenant scoping to every operation.
- Add user-facing error, empty, loading, and permission states.

**Exit:** a representative business can complete the agreed workflow end-to-end without manual database intervention.

### Milestone 5 — Pilot and launch readiness

- Deploy to a staging environment with managed secrets and migration execution.
- Add health/readiness checks, error monitoring, metrics/logging, backup and restore verification.
- Conduct security review, accessibility review, and pilot usability sessions.
- Fix critical issues, publish API/user documentation, and define support and incident response ownership.

**Exit:** launch criteria are met, a rollback/recovery path is exercised, and pilot feedback is addressed.

## 5. Initial architecture direction

- **API:** Node.js + TypeScript + Express, retaining the existing modular route/controller/service/model split.
- **Database:** PostgreSQL with Sequelize. Use versioned migrations in shared environments; reserve `sequelize.sync()` for local development only.
- **Validation:** Zod at request boundaries, with database constraints as a second line of defense.
- **Identity:** bcrypt password hashing and JWT access tokens are already started. Complete lifecycle and authorization before exposing sensitive business data.
- **Tenant model:** each tenant-owned record carries a company identifier; service methods must require tenant context and never trust a client-supplied tenant ID as authorization.
- **API contract:** OpenAPI remains the source users can inspect for request/response behavior; expand it with each endpoint.
- **Client:** not present yet. Decide framework and UX direction after Milestone 0.

## 6. Non-functional requirements

- **Security:** least privilege, tenant isolation, secure secret storage, input validation, safe error responses, and protection against brute-force login attempts.
- **Privacy:** collect only required personal/business data; establish retention, deletion, and export expectations before launch.
- **Reliability:** migrations and deployments are repeatable; database backups and restoration are documented and periodically checked.
- **Performance:** paginate list APIs; establish target response times and expected tenant/user volumes during discovery.
- **Maintainability:** typed boundaries, shared API conventions, migration discipline, and automated checks in CI.
- **Accessibility:** the future client should support keyboard use, clear focus states, and accessible labels/contrast.
- **Observability:** operational errors should be diagnosable without logging passwords, tokens, or unnecessary personal data.

## 7. Initial success measures

Set numerical targets after baseline research. Track at minimum:

- workspace registration completion rate;
- time for an administrator to set up a workspace and first team member;
- completion rate and elapsed time for the selected core workflow;
- weekly active businesses and staff during pilot;
- authentication failure and account recovery rates;
- API error rate, availability, and p95 response time;
- support requests and pilot feedback themes.

## 8. Risks and dependencies

| Risk / dependency | Why it matters | Planned response |
| --- | --- | --- |
| Service vertical and core workflow are unspecified | Domain model and MVP scope could be wrong | Resolve in Milestone 0 before committing to workflow entities |
| Company endpoints are currently unauthenticated | Data is not protected by identity or tenant membership | Add authorization and tenant scoping before exposing business data |
| Authentication routes do not verify access tokens | Signed-in users cannot securely access protected API operations | Add token verification, authorization, and tenant scoping in Milestone 2 |
| Production migration files are absent | Schema evolution can become unsafe or inconsistent | Establish migration/seed workflow in Milestone 1 |
| No frontend or tests are present in the workspace | Product usability and regression safety are unproven | Confirm client scope; create UI and test coverage as planned work |
| User email uniqueness is global in the model | May conflict with desired multi-tenant account model | Confirm account model and enforce consistent constraints |
| Deployment/runtime target is unknown | Affects secrets, network, availability, and release design | Select hosting and environments during discovery |

## 9. Definition of MVP complete

The MVP is ready for a controlled pilot when:

- an owner can register a workspace and sign in securely;
- authorized staff can be managed with clear roles;
- all tenant-owned records are isolated and covered by negative cross-tenant tests;
- the chosen core workflow is usable end-to-end in the intended client;
- the database can be provisioned and upgraded through migrations;
- API and user documentation describe current behavior;
- staging deployment, monitoring, backup/restore, and rollback procedures have been exercised;
- pilot users can complete key tasks and launch-blocking feedback is resolved.

## 10. Decisions to record during discovery

1. Which service-business vertical is the first target?
2. What is the single core workflow for the first release?
3. Is the MVP a web application, API-only integration, or both?
4. Can one user belong to multiple companies? Is email unique globally or per company?
5. How should staff be invited and how should password reset/email verification work?
6. Which hosting provider, region, and data-retention requirements apply?
7. What launch scale, service-level targets, and success thresholds should the pilot use?

---

This is an initial plan derived from the current repository structure and code. It is a working baseline, not a claim that the proposed product scope has already been approved.
