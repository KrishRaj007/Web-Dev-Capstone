# CareerForge — Complete Master GitHub Issues Directory

**Project:** CareerForge — University Placement & Recruitment Management System  
**Repository:** [KrishRaj007/Web-Dev-Capstone](https://github.com/KrishRaj007/Web-Dev-Capstone)  
**Total Granular Issues:** 100+ Issues Categorized Across 8 Sequential Phases  

---

## Phase 1: Foundation, Error Handling, Mongoose Models, RBAC & Seed

### Issue #P1-01: Initialize Dual-Workspace Monorepo Layout (`server/` and `client/`)
- **Labels**: `phase-1`, `setup`, `architecture`
- **File**: `package.json`, `server/package.json`, `client/package.json`
- **Scope**: Initialize root folder with Node.js 20+ ES Modules (`"type": "module"`) in `server/` and Vite in `client/`.
- **Acceptance Criteria**:
  - `server/package.json` includes dependencies: `express`, `mongoose`, `zod`, `bcryptjs`, `jsonwebtoken`, `dotenv`.
  - Development dependencies include: `vitest`, `supertest`, `mongodb-memory-server`.
  - Independent `npm install` runs in `server/` and `client/` without warnings or peer dependency conflicts.

### Issue #P1-02: Configure Root `.gitignore` for Security & Clean Commits
- **Labels**: `phase-1`, `setup`, `security`
- **File**: `.gitignore`
- **Scope**: Ensure zero secrets, environment files, build outputs, or temp files enter git history.
- **Acceptance Criteria**:
  - Ignores: `node_modules/`, `dist/`, `build/`, `.env`, `.env.*.local`, `coverage/`, `.DS_Store`, `*.log`.
  - Confirmed via `git status` that no `.env` or build folders are tracked.

### Issue #P1-03: Create Environment Template (`.env.example`)
- **Labels**: `phase-1`, `setup`, `documentation`
- **File**: `.env.example`
- **Scope**: Provide comprehensive variable schema for local and production deployment.
- **Acceptance Criteria**:
  - Documents keys: `PORT=5000`, `MONGODB_URI=mongodb://localhost:27017/careerforge`, `JWT_SECRET=your_super_secret_key`, `JWT_EXPIRES_IN=7d`, `CLIENT_ORIGIN=http://localhost:5173`.
  - Contains zero real secrets.

### Issue #P1-04: Custom HTTP Error Hierarchy Implementation
- **Labels**: `phase-1`, `backend`, `error-handling`
- **File**: `server/src/errors.js`
- **Scope**: Define custom error classes inheriting from base `Error` with associated status codes.
- **Acceptance Criteria**:
  - `ValidationError`: HTTP 400
  - `UnauthorizedError`: HTTP 401
  - `ForbiddenError`: HTTP 403
  - `NotFoundError`: HTTP 404
  - `ConflictError`: HTTP 409
  - Each class sets proper name and inherits stack trace cleanly.

### Issue #P1-05: Express Centralized Error-Handling Middleware
- **Labels**: `phase-1`, `backend`, `security`
- **File**: `server/src/middleware/errorHandler.js`
- **Scope**: Catch synchronous and asynchronous errors and return structured responses.
- **Acceptance Criteria**:
  - Maps custom error classes to their respective HTTP codes and returns `{ success: false, message: err.message }`.
  - Catches unhandled exceptions and returns generic HTTP 500 `{ success: false, message: "Internal server error" }`.
  - Guarantees zero stack traces or internal database query details are returned to client.

### Issue #P1-06: Zod Request Body Validation Middleware (`validateBody`)
- **Labels**: `phase-1`, `backend`, `validation`
- **File**: `server/src/middleware/validate.js`
- **Scope**: Composable middleware for validating incoming JSON payloads against Zod schemas.
- **Acceptance Criteria**:
  - Replaces `req.body` with parsed and sanitized Zod data.
  - On failure, formats error messages cleanly and passes a `ValidationError` (400) to `next()`.

### Issue #P1-07: Zod Route Param & Query Validation Middleware (`validateParams`, `validateQuery`)
- **Labels**: `phase-1`, `backend`, `validation`
- **File**: `server/src/middleware/validate.js`
- **Scope**: Middlewares validating path parameters (e.g. MongoDB ObjectId formats) and query strings.
- **Acceptance Criteria**:
  - Verifies ObjectId format using Zod string regex.
  - Passes parsed query filters to `req.query` with type coercion for numbers/booleans.

### Issue #P1-08: Mongoose Model: `User` with Role Enum & Unique Email Index
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/User.js`
- **Scope**: Define user authentication credentials and role assignments.
- **Acceptance Criteria**:
  - Schema: `name` (String, required), `email` (String, lowercase, required, unique index), `passwordHash` (String, required), `role` (enum: `student`, `recruiter`, `coordinator`, `admin`), `isActive` (Boolean, default true), timestamps.

### Issue #P1-09: Mongoose Model: `StudentProfile` with Placement & Academic Fields
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/StudentProfile.js`
- **Scope**: Maintain verified student academic parameters.
- **Acceptance Criteria**:
  - Schema: `userId` (unique ref `User`), `rollNumber` (String, uppercase, unique index), `branch` (String), `cgpa` (Number), `backlogs` (Number, default 0), `isDebarred` (Boolean, default false), `debarReason` (String), `placementStatus` (enum: `Unplaced`, `Placed`, default `Unplaced`), `acceptedOfferId` (ref `Offer`, default null), timestamps.

### Issue #P1-10: Mongoose Model: `RecruiterProfile` with Approval Status
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/RecruiterProfile.js`
- **Scope**: Track recruiter company affiliation and admin verification lifecycle.
- **Acceptance Criteria**:
  - Schema: `userId` (unique ref `User`), `companyName` (String), `designation` (String), `approvalStatus` (enum: `Pending`, `Approved`, `Rejected`, default `Pending`), `reviewedBy` (ref `User`), `reviewedAt` (Date), timestamps.

### Issue #P1-11: Mongoose Model: `Drive` with Compound Indexing
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/Drive.js`
- **Scope**: Recruitment drive definitions, eligibility thresholds, and logistics.
- **Acceptance Criteria**:
  - Schema: `recruiterId` (ref `User`), `companyName`, `roleTitle`, `ctc` (Number), `driveType` (enum: `Criteria`, `Open`), `minCgpa` (Number), `maxBacklogs` (Number), `allowedBranches` ([String]), `deadline` (Date), `logistics` (`venue`, `scheduleNotes`), `status` (enum: `Draft`, `Open`, `Closed`, `Published`, default `Draft`), timestamps.
  - Compound indexes on `{ status: 1, deadline: 1 }` and `{ recruiterId: 1 }`.

### Issue #P1-12: Mongoose Model: `Application` with Compound Unique Constraint
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/Application.js`
- **Scope**: Student application entries per drive with duplicate prevention.
- **Acceptance Criteria**:
  - Schema: `driveId` (ref `Drive`), `studentId` (ref `User`), `status` (enum: `Applied`, `Shortlisted`, `Selected`, `Rejected`, default `Applied`), `attendance` (enum: `Unmarked`, `Present`, `Absent`, default `Unmarked`), `wasAlreadyPlacedAtApply` (Boolean, default false), `isLocked` (Boolean, default false), timestamps.
  - Compound unique index on `{ driveId: 1, studentId: 1 }`.

### Issue #P1-13: Mongoose Model: `Offer` with State Machine
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/Offer.js`
- **Scope**: Formal job offers generated for selected candidates.
- **Acceptance Criteria**:
  - Schema: `driveId` (ref `Drive`), `applicationId` (unique ref `Application`), `studentId` (ref `User`), `status` (enum: `Pending`, `Accepted`, `Declined`, default `Pending`), `respondedAt` (Date), timestamps.
  - Index on `{ studentId: 1, status: 1 }`.

### Issue #P1-14: Mongoose Model: `CorrectionRequest` for Audit Governance
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/CorrectionRequest.js`
- **Scope**: Formal workflow correction tickets raised on locked applications.
- **Acceptance Criteria**:
  - Schema: `applicationId` (ref `Application`), `driveId` (ref `Drive`), `requestedBy` (ref `User`), `requesterRole` (String), `reason` (String, required), `status` (enum: `Pending`, `Unlocked`, `Rejected`, default `Pending`), `reviewedBy` (ref `User`), `reviewedAt` (Date), `resolvedAt` (Date), timestamps.

### Issue #P1-15: Mongoose Model: `Notification` Channel
- **Labels**: `phase-1`, `database`, `models`
- **File**: `server/src/models/Notification.js`
- **Scope**: User notification alerts for drive updates, results, and offers.
- **Acceptance Criteria**:
  - Schema: `userId` (ref `User`), `title` (String), `message` (String), `isRead` (Boolean, default false), `relatedEntityType` (String), `relatedEntityId` (ObjectId), timestamps.
  - Compound index on `{ userId: 1, isRead: 1, createdAt: -1 }`.

### Issue #P1-16: Mongoose Model: `AuditLog` Schema-Level Immutability Hooks
- **Labels**: `phase-1`, `database`, `security`
- **File**: `server/src/models/AuditLog.js`
- **Scope**: Enforce append-only immutable audit trail.
- **Acceptance Criteria**:
  - Schema: `actorId` (ref `User`), `actorRole` (String), `action` (String), `entityType` (String), `entityId` (ObjectId), `metadata` (Mixed), `createdAt` (Date, default Date.now).
  - Pre-hooks on `updateOne`, `findOneAndUpdate`, `updateMany`, `deleteOne`, `deleteMany` throw explicit error preventing any record modification or deletion.
  - Index on `{ entityType: 1, entityId: 1, createdAt: -1 }`.

### Issue #P1-17: Authentication Controller: Student & Recruiter Transactional Registration
- **Labels**: `phase-1`, `backend`, `auth`, `transactions`
- **File**: `server/src/controllers/authController.js`
- **Scope**: Atomic user and profile creation inside a single MongoDB transaction session.
- **Acceptance Criteria**:
  - `POST /api/auth/register` creates `User` + `StudentProfile` for student, or `User` + `RecruiterProfile` for recruiter.
  - Hashes passwords with `bcryptjs` (min 10 salt rounds).
  - Aborts transaction and rolls back if profile creation fails.

### Issue #P1-18: Authentication Controller: Login, Logout & Session Verification (`/me`)
- **Labels**: `phase-1`, `backend`, `auth`
- **File**: `server/src/controllers/authController.js`
- **Scope**: Issues and verifies JSON Web Tokens.
- **Acceptance Criteria**:
  - `POST /api/auth/login`: Validates credentials, checks `isActive === true`, issues signed JWT with `userId` and `role`.
  - `POST /api/auth/logout`: Clears cookie or client session token.
  - `GET /api/auth/me`: Returns current authenticated user and populated profile.

### Issue #P1-19: Server-Side RBAC Middleware (`authenticate` & `authorizeRoles`)
- **Labels**: `phase-1`, `backend`, `security`
- **File**: `server/src/middleware/auth.js`
- **Scope**: Protects routes using JWT verification and role enforcement.
- **Acceptance Criteria**:
  - `authenticate`: Validates `Authorization: Bearer <token>` header, sets `req.user`. Throws `UnauthorizedError` (401) on missing/invalid token.
  - `authorizeRoles(...roles)`: Verifies `roles.includes(req.user.role)`. Throws `ForbiddenError` (403) on mismatch.

### Issue #P1-20: Idempotent Database Seed Script
- **Labels**: `phase-1`, `database`, `seed`
- **File**: `server/src/seed.js`
- **Scope**: Auto-provisions master Administrator and initial Coordinator accounts.
- **Acceptance Criteria**:
  - Checks if admin and coordinator accounts exist before inserting.
  - Generates initial `AuditLog` entry documenting system bootstrap.

### Issue #P1-21: Phase 1 Vitest Test Suite (Auth, RBAC & Immutability)
- **Labels**: `phase-1`, `testing`
- **File**: `server/tests/phase1.test.js`
- **Scope**: Integration tests with `mongodb-memory-server` and `supertest`.
- **Acceptance Criteria**:
  - Tests user registration and login.
  - Tests 400 for malformed Zod request bodies.
  - Tests 401 unauthenticated and 403 forbidden role access.
  - Tests that error handler never leaks stack traces.
  - Tests that calling update or delete on `AuditLog` throws a fatal error.

---

## Phase 2: Recruiter Onboarding & Drive Lifecycle Management

### Issue #P2-01: Admin Recruiter Listing Query Endpoint
- **Labels**: `phase-2`, `backend`, `admin`
- **File**: `server/src/controllers/adminController.js`
- **Scope**: Implement `GET /api/admin/recruiters` filterable by `approvalStatus`.
- **Acceptance Criteria**:
  - Supports query parameter `?approvalStatus=Pending|Approved|Rejected`.
  - Populates user account details (`name`, `email`).
  - Restricted strictly to `admin` role.

### Issue #P2-02: Admin Recruiter Onboarding Review Endpoint
- **Labels**: `phase-2`, `backend`, `admin`, `transactions`
- **File**: `server/src/controllers/adminController.js`
- **Scope**: Implement `PATCH /api/admin/recruiters/:recruiterProfileId/review`.
- **Acceptance Criteria**:
  - Accepts Zod-validated body `{ decision: 'Approved' | 'Rejected' }`.
  - Uses conditional query `{ _id, approvalStatus: 'Pending' }` inside a transaction.
  - Inserts an `AuditLog` entry in the same transaction.

### Issue #P2-03: Concurrency Guard on Recruiter Review
- **Labels**: `phase-2`, `backend`, `concurrency`
- **File**: `server/src/controllers/adminController.js`
- **Scope**: Prevent race conditions when two admins review the same recruiter simultaneously.
- **Acceptance Criteria**:
  - Fails with `409 Conflict` if recruiter profile is no longer in `Pending` status.

### Issue #P2-04: Enforce 403 Forbidden for Non-Admins on Recruiter Approval
- **Labels**: `phase-2`, `backend`, `security`, `rbac`
- **File**: `server/src/routes/adminRoutes.js`
- **Scope**: Restrict recruiter review endpoints to `admin` role exclusively.
- **Acceptance Criteria**:
  - Requests from `coordinator`, `recruiter`, or `student` return `403 Forbidden`.

### Issue #P2-05: Recruiter Drive Creation Approval Gate Middleware
- **Labels**: `phase-2`, `backend`, `recruiter`, `security`
- **File**: `server/src/middleware/recruiterApprovalGuard.js`
- **Scope**: Verify that recruiter account has been approved by admin before creating drives.
- **Acceptance Criteria**:
  - Queries `RecruiterProfile` for authenticated recruiter.
  - Returns `403 Forbidden` with `"Your recruiter account is pending administrator approval"` if status is `Pending` or `Rejected`.

### Issue #P2-06: Zod Schema for Placement Drive Creation
- **Labels**: `phase-2`, `backend`, `validation`
- **File**: `server/src/validators/driveValidator.js`
- **Scope**: Validate drive creation parameters.
- **Acceptance Criteria**:
  - `roleTitle`: string (min 3 chars).
  - `ctc`: number (greater than 0).
  - `driveType`: enum `Criteria` or `Open`.
  - `minCgpa`: number between 0 and 10.
  - `maxBacklogs`: integer >= 0.
  - `allowedBranches`: array of non-empty strings.
  - `deadline`: valid date strictly in the future.

### Issue #P2-07: Recruiter Drive Creation Controller
- **Labels**: `phase-2`, `backend`, `recruiter`, `drives`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Implement `POST /api/drives` for approved recruiters.
- **Acceptance Criteria**:
  - Initializes drive in `Draft` status.
  - Sets `recruiterId = req.user.id` and copies `companyName` from profile.
  - Creates an `AuditLog` entry in a transaction.

### Issue #P2-08: Recruiter Drive Ownership Verification Middleware
- **Labels**: `phase-2`, `backend`, `security`
- **File**: `server/src/middleware/ownership.js`
- **Scope**: Ensure recruiters can only access and modify their own drives.
- **Acceptance Criteria**:
  - Compares `drive.recruiterId.toString()` with `req.user.id`.
  - Returns `403 Forbidden` if ownership check fails.

### Issue #P2-09: Drive Content Update API (`PATCH /api/drives/:driveId`)
- **Labels**: `phase-2`, `backend`, `recruiter`, `drives`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Allow updating drive metadata while in `Draft` status.
- **Acceptance Criteria**:
  - Rejects updates if drive is already `Open` or `Published` with `400 Bad Request` or `409 Conflict`.
  - Writes an `AuditLog` entry for updates.

### Issue #P2-10: Drive Status Transition: `Draft` to `Open`
- **Labels**: `phase-2`, `backend`, `drives`, `transactions`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Open drive for student applications.
- **Acceptance Criteria**:
  - Verifies deadline is still in the future.
  - Atomic update `{ _id: driveId, status: 'Draft' }` to `Open`.
  - Emits an `AuditLog` entry in a transaction.

### Issue #P2-11: Drive Status Transition: `Open` to `Closed`
- **Labels**: `phase-2`, `backend`, `drives`, `transactions`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Close drive to prevent new applications.
- **Acceptance Criteria**:
  - Atomic update `{ _id: driveId, status: 'Open' }` to `Closed`.
  - Emits an `AuditLog` entry in a transaction.

### Issue #P2-12: Reject Invalid Drive Status Transitions
- **Labels**: `phase-2`, `backend`, `security`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Prevent illegal state reversions (e.g., `Closed` -> `Draft`).
- **Acceptance Criteria**:
  - Returns `409 Conflict` on invalid transitions.

### Issue #P2-13: Scoped Drive Listing Endpoint by User Role
- **Labels**: `phase-2`, `backend`, `drives`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Implement `GET /api/drives` with role-based scoping.
- **Acceptance Criteria**:
  - `recruiter`: Receives only drives where `recruiterId === req.user.id`.
  - `student`: Receives drives with status `Open` or `Published`.
  - `coordinator` and `admin`: Receive all drives.

### Issue #P2-14: Phase 2 Vitest Test Suite (Onboarding & Drive Lifecycle)
- **Labels**: `phase-2`, `testing`
- **File**: `server/tests/phase2.test.js`
- **Scope**: Integration tests for Phase 2 workflows.
- **Acceptance Criteria**:
  - Admin approves recruiter; Coordinator gets 403 on approval.
  - Unapproved recruiter gets 403 on drive creation.
  - Recruiter creates, edits, and transitions drive `Draft` -> `Open` -> `Closed`.
  - Recruiter A cannot edit Recruiter B's drive (403).
  - Invalid status transition returns 409/400.

---

## Phase 3: Real-Time Eligibility Engine & Application Submission

### Issue #P3-01: Eligibility Engine: Step 1 (Drive Status & Deadline Evaluation)
- **Labels**: `phase-3`, `backend`, `service`, `eligibility`
- **File**: `server/src/services/eligibilityService.js`
- **Scope**: Evaluate drive availability before evaluating student attributes.
- **Acceptance Criteria**:
  - If `drive.status !== 'Open'`, returns `{ eligible: false, reason: "Drive is not currently open for applications" }`.
  - If `now >= new Date(drive.deadline)`, returns `{ eligible: false, reason: "Application deadline has passed" }`.

### Issue #P3-02: Eligibility Engine: Step 2 (Institutional Debarment Evaluation)
- **Labels**: `phase-3`, `backend`, `service`, `eligibility`
- **Scope**: Evaluate student disciplinary debarment.
- **Acceptance Criteria**:
  - If `studentProfile.isDebarred === true`, returns `{ eligible: false, reason: "Student is debarred: " + studentProfile.debarReason }`.

### Issue #P3-03: Eligibility Engine: Step 3 (Criteria vs Open Drive Placed Policy)
- **Labels**: `phase-3`, `backend`, `service`, `eligibility`
- **Scope**: Enforce placement lock policy across drive types.
- **Acceptance Criteria**:
  - If `drive.driveType === 'Criteria'` and `studentProfile.placementStatus === 'Placed'`, returns `{ eligible: false, reason: "Placed students cannot apply to Criteria-type drives" }`.
  - If `drive.driveType === 'Open'`, placed students pass this step.

### Issue #P3-04: Eligibility Engine: Step 4 (Company Academic Criteria Evaluation)
- **Labels**: `phase-3`, `backend`, `service`, `eligibility`
- **Scope**: Evaluate CGPA, backlogs, and branch eligibility.
- **Acceptance Criteria**:
  - If `studentProfile.cgpa < drive.minCgpa`, returns `{ eligible: false, reason: "Minimum CGPA requirement not met" }`.
  - If `studentProfile.backlogs > drive.maxBacklogs`, returns `{ eligible: false, reason: "Maximum backlog threshold exceeded" }`.
  - If `!drive.allowedBranches.includes(studentProfile.branch)`, returns `{ eligible: false, reason: "Branch is not eligible for this drive" }`.

### Issue #P3-05: Strict Evaluation Precedence Enforcement in Eligibility Engine
- **Labels**: `phase-3`, `backend`, `service`, `eligibility`
- **Scope**: Guarantee strict 1 -> 2 -> 3 -> 4 check order and immediate return on first failure.
- **Acceptance Criteria**:
  - A student who is debarred and placed fails on debarment.
  - A placed student with low CGPA on a Criteria drive fails on placed lock.

### Issue #P3-06: Student Drive Eligibility Inspection Endpoint
- **Labels**: `phase-3`, `backend`, `student`, `drives`
- **File**: `server/src/controllers/driveController.js`
- **Scope**: Implement `GET /api/drives/:driveId/eligibility` restricted to `student`.
- **Acceptance Criteria**:
  - Calls `evaluateEligibility` and returns `{ eligible: boolean, reason?: string }`.

### Issue #P3-07: Student Application Submission Controller
- **Labels**: `phase-3`, `backend`, `student`, `applications`, `transactions`
- **File**: `server/src/controllers/applicationController.js`
- **Scope**: Implement `POST /api/drives/:driveId/apply` restricted to `student`.
- **Acceptance Criteria**:
  - Executes `evaluateEligibility`; returns `400` or `403` with refusal reason if ineligible.
  - Captures `wasAlreadyPlacedAtApply = (studentProfile.placementStatus === 'Placed')`.
  - Creates `Application` and `AuditLog` inside a transaction.

### Issue #P3-08: Duplicate Application Prevention & 409 Handling
- **Labels**: `phase-3`, `backend`, `applications`
- **File**: `server/src/controllers/applicationController.js`
- **Scope**: Handle duplicate application attempts cleanly.
- **Acceptance Criteria**:
  - Catches duplicate key code 11000 from `{ driveId: 1, studentId: 1 }` and returns `409 Conflict` with `"You have already applied to this drive"`.

### Issue #P3-09: Recruiter Drive Applicant Roster Query
- **Labels**: `phase-3`, `backend`, `recruiter`, `applications`
- **File**: `server/src/controllers/applicationController.js`
- **Scope**: Implement `GET /api/drives/:driveId/applications` for drive owner, coordinator, and admin.
- **Acceptance Criteria**:
  - Injects `alreadyPlaced: true` if `wasAlreadyPlacedAtApply === true` or `studentProfile.placementStatus === 'Placed'`.
  - Populates student name, roll number, branch, and CGPA.

### Issue #P3-10: Authorization Guard on Applicant Roster
- **Labels**: `phase-3`, `backend`, `security`
- **File**: `server/src/middleware/applicantGuard.js`
- **Scope**: Prevent unauthorized access to applicant rosters.
- **Acceptance Criteria**:
  - Returns `403 Forbidden` if student or non-owning recruiter attempts access.

### Issue #P3-11: Phase 3 Vitest Test Suite (Eligibility & Applications)
- **Labels**: `phase-3`, `testing`
- **File**: `server/tests/phase3.test.js`
- **Scope**: Integration tests for eligibility precedence and application submissions.
- **Acceptance Criteria**:
  - Debarred placed student fails on debarment first.
  - Placed student blocked on Criteria drive, allowed on Open drive.
  - Open drive applicant roster displays `alreadyPlaced: true`.
  - Duplicate application returns 409.
  - Non-student role gets 403 trying to apply.

---

## Phase 4: Coordinator Logistics & Live Attendance

### Issue #P4-01: Zod Schema for Coordinator Logistics Updates
- **Labels**: `phase-4`, `backend`, `validation`
- **File**: `server/src/validators/coordinatorValidator.js`
- **Scope**: Validate venue and schedule notes fields.
- **Acceptance Criteria**:
  - Schema accepts `{ venue: string, scheduleNotes: string }`.
  - Uses `.strict()` to reject unauthorized fields.

### Issue #P4-02: Coordinator Drive Logistics Update Controller
- **Labels**: `phase-4`, `backend`, `coordinator`, `drives`
- **File**: `server/src/controllers/coordinatorController.js`
- **Scope**: Implement `PATCH /api/drives/:driveId/logistics` restricted strictly to `coordinator`.
- **Acceptance Criteria**:
  - Updates `drive.logistics` and writes an `AuditLog` entry inside a transaction.

### Issue #P4-03: Zod Schema for Student Attendance Marking
- **Labels**: `phase-4`, `backend`, `validation`
- **File**: `server/src/validators/coordinatorValidator.js`
- **Scope**: Validate attendance marking inputs.
- **Acceptance Criteria**:
  - Schema accepts `{ attendance: 'Present' | 'Absent' }`.

### Issue #P4-04: Coordinator Candidate Attendance Marking Controller
- **Labels**: `phase-4`, `backend`, `coordinator`, `attendance`
- **File**: `server/src/controllers/coordinatorController.js`
- **Scope**: Implement `PATCH /api/drives/:driveId/applications/:applicationId/attendance` restricted to `coordinator`.
- **Acceptance Criteria**:
  - Updates candidate attendance to `Present` or `Absent`.
  - Writes an `AuditLog` entry inside a transaction.

### Issue #P4-05: Attendance Guard: Locked Application Enforcement
- **Labels**: `phase-4`, `backend`, `security`
- **File**: `server/src/controllers/coordinatorController.js`
- **Scope**: Disallow marking attendance on locked applications.
- **Acceptance Criteria**:
  - Conditional update filter `{ _id: applicationId, isLocked: false }`.
  - Returns `409 Conflict` if application is locked.

### Issue #P4-06: Attendance Guard: Published Drive Enforcement
- **Labels**: `phase-4`, `backend`, `security`
- **File**: `server/src/controllers/coordinatorController.js`
- **Scope**: Disallow marking attendance on published drives.
- **Acceptance Criteria**:
  - Verifies `drive.status !== 'Published'`; returns `409 Conflict` if drive is published.

### Issue #P4-07: Coordinator Boundary Guardrail: Block Selection Outcomes
- **Labels**: `phase-4`, `backend`, `security`, `rbac`
- **File**: `server/src/routes/applicationRoutes.js`
- **Scope**: Enforce that coordinators cannot modify candidate selection statuses.
- **Acceptance Criteria**:
  - Status progression endpoints return `403 Forbidden` if invoked by `coordinator`.

### Issue #P4-08: Coordinator Boundary Guardrail: Block Result Publishing
- **Labels**: `phase-4`, `backend`, `security`, `rbac`
- **File**: `server/src/routes/driveRoutes.js`
- **Scope**: Enforce that coordinators cannot publish drive results.
- **Acceptance Criteria**:
  - `/publish-results` route returns `403 Forbidden` if invoked by `coordinator`.

### Issue #P4-09: Recruiter & Student Attendance Guardrail
- **Labels**: `phase-4`, `backend`, `security`, `rbac`
- **File**: `server/src/routes/coordinatorRoutes.js`
- **Scope**: Ensure only coordinators can mark attendance.
- **Acceptance Criteria**:
  - Recruiter and student requests to attendance routes return `403 Forbidden`.

### Issue #P4-10: Phase 4 Vitest Test Suite (Logistics & Attendance)
- **Labels**: `phase-4`, `testing`
- **File**: `server/tests/phase4.test.js`
- **Scope**: Integration tests for coordinator operations and role boundaries.
- **Acceptance Criteria**:
  - Coordinator updates logistics and marks attendance (`Present`/`Absent`).
  - Recruiter and student get 403 on attendance routes.
  - Coordinator gets 409 on locked/published application attendance.
  - Coordinator gets 403 trying to alter selection status.

---

## Phase 5: Recruiter Shortlisting, Result Publishing & Hard Locking

### Issue #P5-01: Zod Schema for Recruiter Candidate Status Progression
- **Labels**: `phase-5`, `backend`, `validation`
- **File**: `server/src/validators/recruiterValidator.js`
- **Scope**: Validate candidate selection round updates.
- **Acceptance Criteria**:
  - Accepts `{ status: 'Shortlisted' | 'Selected' | 'Rejected' }`.

### Issue #P5-02: Recruiter Candidate Status Progression Controller
- **Labels**: `phase-5`, `backend`, `recruiter`, `applications`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Implement `PATCH /api/drives/:driveId/applications/:applicationId/status` restricted to owning recruiter.
- **Acceptance Criteria**:
  - Conditional filter `{ _id: applicationId, driveId, isLocked: false }`.
  - Updates status and writes an `AuditLog` entry.

### Issue #P5-03: Guard Candidate Status Updates by Recruiter Ownership
- **Labels**: `phase-5`, `backend`, `security`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Verify `drive.recruiterId.toString() === req.user.id`.
- **Acceptance Criteria**:
  - Returns `403 Forbidden` if non-owning recruiter attempts status change.

### Issue #P5-04: Drive Result Publishing: Atomic Status Transition
- **Labels**: `phase-5`, `backend`, `recruiter`, `transactions`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Transition drive status to `Published` inside a transaction.
- **Acceptance Criteria**:
  - Conditional update `{ _id: driveId, recruiterId: req.user.id, status: { $in: ['Open', 'Closed'] } }` to `Published`.
  - Fails with `409 Conflict` if already published.

### Issue #P5-05: Drive Result Publishing: Bulk Application Hard-Locking
- **Labels**: `phase-5`, `backend`, `transactions`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Lock all applications and resolve pending decisions inside publication transaction.
- **Acceptance Criteria**:
  - Sets `isLocked: true` on all applications of the drive.
  - Converts any remaining `Applied` or `Shortlisted` candidates to `Rejected`.

### Issue #P5-06: Drive Result Publishing: Automatic Offer Generation
- **Labels**: `phase-5`, `backend`, `transactions`, `offers`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Create `Offer` records for all `Selected` candidates inside publication transaction.
- **Acceptance Criteria**:
  - Inserts `Offer` document with `status: 'Pending'` for each `Selected` candidate.

### Issue #P5-07: Drive Result Publishing: Applicant Notification Dispatch
- **Labels**: `phase-5`, `backend`, `notifications`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Notify all applicants of published drive results inside publication transaction.
- **Acceptance Criteria**:
  - Creates `Notification` records for each applicant informing them of result publication.

### Issue #P5-08: Drive Result Publishing: Master Audit Log Recording
- **Labels**: `phase-5`, `backend`, `audit`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Record audit log entry detailing publication metrics inside transaction.
- **Acceptance Criteria**:
  - Inserts `AuditLog` entry with action `"PUBLISH_RESULTS"` and metadata containing total selected and rejected counts.

### Issue #P5-09: Hard-Lock Middleware Guardrail for Applications
- **Labels**: `phase-5`, `backend`, `security`
- **File**: `server/src/middleware/lockGuard.js`
- **Scope**: Reject any direct modification to locked applications across all roles.
- **Acceptance Criteria**:
  - Returns `409 Conflict` if `isLocked === true`.

### Issue #P5-10: Hard-Lock Middleware Guardrail for Drives
- **Labels**: `phase-5`, `backend`, `security`
- **File**: `server/src/middleware/lockGuard.js`
- **Scope**: Reject modifications to drives with status `Published`.
- **Acceptance Criteria**:
  - Returns `409 Conflict` if `drive.status === 'Published'`.

### Issue #P5-11: Phase 5 Vitest Test Suite (Shortlisting, Publishing & Hard-Lock)
- **Labels**: `phase-5`, `testing`
- **File**: `server/tests/phase5.test.js`
- **Scope**: Integration tests for candidate progression and result publication.
- **Acceptance Criteria**:
  - Owning recruiter shortlists and selects candidates.
  - Result publication locks all applications, creates offers, and creates notifications.
  - Concurrency test: Simultaneous double-publish requests confirm only one succeeds.
  - Post-publish edits return 409.
  - Coordinator and non-owning recruiter get 403 on status progression and publishing.

---

## Phase 6: Student Offer Management & Placement Reconciliation

### Issue #P6-01: Student Offer Retrieval Endpoint
- **Labels**: `phase-6`, `backend`, `student`, `offers`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Implement `GET /api/student/offers` for logged-in students.
- **Acceptance Criteria**:
  - Returns all offers where `studentId === req.user.id`.
  - Populates drive details (`companyName`, `roleTitle`, `ctc`).

### Issue #P6-02: Offer Ownership Verification Guard
- **Labels**: `phase-6`, `backend`, `security`
- **File**: `server/src/middleware/offerGuard.js`
- **Scope**: Verify that the student owns the target offer before accepting or declining.
- **Acceptance Criteria**:
  - Returns `403 Forbidden` or `404 Not Found` on ownership mismatch.

### Issue #P6-03: Atomic Offer Acceptance Controller
- **Labels**: `phase-6`, `backend`, `student`, `transactions`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Implement `POST /api/student/offers/:offerId/accept`.
- **Acceptance Criteria**:
  - Conditional update `{ _id: offerId, studentId: req.user.id, status: 'Pending' }` to `Accepted`.
  - Sets `respondedAt = new Date()`.

### Issue #P6-04: Student Profile Update on Offer Acceptance
- **Labels**: `phase-6`, `backend`, `transactions`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Update student placement status inside offer acceptance transaction.
- **Acceptance Criteria**:
  - Sets `placementStatus = 'Placed'` and `acceptedOfferId = offerId`.

### Issue #P6-05: Recruiter & Coordinator Notifications on Offer Acceptance
- **Labels**: `phase-6`, `backend`, `notifications`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Notify stakeholders inside offer acceptance transaction.
- **Acceptance Criteria**:
  - Creates `Notification` records for owning recruiter and coordinators.

### Issue #P6-06: Atomic Offer Decline Controller
- **Labels**: `phase-6`, `backend`, `student`, `transactions`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Implement `POST /api/student/offers/:offerId/decline`.
- **Acceptance Criteria**:
  - Conditional update target `Offer` to `Declined` and set `respondedAt = new Date()`.

### Issue #P6-07: Placement Status Reversion Check on Offer Decline
- **Labels**: `phase-6`, `backend`, `transactions`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Revert student placement status if no active accepted offers remain.
- **Acceptance Criteria**:
  - Queries remaining active `Accepted` offers for student.
  - If count is zero, updates `StudentProfile` to `placementStatus = 'Unplaced'` and `acceptedOfferId = null`.

### Issue #P6-08: Immediate Eligibility Restoration on Reversion to Unplaced
- **Labels**: `phase-6`, `backend`, `service`, `eligibility`
- **File**: `server/src/services/eligibilityService.js`
- **Scope**: Verify that a reverted student immediately qualifies for Criteria drives.
- **Acceptance Criteria**:
  - Eligibility engine check on a Criteria drive returns `eligible: true`.

### Issue #P6-09: Stakeholder Notifications on Offer Decline
- **Labels**: `phase-6`, `backend`, `notifications`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Notify recruiter and coordinators of offer decline inside transaction.
- **Acceptance Criteria**:
  - Creates `Notification` records for recruiter and coordinators.

### Issue #P6-10: Audit Log Recording for Offer Events
- **Labels**: `phase-6`, `backend`, `audit`
- **File**: `server/src/controllers/studentController.js`
- **Scope**: Log audit entries for offer acceptance, decline, and placement reversions.
- **Acceptance Criteria**:
  - Writes audit logs with actions `"OFFER_ACCEPTED"`, `"OFFER_DECLINED"`, and `"PLACEMENT_REVERTED"`.

### Issue #P6-11: Phase 6 Vitest Test Suite (Offer Decisions & Reversals)
- **Labels**: `phase-6`, `testing`
- **File**: `server/tests/phase6.test.js`
- **Scope**: Integration tests for offer acceptance, decline, and placement status reconciliation.
- **Acceptance Criteria**:
  - Student accepts offer -> becomes `Placed`.
  - Student holding 2 offers accepts A, declines B -> remains `Placed`.
  - Student declines accepted offer with no remaining offers -> reverts to `Unplaced`.
  - Reverted student passes Criteria drive eligibility check.
  - Cross-student offer tampering returns 403/404.

---

## Phase 7: Result Correction Governance & Strict Admin Unlock Gate

### Issue #P7-01: Zod Schema for Correction Request Submission
- **Labels**: `phase-7`, `backend`, `validation`
- **File**: `server/src/validators/correctionValidator.js`
- **Scope**: Validate correction request payload.
- **Acceptance Criteria**:
  - Requires non-empty `reason` string (min 10 characters).
  - Uses `.strict()` to reject unexpected fields.

### Issue #P7-02: Correction Request Submission Controller
- **Labels**: `phase-7`, `backend`, `corrections`
- **File**: `server/src/controllers/correctionController.js`
- **Scope**: Implement `POST /api/corrections`.
- **Acceptance Criteria**:
  - Authorizes applicant (`student`), drive owner (`recruiter`), or `coordinator`.
  - Verifies `application.isLocked === true`.
  - Creates `CorrectionRequest` in `Pending` status and writes an `AuditLog` entry.

### Issue #P7-03: Duplicate Open Correction Request Prevention
- **Labels**: `phase-7`, `backend`, `security`
- **File**: `server/src/controllers/correctionController.js`
- **Scope**: Prevent concurrent open correction requests on the same application.
- **Acceptance Criteria**:
  - Returns `409 Conflict` if an existing request has status `Pending` or `Unlocked`.

### Issue #P7-04: Admin Correction Request Query Endpoint
- **Labels**: `phase-7`, `backend`, `admin`
- **File**: `server/src/controllers/adminController.js`
- **Scope**: Implement `GET /api/admin/corrections` restricted to `admin`.
- **Acceptance Criteria**:
  - Returns all correction requests with populated applicant, drive, and requester details.

### Issue #P7-05: Strict Zod Schema for Admin Correction Review
- **Labels**: `phase-7`, `backend`, `validation`, `security`
- **File**: `server/src/validators/adminValidator.js`
- **Scope**: Ensure Admin payload contains ONLY `{ decision: 'Unlocked' | 'Rejected' }`.
- **Acceptance Criteria**:
  - Uses `.strict()`; rejects any payload containing `outcome`, `status`, or candidate selection fields with `400 Bad Request`.

### Issue #P7-06: Admin Correction Review & Single-Application Unlock Controller
- **Labels**: `phase-7`, `backend`, `admin`, `transactions`
- **File**: `server/src/controllers/adminController.js`
- **Scope**: Implement `PATCH /api/admin/corrections/:id/review` restricted strictly to `admin`.
- **Acceptance Criteria**:
  - Updates `CorrectionRequest.status` to `decision` (`Unlocked` or `Rejected`).
  - If `decision === 'Unlocked'`, sets `isLocked: false` on ONLY that single target application.
  - Sibling applications in the drive remain locked (`isLocked: true`).
  - Writes an `AuditLog` entry and notifies the recruiter and applicant.

### Issue #P7-07: Zod Schema for Recruiter Re-Outcome Submission
- **Labels**: `phase-7`, `backend`, `validation`
- **File**: `server/src/validators/recruiterValidator.js`
- **Scope**: Validate recruiter re-outcome decision.
- **Acceptance Criteria**:
  - Accepts `{ outcome: 'Selected' | 'Rejected' }`.

### Issue #P7-08: Recruiter Re-Outcome & Automatic Re-Lock Controller
- **Labels**: `phase-7`, `backend`, `recruiter`, `transactions`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Implement `PATCH /api/drives/:driveId/applications/:applicationId/correct-outcome` restricted to owning recruiter.
- **Acceptance Criteria**:
  - Verifies an `Unlocked` correction request exists and `application.isLocked === false`.
  - Updates `Application.status` to `outcome` and immediately re-locks application (`isLocked: true`).
  - Sets `CorrectionRequest.status = 'Resolved'` with `resolvedAt = new Date()`.

### Issue #P7-09: Offer Reconciliation on Corrected Outcome
- **Labels**: `phase-7`, `backend`, `transactions`, `offers`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Reconcile offer and student placement status inside re-outcome transaction.
- **Acceptance Criteria**:
  - If changed `Rejected` ➔ `Selected`: Creates `Pending` `Offer`.
  - If changed `Selected` ➔ `Rejected`: Revokes/declines existing `Offer`; reverts student to `Unplaced` if that was their only active accepted offer.

### Issue #P7-10: Notifications & Audit Logging for Correction Resolution
- **Labels**: `phase-7`, `backend`, `audit`, `notifications`
- **File**: `server/src/controllers/recruiterController.js`
- **Scope**: Notify student, coordinator, and admin and write audit log inside transaction.
- **Acceptance Criteria**:
  - Creates notifications for affected parties and writes master `AuditLog` entry.

### Issue #P7-11: Phase 7 Vitest Test Suite (Correction Governance & Unlock Gate)
- **Labels**: `phase-7`, `testing`
- **File**: `server/tests/phase7.test.js`
- **Scope**: Integration tests for correction requests, admin unlock gate, and recruiter re-outcome.
- **Acceptance Criteria**:
  - Correction request requires written reason (400 if missing).
  - Admin cannot submit outcome fields (400).
  - Admin unlocks single application; sibling applications stay locked.
  - Recruiter updates outcome -> application automatically re-locks.
  - Offers and student placement status reconcile properly.
  - Non-owning recruiter gets 403 on re-outcome route.

---

## Phase 8: Institutional Frontend Architecture & Baseline Integration

### Issue #P8-01: Configure Tailwind CSS Institutional Design Tokens
- **Labels**: `phase-8`, `frontend`, `styling`
- **File**: `client/tailwind.config.js`, `client/src/index.css`
- **Scope**: Implement strict styling rules.
- **Acceptance Criteria**:
  - Inter font set as exclusive font family.
  - Sharp border radius tokens (`2px` to `4px`; zero pill-shaped buttons).
  - Crisp 1px borders, high-contrast surfaces.
  - Zero purple gradients, zero emojis, zero scroll/cursor animations.
  - Zero em dashes (`—`) anywhere in UI text.

### Issue #P8-02: Axios / Fetch API Client with Token Interceptor
- **Labels**: `phase-8`, `frontend`, `auth`
- **File**: `client/src/api/client.js`
- **Scope**: Centralized HTTP client.
- **Acceptance Criteria**:
  - Injects `Authorization: Bearer <token>` from local storage/cookie.
  - Intercepts 401 responses, clears session, and redirects to `/login`.

### Issue #P8-03: React Authentication Context & Session State
- **Labels**: `phase-8`, `frontend`, `auth`
- **File**: `client/src/context/AuthContext.jsx`
- **Scope**: Manages user authentication state and login/logout handlers.
- **Acceptance Criteria**:
  - Provides `user`, `role`, `login`, `logout`, and `loading` state to React tree.

### Issue #P8-04: Role-Based Protected Route Guard Component
- **Labels**: `phase-8`, `frontend`, `auth`
- **File**: `client/src/routes/ProtectedRoute.jsx`
- **Scope**: Guard routes against unauthenticated and unauthorized roles.
- **Acceptance Criteria**:
  - Redirects unauthenticated users to `/login`.
  - Renders institutional forbidden view if user role does not match allowed roles.

### Issue #P8-05: User Login View with Password Toggle & Form States
- **Labels**: `phase-8`, `frontend`, `auth`
- **File**: `client/src/pages/Login.jsx`
- **Scope**: Institutional login interface.
- **Acceptance Criteria**:
  - Form validation with inline error highlights.
  - Password visibility toggle icon.
  - Redirects user directly to their respective role portal upon successful login.

### Issue #P8-06: User Registration View with Role Toggles
- **Labels**: `phase-8`, `frontend`, `auth`
- **File**: `client/src/pages/Register.jsx`
- **Scope**: Student and recruiter registration interface.
- **Acceptance Criteria**:
  - Student form collects Roll Number, Branch, CGPA, Backlogs.
  - Recruiter form collects Company Name, Designation.
  - Displays validation feedback and form error states.

### Issue #P8-07: Student Portal: Academic Profile Summary Banner
- **Labels**: `phase-8`, `frontend`, `student`
- **File**: `client/src/components/student/ProfileSummary.jsx`
- **Scope**: Displays student credentials and placement status.
- **Acceptance Criteria**:
  - Displays Roll Number, Branch, CGPA, Backlogs, Placement Status (`Unplaced` / `Placed`).
  - Renders red institutional alert banner if student is debarred.

### Issue #P8-08: Student Portal: Active Drives Discovery View
- **Labels**: `phase-8`, `frontend`, `student`
- **File**: `client/src/pages/student/StudentDrives.jsx`
- **Scope**: Displays active drives with real-time eligibility evaluation.
- **Acceptance Criteria**:
  - Shows CTC, role title, company, deadline, and drive type (`Criteria` vs `Open`).
  - Displays eligibility pill: `Eligible` or exact refusal reason.
  - Disables Apply button if student is ineligible.

### Issue #P8-09: Student Portal: Application History Table
- **Labels**: `phase-8`, `frontend`, `student`
- **File**: `client/src/pages/student/StudentApplications.jsx`
- **Scope**: Displays application status pipeline and attendance.
- **Acceptance Criteria**:
  - Table columns: Company, Role, Status (`Applied`, `Shortlisted`, `Selected`, `Rejected`), Attendance (`Present`/`Absent`/`Unmarked`), Lock State.
  - Renders "Request Correction" button on locked applications.

### Issue #P8-10: Student Portal: Correction Request Modal Component
- **Labels**: `phase-8`, `frontend`, `student`, `corrections`
- **File**: `client/src/components/student/CorrectionModal.jsx`
- **Scope**: Modal to submit result correction requests.
- **Acceptance Criteria**:
  - Textarea for required written reason with character counter (min 10 chars).
  - Submit button with loading spinner and form error handling.

### Issue #P8-11: Student Portal: Placement Offers & Decision Action View
- **Labels**: `phase-8`, `frontend`, `student`, `offers`
- **File**: `client/src/pages/student/StudentOffers.jsx`
- **Scope**: Review, accept, or decline job offers.
- **Acceptance Criteria**:
  - Displays offer details: company, CTC, issued date.
  - Accept button triggers confirmation modal detailing single-offer lock rules.
  - Decline button triggers confirmation modal.

### Issue #P8-12: Recruiter Portal: Approval Status Banner
- **Labels**: `phase-8`, `frontend`, `recruiter`
- **File**: `client/src/components/recruiter/ApprovalBanner.jsx`
- **Scope**: Alert banner indicating recruiter onboarding status.
- **Acceptance Criteria**:
  - Displays alert if status is `Pending` or `Rejected` with drive creation disabled.

### Issue #P8-13: Recruiter Portal: Drive Creation & Management Interface
- **Labels**: `phase-8`, `frontend`, `recruiter`, `drives`
- **File**: `client/src/pages/recruiter/RecruiterDrives.jsx`
- **Scope**: Drive creation form and drive lifecycle management.
- **Acceptance Criteria**:
  - Form fields: Role title, CTC, Drive Type (`Criteria`/`Open`), branch checkboxes, CGPA, backlogs, deadline.
  - Drive list with status action buttons (`Draft` ➔ `Open` ➔ `Closed`).

### Issue #P8-14: Recruiter Portal: Drive Applicants Roster Table
- **Labels**: `phase-8`, `frontend`, `recruiter`, `applications`
- **File**: `client/src/pages/recruiter/DriveApplicants.jsx`
- **Scope**: Candidate evaluation roster.
- **Acceptance Criteria**:
  - Table of applicants showing `"Already placed"` badge for Open drive candidates.
  - Outcome dropdown selectors for unlocked applications (`Shortlisted`, `Selected`, `Rejected`).
  - "Publish Results" button opening a confirmation modal.

### Issue #P8-15: Recruiter Portal: Unlocked Correction Resolution Panel
- **Labels**: `phase-8`, `frontend`, `recruiter`, `corrections`
- **File**: `client/src/components/recruiter/CorrectionResolution.jsx`
- **Scope**: Re-outcome interface for approved correction requests.
- **Acceptance Criteria**:
  - Displays unlocked application with written justification reason.
  - Allows selecting revised outcome (`Selected` | `Rejected`) and submitting resolution.

### Issue #P8-16: Coordinator Portal: Drive Logistics Editor
- **Labels**: `phase-8`, `frontend`, `coordinator`, `drives`
- **File**: `client/src/pages/coordinator/CoordinatorLogistics.jsx`
- **Scope**: Update venue and schedule notes.
- **Acceptance Criteria**:
  - Input fields for venue location and schedule notes with submit action.

### Issue #P8-17: Coordinator Portal: Live Attendance Roster
- **Labels**: `phase-8`, `frontend`, `coordinator`, `attendance`
- **File**: `client/src/pages/coordinator/CoordinatorAttendance.jsx`
- **Scope**: On-ground student attendance marking.
- **Acceptance Criteria**:
  - Table of candidates with one-click `Present` and `Absent` buttons.
  - Candidate selection outcome controls are strictly absent.

### Issue #P8-18: Admin Portal: Recruiter Onboarding Review Queue
- **Labels**: `phase-8`, `frontend`, `admin`
- **File**: `client/src/pages/admin/RecruiterQueue.jsx`
- **Scope**: Verify pending recruiters.
- **Acceptance Criteria**:
  - Table displaying pending recruiters with `Approve` and `Reject` actions.

### Issue #P8-19: Admin Portal: Result Correction Unlock Queue
- **Labels**: `phase-8`, `frontend`, `admin`, `corrections`
- **File**: `client/src/pages/admin/CorrectionQueue.jsx`
- **Scope**: Review correction requests.
- **Acceptance Criteria**:
  - Table displaying applicant, drive, reason, and requester role.
  - Actions strictly limited to `Unlock` and `Reject` (zero candidate outcome selection controls).

### Issue #P8-20: Admin Portal: Student Debarment Governance Interface
- **Labels**: `phase-8`, `frontend`, `admin`
- **File**: `client/src/pages/admin/StudentDebarment.jsx`
- **Scope**: Manage institutional disciplinary holds.
- **Acceptance Criteria**:
  - Search students by roll number; toggle debarment status with mandatory written reason.

### Issue #P8-21: Admin Portal: Read-Only Audit Log Viewer Table
- **Labels**: `phase-8`, `frontend`, `admin`, `audit`
- **File**: `client/src/pages/admin/AuditLogs.jsx`
- **Scope**: Institutional audit trail inspection.
- **Acceptance Criteria**:
  - Table displaying timestamp, actor role, entity type, entity ID, and action keyword.
  - Expandable row showing formatted metadata JSON.

### Issue #P8-22: Mandatory 20-Component Baseline Integration
- **Labels**: `phase-8`, `frontend`, `components`
- **File**: `client/src/components/common/`
- **Scope**: Implement and integrate all 20 standard components:
  1. Dark mode toggle
  2. Simple cookie banner
  3. Site search
  4. Back to top button
  5. Mobile menu
  6. Loading skeleton animations
  7. Hover states
  8. Scroll progress bar
  9. Copy button (for job IDs, emails)
  10. Print stylesheet (`@media print`)
  11. Sticky header
  12. Skip to content accessible link
  13. Password visibility toggle
  14. UTM tracking parameter parser
  15. Form success state card
  16. Form error state alerts
  17. Confirmation modals
  18. Last updated timestamp
  19. Expandable FAQ accordion
  20. Floating contact support button
- **Acceptance Criteria**:
  - Every component implemented with Inter typography and 8px border-radius tokens.

### Issue #P8-23: Root `README.md` Finalization & Build Verification
- **Labels**: `phase-8`, `documentation`, `verification`
- **File**: `README.md`
- **Scope**: Final documentation complying strictly with capstone guidelines.
- **Acceptance Criteria**:
  - Line 1: A single clear sentence stating what problem CareerForge solves.
  - Sections: `## Features`, `## Tech Stack`, `## How to Install and Run`, `## Screenshots`.
  - All backend Vitest suites pass with 100% success (`npm test`).
  - Frontend builds with 0 errors and 0 warnings (`npm run build`).
