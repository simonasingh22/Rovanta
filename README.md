<p align="center">
  <img src="docs/rovanta-banner.svg" width="100%" alt="Rovanta — Plan confidently. Release reliably. MERN Release Management &amp; Readiness Platform.">
</p>

<p align="center">
  <kbd>React 19</kbd> &nbsp; <kbd>Express 4</kbd> &nbsp; <kbd>Node.js</kbd> &nbsp; <kbd>MongoDB</kbd> &nbsp; <kbd>14/14 backend tests passed</kbd>
</p>

<p align="center">
  <a href="#application-screenshots">Showcase</a> ·
  <a href="#release-readiness-analyzer">Readiness</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#installation-and-configuration">Setup</a> ·
  <a href="#local-and-demo-launch-instructions">Run the demo</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#testing-and-verification">Verification</a> ·
  <a href="#code0-ai-development-experience">Code0</a>
</p>

---

## Project Overview

Rovanta helps a release owner answer three questions before recording a production start. **Which build is moving? What has been verified? What still blocks it?** Each deployment brings together a project, version, environment, checklist and timestamped history.

> [!IMPORTANT]
> Rovanta records a **manual release process**. People perform the checks and enter their findings. Changing a status updates MongoDB. It does not run a pipeline, deploy code, probe infrastructure or execute a rollback.

Built for the Frigga Cloud Software Developer Intern assessment.

### Problem Statement

A release may pass code review, then receive a new commit just before rollout. A checklist in a chat thread can still show approval for the old build. Rovanta ties verification to the recorded release revision. Replacing the version, branch or commit clears the previous approval, and the API checks the current evidence before accepting a production start.

### Key Features

| Workspace | What you can do |
| --- | --- |
| **Dashboard** | Inspect deployment volume, success rate, environment distribution, the newest pending release and the latest five deployments. |
| **Projects** | Define supported environments and a default branch. Open the latest release or browse a project's full ledger. |
| **Deployments** | Find a version, branch or commit. Combine filters, change the order and page through results. |
| **Release details** | Record manual checks and notes, identify critical blockers, update status and inspect previous attempts. |

## Application Screenshots

The desktop examples use four fictional projects and 32 deployments. Mobile captures use a smaller sample. Some captures predate the workspace switcher. Select an image to inspect the full-size view.

### Release command center

![Dashboard with seven days of activity, three environments and a blocked production release](docs/screenshots/portfolio-dashboard.png)

**Reading this snapshot.** Of 32 releases, 22 succeeded and five failed. The other five were pending or running. The success rate is therefore **22 ÷ 27 = 81.5%**. The activity chart groups creation dates by local calendar day over seven days, using up to the latest 100 records.

<table>
  <tr>
    <th width="50%">Project directory</th>
    <th width="50%">Deployment ledger</th>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/portfolio-projects.png" alt="Four demo projects with supported environments and latest release status"><br>Compare branches, deployment targets and the most recent release for each project.</td>
    <td valign="top"><img src="docs/screenshots/portfolio-deployments.png" alt="Deployment records with version, status, branch, commit and creation date"><br>Trace a version to its source and environment, then open its status history.</td>
  </tr>
</table>

<details>
<summary><strong>Mobile views</strong> · Dashboard and deployment filters at 390 px</summary>

<table>
  <tr><th width="50%">Readiness and activity</th><th width="50%">Search and release records</th></tr>
  <tr>
    <td align="center" valign="top"><img width="260" src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard with the pending release above the activity chart"></td>
    <td align="center" valign="top"><img width="260" src="docs/screenshots/mobile-ledger.png" alt="Mobile ledger with project, environment and status filters above stacked releases"></td>
  </tr>
</table>

</details>

## Release Readiness Analyzer

Open a deployment, verify an item outside Rovanta, record any evidence in **Verification notes** and select **Save check**. The server recalculates the outcome after each save. In this example, **five of seven** checks are complete. Code review and rollback documentation still block production. Demo actor labels have been redacted.

![Production release at 71% with two critical checks outstanding, verification notes and a Pending history entry](docs/screenshots/release-readiness.png)

### What determines the outcome?

**Score = round(100 × completed checks ÷ total checks).** Every check has equal weight in the score. The server assigns criticality separately.

| Check | API item ID | Required for a production start |
| --- | --- | --- |
| Build verification | `build_verification` | Yes |
| Environment configuration | `env_config` | Yes |
| Database connectivity | `db_connectivity` | Yes |
| API health | `api_health` | Yes |
| Code review approval | `code_review` | Yes |
| Rollback plan documented | `rollback_plan` | Yes |
| Test execution | `test_execution` | No, still counts toward the score |

| Example | Score | Outcome | Production start |
| --- | ---: | --- | --- |
| Only the rollback plan is missing | 86% | **Blocked** | Rejected |
| Only test execution is missing | 86% | **At Risk** | Allowed |
| All seven checks are complete | 100% | **Ready** | Allowed |

The two 86% cases explain why the production gate inspects the critical items directly. The API also checks that the requested status transition is legal.

```mermaid
flowchart TD
    A["Save a manual check"] --> B["Recalculate score and outcome"]
    B --> C{"Any critical item incomplete?"}
    C -->|Yes| D["Blocked"]
    C -->|No| E{"All seven complete?"}
    E -->|Yes| F["Ready"]
    E -->|No| G["At Risk"]
    H["Valid transition to Running"] --> I{"Production?"}
    I -->|No| J["Record Running"]
    I -->|Yes| K{"All critical items verified for this revision?"}
    K -->|Yes| J
    K -->|No| L["HTTP 409 · Keep current status"]
    A -.->|Saved checklist| K
```

Development and staging show the same readiness outcomes as guidance. The production gate does not restrict their transitions.

## Deployment Lifecycle

Each new record starts in `pending`. Use the status endpoint for changes. A production retry from `failed` goes through the same gate as the first attempt.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Running : Start
    Pending --> Failed : Record failure
    Running --> Successful : Complete
    Running --> Failed : Record failure
    Successful --> Pending : Plan another attempt
    Failed --> Pending : Reset
    Failed --> Running : Retry
```

Each accepted change appends the status, time, actor and notes. A new attempt resets the current timing fields while retaining earlier history. Starting records `startedAt`. Success or failure records `completedAt`.

## Live and Demo Workspaces

| | Live Workspace | Demo Workspace |
| --- | --- | --- |
| Browser | [localhost:5173](http://localhost:5173) | [127.0.0.1:5174](http://127.0.0.1:5174) |
| Express API | Port 3000 by default | Port 3100 |
| MongoDB | Server-configured database | Local `rovanta_portfolio_demo` |
| Data | Your own records | Four fictional projects, eight releases each after seeding |

```mermaid
flowchart LR
    L["Live UI · 5173"] --> A["Live API · 3000"]
    A --> DB[("Configured live database")]
    D["Demo UI · 5174"] --> B["Demo API · 3100"]
    B --> SAMPLE[("rovanta_portfolio_demo")]
    L <-.->|Browser navigation| D
    S["Opt-in portfolio seed"] -->|Empty database only| SAMPLE
```

**Open Demo Workspace** and **Return to Live Workspace** check the destination's health, workspace label and connection state before navigating. Save drafts first. The switch opens another dashboard in the same tab. It never copies records or accepts a database name from the browser. Keep the live connection separate from both reserved sample databases.

## System Architecture

```mermaid
flowchart LR
    UI["React pages"] --> Fetch["Shared Fetch client"]
    Fetch -->|JSON over HTTP| Routes["Express routes and validation"]
    Routes --> Controllers["Controllers"]
    Controllers --> Services["Project, deployment and readiness services"]
    Services --> Models["Mongoose models"]
    Models <--> DB[("MongoDB")]
    Routes -->|Invalid input| Errors["Central error handler"]
    Controllers -->|Forwarded errors| Errors
    Errors -->|JSON error| Fetch
```

| Code path | Responsibility |
| --- | --- |
| [Client](client/src/) | Pages, forms, navigation and API state. [The Fetch hook](client/src/api.js) cancels outdated requests. |
| [Routes](server/routes/) and [middleware](server/middleware/) | Validate input and route requests to [controllers](server/controllers/). |
| [Services](server/services/) | Enforce lifecycle rules, update readiness and query dashboard statistics. |
| [Models](server/models/) | Define document fields, references, timestamps and indexes. |

## Database Design

```mermaid
erDiagram
    PROJECT ||--o{ DEPLOYMENT : groups
    DEPLOYMENT ||--|| RELEASE_READINESS : tracks
    PROJECT {
        ObjectId _id PK
        string name
        string defaultBranch
        array supportedEnvironments
    }
    DEPLOYMENT {
        ObjectId _id PK
        ObjectId project FK
        string version
        string environment
        string branch
        string commitHash
        string status
        number releaseRevision
        array statusHistory
    }
    RELEASE_READINESS {
        ObjectId _id PK
        ObjectId deployment FK
        number releaseRevision
        array checklist
        number readinessScore
        string readinessOutcome
        date evaluatedAt
    }
```

The diagram shows the intended relationships and selected fields. These are Mongoose references. The project service rejects deletion while deployments reference the project. A unique deployment reference allows one readiness report per release. The service initializes a missing report on demand. History entries and checklist items are embedded arrays. MongoDB persists saved changes across page reloads and application restarts.

## Technology Stack

| Layer | Tools |
| --- | --- |
| Browser | React 19, React Router 7, Vite 7, Lucide, CSS and Fetch |
| HTTP | Node.js, Express 4, express-validator, Helmet, CORS and Morgan |
| Persistence | MongoDB and Mongoose 8 |
| Verification | Jest, Supertest and separate browser sessions with Edge |

## Engineering Highlights

- **Release identity.** The [deployment service](server/services/deploymentService.js) increments a server-owned revision when the version, branch or commit changes. The [readiness service](server/services/releaseReadinessService.js) checks revisions on access and resets stale checks and notes. Editing release identity while running returns 409. Metadata edits alone preserve approval.
- **Backend enforcement.** The status service validates the transition first. For a production start, it checks each required item against the current checklist, even if an older stored outcome says Ready. A rejected request adds no history entry.
- **Draft preservation.** The [details page](client/src/Deployments.jsx) applies the updated report without remounting sibling forms. Stable check IDs keep unsaved text in place when another item is saved. Unsaved drafts do not survive navigation.
- **Query boundaries.** The API escapes literal search text, combines project, status and environment filters, validates sort fields and limits page size. The list and total count use the same filters.
- **Failure handling.** Field allowlists prevent general updates from setting protected state. Controllers forward errors to [one handler](server/middleware/errorHandler.js), which returns consistent JSON and hides unexpected exception details.

## API Reference

Use `http://localhost:3000/api` as the base URL and send JSON bodies with `Content-Type: application/json`. IDs are MongoDB ObjectId strings. Successful resource responses contain `success`, `message` and `data`. Errors contain `success: false` and `error`. Creation returns 201 and other successful operations return 200.

| Method | Relative path | Behavior |
| --- | --- | --- |
| GET | `/health` | Return server status, timestamp, workspace label and database connection state without a connection string. |
| GET | `/projects` | List projects, newest first. |
| POST | `/projects` | Create a project with a required name. |
| GET | `/projects/:id` | Read a project. |
| PUT | `/projects/:id` | Update one or more project fields. |
| DELETE | `/projects/:id` | Delete an unreferenced project. |
| GET | `/deployments` | Search, filter and paginate deployments. |
| POST | `/deployments` | Create a pending deployment and initialize readiness. |
| GET | `/deployments/stats` | Return totalProjects, totalDeployments, statusBreakdown and recentDeployments. |
| GET | `/deployments/:id` | Read details with project and history. |
| PUT | `/deployments/:id` | Edit permitted metadata. |
| POST | `/deployments/:id/status` | Send newStatus and optional changedBy and notes. |
| GET | `/release-readiness/:deploymentId` | Read or initialize the report. |
| POST | `/release-readiness/:deploymentId/checklist/:itemId` | Save completed (JSON boolean), verificationNotes (string), or both. |
| POST | `/release-readiness/:deploymentId/re-evaluate` | Recalculate from saved checks. |

<details>
<summary><strong>Request fields, filters and error responses</strong></summary>

**Project fields.** Supply `name` (up to 100 characters) and optionally `description`, `repositoryUrl` (HTTP or HTTPS without credentials), `defaultBranch` (defaults to `main`) and `supportedEnvironments` (a nonempty array of distinct values). The default includes `development`, `staging` and `production`.

**Deployment fields.** Creation requires `project` (project ID), a supported `environment`, `version` and `branch`. Updates accept only `version`, `branch`, `commitHash` (7–64 hexadecimal characters when supplied), `triggeredBy` and `notes`. Use the status endpoint for transitions. Changing version, branch or commit clears checks and notes. Those fields are locked while running. Project and environment cannot be reassigned.

**List query.** `GET /api/deployments?search=v1&environment=staging&status=pending&page=1&limit=10` combines case-insensitive literal search with filters. Add `projectId` to scope results. The ledger sorts by creation date. The API accepts sortBy values createdAt, version, status or environment and sortOrder values asc or desc. The default is newest first. Pages start at 1. The default limit is 10 and maximum is 100. Read rows from `data.data` and pagination from `data.pagination` (`page`, `limit`, `total`, `totalPages`).

**Errors.** Expect 400 for malformed JSON, invalid fields or malformed IDs, 404 for missing resources, 409 for conflicts such as illegal transitions or blocked production starts, 413 for bodies larger than 10 KB and 500 for unexpected server errors.

**Example production start** · `POST /api/deployments/:id/status`

```json
{
  "newStatus": "running",
  "notes": "Reviewed the production checklist."
}
```

If a critical check is incomplete, the API returns **409**. Save the missing verification before retrying the transition.

</details>

## Installation and Configuration

### Prerequisites

Use Node.js 22.12+ with npm (Node 24 was used in verification), a running MongoDB instance and two terminals. The locked Vite version also supports Node 20.19 through 20.x. The examples use PowerShell from the repository root. Local MongoDB normally listens on port 27017.

### Install and configure

```powershell
npm ci --prefix server
npm ci --prefix client
if (!(Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

On a new installation, edit the root `.env` and replace the template placeholders. Keep existing local settings if already configured. These values work for a local MongoDB instance without authentication.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/rovanta
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

| Variable | Where it applies | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Root `.env` | Required connection string including the database name. Keep it server-side. |
| `PORT` | Root `.env` | Express port, default 3000. Vite proxies `/api` to localhost on port 3000. |
| `NODE_ENV` | Root `.env` | Runtime environment, typically `development` locally. |
| `CORS_ORIGIN` | Root `.env` | Allowed browser origin, default `http://localhost:5173`. Match the actual frontend origin. |
| `VITE_API_URL` | Optional `client/.env.local` | Public API base, default `/api`. For a different API port use a full URL ending in `/api` without a trailing slash. |
| `SAMPLE_MONGO_PORT` | Optional shell variable | Local MongoDB port used by the sample script, default 27017. |

Shell variables take precedence over the server's root file. Restart the affected process after changes. Vite variables are bundled into the browser application. Never place credentials in them, verification notes or repository URLs. Local environment files are ignored and `.env.example` is the shareable template.

## Local and Demo Launch Instructions

### Live Workspace

In terminal 1, start Express with automatic restart on server edits.

```powershell
npm run dev --prefix server
```

In terminal 2, start Vite.

```powershell
npm run dev --prefix client
```

Open [Rovanta](http://localhost:5173) and check [API health](http://localhost:3000/api/health). If Vite selects a different port, use the URL it prints. The API starts listening after MongoDB connects. If it fails to start, check the MongoDB service, connection string and port availability.

### Open the Offline Demo Workspace alongside live

Rovanta includes a bundled, read-only demo workspace with deterministic sample data. It runs independently of the backend and MongoDB, making it suitable for recruiter reviews.

Keep the live workspace running if you want to switch between both workspaces. Open a third PowerShell terminal at the repository root.

```powershell
$env:VITE_DEMO_MODE = 'true'
npm run dev --prefix client -- --host 127.0.0.1 --port 5174
```

Open [the offline demo](http://127.0.0.1:5174). Explore the dashboard, four sample projects, deployment ledger and release-readiness details. All demo data is read-only and remains unchanged.

Use **Return to Live Workspace** to switch back when the live services are running. Demo Mode does not require MongoDB, database seeding or a separate API server.

To start the live frontend again in the same terminal, clear the demo variable first:

```powershell
Remove-Item Env:VITE_DEMO_MODE -ErrorAction SilentlyContinue
npm run dev --prefix client
```

<details>
<summary><strong>Alternative standalone sample · two projects and four releases</strong></summary>

The seed script targets only the local `rovanta_sample` database. It ignores `MONGODB_URI` and skips a database that already contains collections. It creates two **[Sample]** projects and four fictional deployments covering all four statuses. Example notes and checks are illustrative.

With local MongoDB running, stop the normal API first. Run these commands in terminal 1 and keep terminal 2 running.

```powershell
npm run seed:sample --prefix server
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/rovanta_sample'
npm run dev --prefix server
```

If using a custom sample port, set `SAMPLE_MONGO_PORT` before seeding and use that same port in the URI. To return to your usual database, stop the API and start it in a fresh terminal using the normal command. The demo override leaves the root file unchanged.

</details>

## Testing and Verification

Run these from the repository root.

```powershell
npm test --prefix server
npm run build --prefix client
```

The test command runs the backend Jest suite. The production build writes static files to `client/dist`. For local inspection, run `npm run preview --prefix client` with the API running. To start Express without Nodemon, use `npm run start --prefix server`. Express serves the API only. A static host needs a fallback to `index.html` for React Router deep links and an API proxy or configured public API URL.

### Recorded results

The [development log](PROGRESS.md) covers the staged implementation and earlier checks. The final installation check used an isolated copy of the Git index. Browser automation ran separately from the [server tests](server/__tests__/).

| Evidence | Verified result |
| --- | --- |
| Clean installation | Both lockfile installs succeeded with Node.js 24.14 and npm 11.7. Live services started on alternate ports. |
| Backend | **14/14 tests passed** across two suites. Service tests use mocked database calls. |
| Production build | **Passed** with two nonblocking React Router warnings about ignored module-level `"use client"` directives. |
| Edge + React + Express + isolated MongoDB | Project CRUD, deletion protection, deployment edits, history, retry and reload persistence passed against the running application. |
| Readiness | All score steps and outcomes matched. The UI and direct API blocked incomplete production starts and retries. An At Risk start succeeded. Release identity changes reset approvals, running edits were guarded and sibling note drafts survived saves. |
| Ledger and dashboard | Twelve deployments spanned two pages. Combined filters and literal search passed. Counts and five recent records matched MongoDB. Invalid inputs, protected fields, missing records and UI retry were exercised. |
| Workspace isolation | Live had zero releases while Demo had 32. Demo IDs persisted across an application restart. A repeat sample seed skipped the populated database. The separate demo launcher was verified in the working workspace, with its fixed ports already occupied during the isolated install check. |

### Independent manual verification — 24 December 2026

The tester created TerraFresh and recorded Development `v1` and Production `v1.0.0`. After observing critical readiness blockers, the tester manually marked all seven checks complete and confirmed a 100% score. The simulated release progressed from Pending → Running → Successful. The tester verified the start and completion timestamps, status history and all nine dashboard metrics before and after a browser refresh.

This exercise verified Rovanta’s simulated deployment lifecycle. It did not deploy TerraFresh to the cloud or independently verify its infrastructure.

## Code0 AI Development Experience

Stage 4 used Code0 for three tasks. The verification column separates subsequent checks from the assistance itself.

| Development task | Code0 assistance | Independent check | Outcome |
| --- | --- | --- | --- |
| Architecture review and planning | Reviewed how readiness could fit the existing deployment detail flow. | Later integration testing loaded a deployment and its saved report after refresh. | Each deployment has its own persistent checklist. |
| UI and API integration | Helped connect individual check saves, notes, critical markers and score display to the report API. | The independent manual walkthrough confirmed visible blockers and 100% after seven checks. Browser automation separately verified intermediate scores. | Reviewers can see which checks still prevent a start. |
| Backend outcome and gate tests | Helped cover outcome calculation and production blocking, including a stored Ready label with an incomplete critical item. | Separate live API checks exercised rejected starts and retries against isolated MongoDB. | The server checks the underlying evidence even when the displayed outcome is stale. |

**Codex** assisted separately with later integration checks, stale approval and draft preservation fixes, and documentation. Automated checks and AI-assisted work are separate from the independent manual walkthrough above.

## Security Practices

- Keep MongoDB credentials in the server environment. Share only [the configuration template](.env.example). The health response exposes connection state without the URI.
- Treat browser variables, repository links and notes as visible to users. Exclude tokens and private keys. Earlier checks found no MongoDB URI or private key markers in the three inspected build files.
- Keep both workspaces local. CORS restricts browser origins but provides no authentication. Actor labels are user-supplied and cannot establish identity.
- Use the dedicated sample targets for demonstrations. The seed checks for existing collections before writing.

## Known Limitations

- **Manual verification.** A check records a human assertion. Review the evidence again before retries. No pipeline, cloud deployment or infrastructure probe runs.
- **Concurrent edits.** Related writes across collections are not a single transaction. Simultaneous reviewers and MongoDB restart recovery remain unverified.
- **Coverage.** Browser checks used Edge, including responsive viewport sizes. Physical devices, other browser engines and remote hosting remain unverified.

## Future Scope

1. Add authenticated roles and attributable status changes before opening a shared workspace.
2. Protect concurrent reviews with conditional writes and test conflicts between reviewers.
3. Automate the isolated browser walkthrough across browser engines and exercise database recovery.

[Back to overview](#project-overview)
