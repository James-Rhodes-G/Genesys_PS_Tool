# Genesys PS Tool

Web-based replacement for the legacy Genesys Cloud Chrome extension PS Tool. Connect to an organization, run exports and bulk admin workflows, subscribe to notification topics, and view diagnostics — all through a browser UI built with Genesys Spark (GUX) components.

**Version:** 0.2.2 (server [`package.json`](package.json) and [`extension/manifest.json`](extension/manifest.json) — keep in sync when releasing).

**Repository name:** `Genesys_PS_Tool`

For extension-to-web migration status, see [`docs/migration-matrix.md`](docs/migration-matrix.md).

To replace **ACES** and **GC_API_Helper** with PS Tool (displacement roadmap, module matrix, and non-goals), see [`docs/displacement-aces-gc-helper.md`](docs/displacement-aces-gc-helper.md).

Corporate security alignment and remediation details: [`docs/security-audit-corporate-policy.md`](docs/security-audit-corporate-policy.md).

## Quick start

```bash
git clone https://github.com/James-Rhodes-G/Genesys_PS_Tool.git
cd Genesys_PS_Tool
npm install
cp .env.example .env
# Edit .env — set VAULT_ENCRYPTION_KEY (required for extension launch)
npm run dev
```

Load the Chrome extension from `extension/` and launch features from Genesys Cloud (see [Chrome extension launcher](#chrome-extension-launcher)). The app also listens at `http://localhost:3000`.

### Upgrading

**Current release: 0.2.2** — GC Helper–aligned shaped exports (phone details, queues + extra, skills and languages, directory group members, prompts user/system in documentation ZIP). **0.2.1** added the extension **Open Dashboard** launch; **0.2.0** added catalog exports and **Documentation export** (multi-module ZIP). **Update the server and extension together** so [`package.json`](package.json) and [`extension/manifest.json`](extension/manifest.json) versions match and the side-panel update banner stays clear:

1. Pull this release (or deploy the new server build) and run `npm install` if dependencies changed.
2. Restart the Node server (`npm run start` or your process manager).
3. Reload the Chrome extension from `extension/` (or install the release artifact) so the manifest reports **0.2.2**.
4. Hard-refresh the PS Tool browser tab (or close and relaunch from the extension).

If `UPDATE_CHECK_ENABLED` is on and `GITHUB_REPO` is set, the terminal and extension show when either component is behind the latest GitHub release.

### Chrome extension launcher

Load the rebuilt extension from `extension/` (see [`extension/README.md`](extension/README.md)). Set `VAULT_ENCRYPTION_KEY` in `.env` before using extension launch. Full launch flow: [`docs/launch-endpoint.md`](docs/launch-endpoint.md) (`POST /api/launch/start`).

### Update notifications

On startup the server compares [`package.json`](package.json) `version` to the latest [GitHub Release](https://docs.github.com/en/rest/releases/releases?apiVersion=2022-11-28#get-the-latest-release) for `GITHUB_REPO`. If the server is behind, a boxed warning is printed in the terminal. The extension side panel calls `GET /api/app/update?extensionVersion=…` (using the same base URL as launch) and shows a compact banner when **either** the server or the installed extension ([`extension/manifest.json`](extension/manifest.json) `version`) is older than that release. Bump both `package.json` and `manifest.json` when you cut a release. Set `UPDATE_CHECK_ENABLED=0` to disable checks (offline or CI).

## Environment

Copy `.env.example` to `.env` and configure:

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `3000`) |
| `JSON_BODY_LIMIT` | Express JSON body limit for large export payloads (default `50mb`) |
| `GENESYS_AUTHORIZED_ORGS` | Comma-separated org IDs when trustor lookup is unavailable |
| `GENESYS_AUTHORIZED_ORG_NAMES` | Optional comma-separated display names aligned with `GENESYS_AUTHORIZED_ORGS` |
| `MOCK_API_MAX_RESPONSE_BODY_BYTES` | Max mock response body size (default `262144`) |
| `MOCK_API_MAX_REQUEST_BODY_BYTES` | Max logged/incoming request body size (default `262144`) |
| `MOCK_API_MAX_HEADERS` | Max configurable response headers (default `20`) |
| `MOCK_API_MAX_HEADER_VALUE_BYTES` | Max response header value size (default `2048`) |
| `MOCK_API_MAX_ENDPOINTS_PER_USER` | Max endpoints per owner (default `25`) |
| `MOCK_API_MAX_REQUEST_LOGS_PER_ENDPOINT` | Rolling request log retention per endpoint (default `1000`) |
| `MOCK_API_INACTIVITY_MS` | Inactivity expiry (default `7200000` — 2 hours) |
| `MOCK_API_MAX_LIFETIME_MS` | Maximum active lifetime (default `86400000` — 24 hours) |
| `MOCK_API_RETENTION_EXPIRED_MS` | Retention before purging deleted/archived endpoints (default `604800000` — 7 days) |
| `MOCK_API_PURGE_INTERVAL_MS` | Background lifecycle purge interval (default `3600000`) |
| `MOCK_API_MAX_DELAY_MS` | Maximum artificial response delay (default `30000`) |
| `VAULT_ENCRYPTION_KEY` | 32-byte hex key for encrypted credential vault (required for extension launch) |
| `LAUNCH_HMAC_SECRET` | Optional HMAC secret for signed extension launch requests |
| `PS_TOOL_ADMIN_USERNAME` | Bootstrap first PS Tool **operator** when `admin.db` has no operators |
| `PS_TOOL_ADMIN_PASSWORD` | Bootstrap operator password (hashed in `admin.db`; rotate after first login) |
| `PS_TOOL_ADMIN_SESSION_TTL_MS` | Operator HttpOnly session lifetime (default 8 hours) |
| `PS_TOOL_ALLOW_PASSWORD_EXPORT` | Set to `1` to allow generated passwords in bulk reset CSV (default: off) |
| `SESSION_EXPORT_RETENTION_MS` | Purge aged export rows in `session.db` (default 24 hours) |
| `BACKUP_INCLUDE_SESSION_DB` | Set to `1` to include `session.db` in daily backups (default: excluded) |
| `LAUNCH_BASE_URL` | Public base URL for launch redirects (defaults to request host) |
| `LAUNCH_VAULT_TTL_MS` | Vault entry lifetime (default 8 hours) |
| `LAUNCH_CODE_TTL_MS` | One-time launch code lifetime (default 60 seconds) |
| `WORKER_COUNT` | Max concurrent work items per job (default `4`) |
| `GENESYS_API_CONCURRENCY` | Max concurrent in-flight Genesys HTTP requests (default `4`) |
| `MAX_RETRIES` | Per work-item retry budget (default `5`) |
| `MAX_HTTP_RETRIES` | HTTP-layer retries for 429/5xx before surfacing failure (default `5`) |
| `RETRY_BASE_DELAY_MS` | Exponential backoff base delay (default `1000`) |
| `JOB_TTL_MS` | In-memory job retention after completion (default `86400000` — 24 hours) |
| `JOB_MAX_ITEMS` | Maximum work items per submitted job (default `50000`) |
| `GENESYS_MIN_REQUEST_INTERVAL_MS` | Minimum spacing between Genesys API requests (default `250`) |
| `GENESYS_RATE_LIMIT_MAX_DELAY_MS` | Max backoff delay for rate-limit retries (default `30000`) |
| `UPDATE_CHECK_ENABLED` | Set to `0` to disable GitHub release checks (default `1`) |
| `GITHUB_REPO` | `owner/repo` for latest release lookup (default `James-Rhodes-G/Genesys_PS_Tool`) |
| `GITHUB_TOKEN` | Optional GitHub PAT for private forks or higher API rate limits |
| `UPDATE_CHECK_INTERVAL_MS` | How often the server re-fetches GitHub (default `86400000` — 24 hours) |
| `UPDATE_CHECK_CACHE_TTL_MS` | In-memory cache TTL for release metadata (default `3600000` — 1 hour) |
| `APP_VERSION` | Optional version string for `/health`; defaults to `package.json` `version` |

**Security:** Connect to Genesys orgs via **extension launch only**. The Genesys bearer is encrypted server-side and bound to the `ps_tool_session` cookie after `/launch?code=...`; the extension does not persist tokens. **PS Tool operator login** (separate from Genesys) gates server admin APIs. Never commit `.env`, access tokens, or SQLite database files. See [`docs/security-audit-corporate-policy.md`](docs/security-audit-corporate-policy.md).

## Features

### Exports

| Tool | Description |
| --- | --- |
| Users | Full user list with column picker and CSV download |
| User Roles | Division-scoped role assignments per user |
| User Skills | Skill proficiency assignments per user |
| **Phone** | GCH **Phone Details** columns (interactive export + documentation ZIP `phones`) |
| **Queues** | Queue catalog plus **Queues + Extra** shaped columns (`queues` in documentation ZIP) |
| **Skills** | Skills catalog plus **Skills and Languages** user rollups (`skills` in documentation ZIP) |
| Roles, Groups | Standard catalog exports |
| **Group Members (All)** | Org-wide directory group members (user `groups` + groups catalog — GCH Directory Groups wide extract) |
| **Prompts** | User prompts — GCH-shaped table, **Listen** links, optional recordings ZIP, **Export for import** (see [Prompts export](#prompts-export)); system prompts via documentation ZIP `prompts-system` |
| Queue Members / Group Users | Selector-driven member exports (single queue / single group) |
| **Data Table Export** | Multi-select Architect data tables; server builds one CSV per table (`{org}_{tableName}_{YYYYMMDD}.csv`) inside `{org}_datatables_{YYYYMMDD}.zip` (full row data via `showbrief=false`) |
| **Catalog exports** | Divisions, wrap-up codes, locations, teams, sites, campaigns (registry-backed list APIs) |
| **Documentation export** | Multi-select catalogs → single ZIP (`POST /api/genesys/exports/batch-package`); displaces extension `exportAll` / GC Helper documentation bundles (see [`docs/displacement-aces-gc-helper.md`](docs/displacement-aces-gc-helper.md)) |

The **Exports** nav groups items into collapsible sections — **Org and directory**, **People and routing**, **Telephony**, **Architect**, **Outbound**, and **Documentation** — aligned with `EXPORT_CATEGORIES` in [`src/lib/exports/export-registry.js`](src/lib/exports/export-registry.js). Opening the Exports menu resets those sections to collapsed; expand a section to choose an export. **Documentation export** uses the same category labels when you pick catalogs for the batch ZIP.

#### Prompts export

Always covers every loaded user prompt (including rows offloaded to the session DB); there is no row selection. System prompts are not included in the interactive export; **Documentation export** can include registry catalogs `prompts-user` and `prompts-system` (one row per prompt, pipe-separated resource fields — GCH-aligned).

| Action | Result |
| --- | --- |
| Media URIs column | Each `https` recording URL renders as a **Listen** link. The CSV keeps pipe-separated `mediaUri` values. |
| **Export CSV** | Normal table CSV. With **Include recordings (ZIP)** checked, also downloads `{org}_prompts_recordings_{date}.zip` containing `{promptName}_{resourceId}.wav` files (backup naming). |
| **Export for import** | Downloads `{org}_prompts_import_{date}.zip` for Architect **Prompts > Import**: `prompts_bulk_import.csv` plus every recording. |

The import package follows the Genesys bulk prompt import rules ([CSV format](https://help.genesys.cloud/articles/format-guidelines-csv-file-bulk-prompt-import/), [file naming](https://help.genesys.cloud/articles/prompt-naming-conventions-bulk-import/)):

- WAV files are named `prompt_user_{PromptName}_{languageCode}.wav` (for example `prompt_user_Welcome_en-us.wav`).
- CSV columns are `Name`, `Type` (`user`), `Description`, then `tts_{lang}`, `audio_{lang}`, `text_{lang}` for each language found (language codes keep hyphens, for example `tts_en-us`). `audio_*` holds the exact WAV filename; `tts_*` and `text_*` come from each resource's `ttsString` and `text`.
- Extract the ZIP, then in Architect select the CSV **and all WAV files** (not the folder). Prompt names must also satisfy Genesys naming rules (letters, numbers, underscores; no leading digit).

Recordings are downloaded server-side via `POST /api/genesys/prompts/export-package` (ZIP built with `jszip`). Only public `https` media URLs are fetched, at most 4 at a time, and the Genesys bearer token is sent only to hosts under the org's Genesys domain. If any recording cannot be downloaded, the status line reports how many are missing from the ZIP.

### Bulk Actions

| Tool | Description |
| --- | --- |
| Bulk Skill Assign | Assign routing skills to selected users |
| Bulk Role Assign | Assign roles across divisions |
| Bulk Auto Answer | Toggle auto-answer for selected users |
| Password Reset | Bulk password reset with policy validation |
| User Logoff | Force logoff for selected users |
| **Bulk Disconnect** | Load open queue interactions, select rows, disconnect |
| **Priority Updater** | Same interaction selection as Bulk Disconnect; decrementing priority updates |
| Phone Build | Provision WebRTC phones from a template; excludes users who already have a WebRTC phone |
| **Phone Mover** | Move phones to another site (manual IDs or cached phone picker); radial progress, one phone per request |
| **Phone Remover** | Delete phones (manual IDs or cached phone picker); radial progress, one phone per request |
| **Phone Site Migrator** | Migrate all phones from one site to another; radial progress, one phone per request |
| Load Schedules | Import schedule templates with naming rules |

### Call Spoof

| Tool | Description |
| --- | --- |
| Inbound Call Spoof | Allows the user to specify information for the Genesys Call Spoof |
| Outbound Call Spoof | Allows the user to specify information |

### Interaction Data

| Tool | Description |
| --- | --- |
| Conversation Data | Conversation JSON in a collapsible tree (root expanded; nested sections fold); Expand all / Collapse all; **Copy all** (pretty-printed JSON) |
| Attributes | Conversation and participant attributes table (click column headers to sort; CSV matches sort order) |
| Flow Execution | Query flow instances by conversation ID, then open in Genesys or the PS Tool Architect Execution Timeline Viewer |
| Interaction Details | Takes you to the Genesys UI interaction details page |
| Intent Health | selector driven intent health for selected flow |
| Utterances | selector driven utterances for selected flow |
| **Chat Agent Tester** | List Web Messenger deployments or agentic virtual agents, run live digital chat in-page, and inspect a message trace (WebSocket/API frames) with per-frame **Copy** and trace **Copy all**. Guest JWT is fetched via `POST /api/genesys/webmessaging/deployment-token` (avoids browser CORS); the deployment must still allow your PS Tool origin (e.g. `http://localhost:3000`) for the WebSocket. **Conversation automation** runs a multi-line script (one customer utterance per line; optional `utterance | expected` for substring or regex checks) and reports per-step pass/fail |

### Audit Log

| Tool | Description |
| --- | --- |
| Audit Log Viewer | Service/entity/action filters; async Genesys audit query; **100 events per page** with **Next page**; **Download CSV** exports all pages for the query |

### PS Tool Admin & Mock API

**Operator login** (`PS_TOOL_ADMIN_*` bootstrap or existing operator in `admin.db`) is required for server admin surfaces below. Genesys org connection alone is not sufficient.

| Surface | Operator login | Description |
| --- | --- | --- |
| Operations Dashboard, Server Health, Storage, Usage, Sessions & Vault, Launch Monitor, Dangerous Actions, **PS Tool Audit Log** (25/page), Endpoint Registry | Required | Server telemetry and cross-session controls |
| **Mock API** (management UI) | Vault session only | Create mock HTTP endpoints for Data Actions, Architect, and integrations; inspect request history |
| **Genesys Audit Log Viewer** | Vault session only | Org audit queries (see Audit Log above) |

Mock endpoints are reachable at `/mockAPI/{userpart}/{endpointSlug}` (no PS Tool auth required for invocation). Management requires a connected session and Genesys credentials.

**Ownership:** Endpoints are scoped to the authenticated user (`userpart` from email), not to the connected organization. The org active at creation time is stored as metadata only. Switching orgs does not hide or change access to your endpoints.

**Lifecycle:** draft → active → expired (2h inactivity or 24h max lifetime) → archived/deleted. Expired endpoints can be restored. Deleted/archived records are purged after the configured retention period.

**Request logging:** Every invocation is logged (rolling 1000 requests per endpoint). Authorization, cookie, and token headers are redacted before storage.

**Management routes** (authenticated):

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/mock-api/config` | GET | Presets, limits, allowed methods/content types/delays |
| `/api/mock-api/context` | GET | Owner userpart and public URL prefix |
| `/api/mock-api/endpoints` | GET | List endpoints (`?group=active\|expired\|archived`) |
| `/api/mock-api/endpoints` | POST | Create endpoint |
| `/api/mock-api/endpoints/:id` | GET | Get endpoint |
| `/api/mock-api/endpoints/:id` | PUT | Update endpoint |
| `/api/mock-api/endpoints/:id/activate` | POST | Activate or reactivate |
| `/api/mock-api/endpoints/:id/archive` | POST | Archive endpoint |
| `/api/mock-api/endpoints/:id/restore` | POST | Restore expired/archived endpoint |
| `/api/mock-api/endpoints/:id/clone` | POST | Clone endpoint |
| `/api/mock-api/endpoints/:id` | DELETE | Soft-delete endpoint |
| `/api/mock-api/endpoints/:id/logs` | GET | Request history for endpoint |
| `/api/mock-api/logs/:logId` | GET | Single request log entry |

**Public invocation route** (no auth): `ALL /mockAPI/:userpart/:endpointSlug`

### Architect Execution Timeline Viewer

Adds a card-based execution timeline on top of the existing Flow Execution lookup. The original Genesys Architect link remains available on the Flow Selection page.

**Workflow**

1. Enter a Conversation ID in Interaction Data.
2. Click **Flow Execution** to query `/api/v2/flows/instances/query`.
3. Review the Flow Selection page (always shown, even for a single result).
4. Choose **Open in Genesys** or **Open in PS Tool**.

**PS Tool viewer behavior**

- Downloads rendered execution JSON once via the async Genesys job workflow:
  - `GET /api/v2/flows/instances/{instanceId}` — start download job
  - `GET /api/v2/flows/instances/jobs/{jobId}` — poll job status
  - `GET /api/v2/downloads/{downloadId}?issueRedirect=false` — resolve signed URL
- Parses JSON into an internal execution model on the server; the UI never consumes raw Genesys JSON.
- Genesys rendered execution documents (`{ flow: { execution: [...] } }`) are converted automatically before timeline rendering.
- Caches the parsed model in browser session memory while the viewer is open.
- Supports chronological cards, task/common module grouping, search highlighting, variable tracking, and error navigation without re-downloading or re-parsing.

**Routes**

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/genesys/flow-executions` | POST | Query flow instances by `conversationId` |
| `/api/genesys/flow-executions/:instanceId/download` | POST | Download execution JSON, parse, return internal model |

**Parser modules (`src/lib/`)**

| Module | Purpose |
| --- | --- |
| `flow-execution-download.js` | Async Genesys download job polling and signed URL fetch |
| `flow-execution-genesys-parser.js` | Genesys rendered `{ flow.execution }` document → internal action tree |
| `flow-execution-parser.js` | Raw execution JSON → internal execution model |
| `flow-execution-action-registry.js` | Action type → display metadata |
| `flow-execution-analysis.js` | Search, error navigation, variable tracking helpers |

**UI modules (`public/js/`)**

| Module | Purpose |
| --- | --- |
| `flow-execution-feature.js` | Flow Selection page + timeline viewer |
| `flow-execution-client.js` | Browser API client |
| `flow-execution-analysis.js` | Browser-side search/navigation helpers |

### Quick Actions (Notifications)

| Tool | Description |
| --- | --- |
| User Notifications | Subscribe to user-scoped notification topics; live WSS log with **Copy all** |
| Queue Notifications | Subscribe to queue-scoped topics; live WSS log with **Copy all** |
| Outbound Notifications | Subscribe to outbound/settings topics; live WSS log with **Copy all** |
| Parsed Messages | In-app panel for parsed WSS notification payloads; per-message **Copy** (payload JSON) and **Copy all** (visible messages; respects **Hide raw messages**) |
| Create Master Admin | Guarded master admin role creation |

### Organization Dashboard

Read-only landing page after connect. Modular widgets load independently and show cache age / live status.

| Widget | Description |
| --- | --- |
| **Organization Snapshot** | Org name, ID, region, connected user, connection time, and cache ages |
| **Inventory** | Counts for users, roles, queues, skills, groups, prompts, phones, and data tables with Load / Open Export actions |
| **Health Checks** | Users without roles/skills/phones, WebRTC phones without users, empty queues |
| **Organization Limits** | Genesys org limit definitions by namespace; filter by friendly name; shows key, description, default value, and configured value when present |
| **Telephony Metrics** | Live call metrics from `/api/v2/telephony/calls/metrics` |
| **Session Activity** | Bulk workflows and exports run during the current session |

The dashboard opens automatically after a successful connection. Use **Refresh** on individual widgets to reload that widget only.

### Interaction Data & Diagnostics

Conversation JSON, attributes, flow execution, interaction details, inbound/outbound call spoof, intent health, bot utterances, audit log viewer.

## Architecture

```
src/
  server.js              Express entry point, static assets, JSON limits
  routes/
    genesys.js           Thin Genesys API routes
    session.js           Session binding, user cache, export persistence, export audit
    launch.js            Extension launch (start/pair/handoff), vault consume
    admin.js             Operator-gated admin APIs
    app-config.js        Public app config (`GET /api/app/security-policy`, `GET /api/app/update`)
    mock-api.js          Mock API management + public invocation routes
    logs.js              App shell + legacy log pages
  lib/
    genesys.js           Genesys API helpers and pagination
    exports/             Catalog export registry, flattening, batch ZIP (`export-registry.js`, `catalog-export-service.js`, …)
    prompts-export-package.js Prompt recordings/import-package ZIP builder (URL allowlist, concurrency cap)
    mock-api.js          Mock endpoint business logic and invocation
    mock-api-config.js   Mock API limits and lifecycle defaults
    flow-execution-download.js Async flow execution download workflow
    flow-execution-parser.js Execution JSON parser and internal model builder
    flow-execution-action-registry.js Action type display registry
    flow-execution-analysis.js Search, error, and variable tracking helpers
    genesys-bulk.js      Shared bulk mutation executor
    user-cache.js        Session-scoped user sync orchestration
  data/
    db.js                App logs SQLite
    session-db.js        Session SQLite (connections, exports, user cache)
    mock-api-db.js       Mock endpoints and request logs SQLite
public/js/
  genesys-app.js         Main UI, export tables, workflow wiring
  genesys-client.js      Browser-side Genesys API client
  mock-api-feature.js    Mock API management UI
  mock-api-client.js     Browser client for mock API routes
  flow-execution-feature.js Architect Execution Timeline Viewer
  flow-execution-client.js Browser client for flow execution routes
  session-store.js       Session bind/clear, user sync, export offload
  resource-cache.js      Session-scoped cache (phones, sites, divisions, data tables, roles, queues, skills, groups)
  export-format.js       Shared pipe-separated cell formatting and CSV escaping
  prompts-export.js      Prompts export: Listen links, Genesys bulk-import CSV, recording naming
  export-table-layout.js Resizable export columns
  export-progress.js     Progressive export progress + cache timestamp UI
  bulk-*.js              Bulk workflow modules
  dashboard/             Organization Dashboard widgets and inventory helpers
  datatable-export.js    Data table multi-select export
  export-catalog-feature.js Registry-backed catalog export tables
  export-all-feature.js    Documentation export multi-select UI
  app-nav.js               Command nav groups + export section toggles
  chat-agent-tester-feature.js Chat Agent Tester UI (Web Messenger / AVA)
  chat-agent-automation-runner.js Multi-turn automation runner
  chat-agent-transcript.js Utterance script parsing and bot-turn helpers
  chat-agent-response-eval.js Expected-response matching (contains / regex)
  chat-agent-*.js          Message trace store, parser, registration, Web Messenger clients
  notification-*.js      Notification subscription and parsing
  copy-clipboard.js      Shared clipboard helpers (copy + **Copied** feedback; parity with Embedded Framework)
  message-cards.js       Parsed/trace message cards (JSON tree + per-card **Copy**)
```

**Design principles**

- Business logic lives in `src/lib/*`; Express routes stay thin.
- Browser behavior lives in `public/js/*`, not in server-rendered views.
- Chrome extension APIs are replaced with explicit web UI actions (no compatibility shims).

## Authentication

### Genesys org access (CS workflows)

**Extension launch** — Chrome extension calls `POST /api/launch/start`; the web app opens in **vault mode** with Genesys API calls authenticated via the server session cookie (no bearer token in `localStorage`).

After connecting, the app binds the browser session to the org via `POST /api/session/bind`. Disconnecting or switching orgs clears session data (user cache, resource caches, export results) and vault credentials (`POST /api/launch/disconnect`).

Policy flags are exposed to the UI at `GET /api/app/security-policy`.

### PS Tool operator access (server admin)

Local operator username/password → `POST /api/admin/login` → HttpOnly `ps_tool_admin_session` cookie. Bootstrap from `PS_TOOL_ADMIN_USERNAME` / `PS_TOOL_ADMIN_PASSWORD` when no operators exist. This does **not** grant Genesys org permissions; it gates PS Tool server administration only.

## Caching

### Session user cache

Many exports and bulk workflows need the full user list. A **lazy, session-scoped user cache** in SQLite (`data/session.db`) syncs on first need.

- Sync query: `GET /api/v2/users?expand=employerInfo,customAttributes,locations,authorization,skills&sortOrder=ascending&state=any`
- Progress shows `cached {datetime}` or `synced {datetime}` with click-to-refresh
- Cleared on disconnect or org change

### Resource cache (in-memory)

Session-scoped in-memory cache in `public/js/resource-cache.js`. First request hits Genesys; subsequent requests in the same session reuse cached data. Cleared on disconnect or org change.

| Resource | Used by |
| --- | --- |
| Users | SQLite session cache (separate from resource cache) |
| Roles | Role export, bulk role assign, dashboard inventory |
| Queues | Queue export, queue members export, bulk disconnect, priority updater, dashboard inventory/health checks |
| Skills | Skill export, bulk skill assign, dashboard inventory |
| Groups | Group export, group members export, dashboard inventory |
| Phones | Phone export, phone build, phone mover/remover/site migrator, dashboard inventory |
| Sites | Phone mover/remover/site migrator |
| Divisions | Bulk role assign, load schedules |
| Data tables | Data table export, dashboard inventory |

**Shared cache:** Loading roles, queues, skills, or groups from the dashboard **Load** button, an export screen, or a bulk workflow all use the same cached copy. A second feature that needs the same list will not refetch from Genesys until you disconnect or switch orgs.

**Phone cache invalidation:** After a successful Phone Build, Phone Mover, Phone Remover, or Phone Site Migrator run, the in-memory phone cache is cleared so the next open of those tools (or a phone export) refetches current phone assignments from Genesys.

**Not cached:** interactions, conversations, routing state, presence, queue activity, telephony metrics, organization limits docs — always live.

## Export tables

Exports render as collapsible result panels with GUX tables, column picker, click-to-sort column headers, and CSV download (sort order matches the table).

- Multi-value cells use pipe-separated format (` \| ` in CSV, line breaks in HTML)
- Large exports (≥ 200 rows) offload row storage to the session DB
- Resizable columns via drag handles

## Bulk workflows

Bulk actions share:

- In-place selection without scroll jump
- Confirmation modal before destructive/mutating runs
- Progress reporting and success/failure summary tables
- CSV download on result tables

### Bulk phone workflows

Phone Build, Phone Mover, Phone Remover, and Phone Site Migrator share a radial progress ring with per-item status (`25 / 100 phones (25%) — 24 succeeded, 1 failed`). Each mutation is sent one phone (or one user for Phone Build) at a time to avoid browser timeouts on large jobs.

- **Phone Build** loads users and phones together, then hides users who already have a WebRTC phone (`phone.webRtcUser.id`). User records do not include phone assignment directly.
- **Phone Site Migrator** moves every phone assigned to the selected source site.
- After a successful run, the session phone cache is invalidated so pickers reflect the latest Genesys state.

### Bulk Disconnect & Priority Updater

Both use the same interaction selection workflow:

1. Select queue, scope, lookback, media types
2. **Load Interactions** (live analytics query — never cached)
3. Select rows, confirm, execute

Priority Updater decrements priority by 1 for each selected interaction starting from a user-specified value.

## Recent changes

| Date | Change |
| --- | --- |
| 2026-12-18 | **0.2.2 — GCH export parity** — Phone Details, Queues + Extra, Skills and Languages, Directory Group Members, Prompts (User/System shaped CSV); bump server `package.json` and `extension/manifest.json` together when deploying |
| 2026-12-18 | **Prompts (User + System)** — GCH-shaped one-row-per-prompt CSV in interactive export and documentation ZIP (`prompts-user`, `prompts-system`); import/recordings packages still use raw API prompt objects |
| 2026-12-18 | **Directory Group Members** — org-wide one-row-per-member export built from **expanded users** (`groups` on user cache / Agent Details sync) plus groups catalog — avoids per-group `/individuals` calls; per-group **Group Users** uses same columns |
| 2026-12-11 | **GCH export parity** — Phone Details (`phones`), **Queues + Extra** (`queues`), **Skills and Languages** (`skills` with user routing/language rollups); documentation ZIP uses **wide flatten** for other registry catalogs; shaped mappers keep fixed GCH columns |
| 2026-12-02 | **Notification & JSON copy** — Shared `copy-clipboard.js` and `copy-buttons.css` (Embedded Framework parity): WSS stream **Copy all** on subscription pages, **Copy all** on Conversation Data JSON, per-card and bulk copy on Parsed Messages and Chat Agent trace |
| 2026-11-19 | **0.2.1 — Extension Org dashboard launch** — Side panel **Open Dashboard** in Org Info (`genesys-dashboard`); bump server and extension versions together when deploying |
| 2026-11-18 | **Exports nav + automation** — Collapsible Exports nav sections mirroring registry categories; Documentation export checkboxes grouped the same way; catalog export nav buttons wired in the main app; Chat Agent Tester conversation automation split into `chat-agent-automation-runner.js`, `chat-agent-transcript.js`, and `chat-agent-response-eval.js` |
| 2026-11-13 | **0.2.0 — Export enhancements** — Registry-backed catalog exports (divisions, wrap-up codes, locations, teams, sites, campaigns); **Documentation export** ZIP (`POST /api/genesys/exports/batch-package`); `catalog-export` / `export-batch` jobs; data-table export ZIP helpers; ACES/GC Helper displacement roadmap ([`docs/displacement-aces-gc-helper.md`](docs/displacement-aces-gc-helper.md)); extension launch targets for documentation and data-table export |
| 2026-10-16 | **Corporate security remediations** — `POST /api/launch/start`, vault-only web default, session retention/backup scope, export audit, operator admin login; see [`docs/security-audit-corporate-policy.md`](docs/security-audit-corporate-policy.md) |
| 2026-10-27 | **Prompts export** — Listen links for recordings, optional recordings ZIP on Export CSV, and **Export for import** package (Genesys bulk prompt import CSV + `prompt_user_*` WAV files) |
| 2026-10-22 | **Genesys Audit Log Viewer** — cursor-based pagination (100/page), CSV download fetches all result pages |
| 2026-08-20 | **Bulk phone hotfix** — radial progress for build/move/remove/migrate; one item per request; WebRTC site move uses minimal PUT body; Phone Build excludes users with existing WebRTC phones; phone cache invalidated after successful phone mutations |
| 2026-08-10 | **Architect Execution Timeline Viewer** — flow selection page, async download, parser, card timeline, search, variable tracking, error navigation |
| 2026-08-05 | **Organization Dashboard** — landing page with six modular widgets; auto-opens after connect |
| 2026-08-05 | **Organization Limits widget** — displays namespace limit docs with friendly-name filter; columns: key, description, default value, configured value |
| 2026-08-05 | **Unified resource caching** — roles, queues, skills, and groups cached once per session and shared across dashboard, exports, and bulk workflows |
| 2026-08-05 | **TamperMonkey admin tools** — data table export, phone mover, phone remover, phone site migrator, interaction priority updater ported natively |
| 2026-08-05 | **GitHub prep** — `.gitignore`, `.env.example`, cleanup script for local DB/logs before push |

## Scripts

| Script | Description |
| --- | --- |
| `npm run start` | Start the server |
| `npm run dev` | Start with nodemon |
| `npm run clean` | Clear and remove local SQLite databases |
| `npm run seed:logs` | Create sample log data (dev) |
| `npm run sw:build` | Verify service worker |
| `npm run test` | Run validation scripts |

### Validation scripts

| Script | Purpose |
| --- | --- |
| `scripts/test-resource-cache.mjs` | Resource cache reuse, phone ID parsing, targeted phone cache invalidation |
| `scripts/test-phone-site-move.mjs` | WebRTC site-move payload builder and bulk progress guidance |
| `scripts/test-notification-topics.mjs` | Notification topic grouping/filtering |
| `scripts/test-notification-message-store.mjs` | Parsed message store behavior |
| `scripts/test-mock-api.mjs` | Mock API slug normalization, redaction, lifecycle, validation |
| `scripts/test-export-flatten.mjs` | Catalog row flattening and export registry defaults |
| `scripts/test-user-agent-export.mjs` | Agent Details CSV columns and registry `users` batch default |
| `scripts/test-phone-details-export.mjs` | Phone Details CSV columns and registry `phones` batch default |
| `scripts/test-queues-extra-export.mjs` | Queues - Extra CSV columns and registry `queues` |
| `scripts/test-skills-languages-export.mjs` | Skills and Languages CSV and user rollup columns |
| `scripts/test-directory-group-members-export.mjs` | Directory Group Members wide export |
| `scripts/test-prompts-detail-export.mjs` | Prompts User/System shaped rows for documentation ZIP |
| `scripts/test-export-batch.mjs` | Documentation ZIP builder and `export-batch` job item shaping |
| `scripts/test-chat-agent-automation.mjs` | Automation script parsing, bot-turn selection, expected-response evaluation |
| `scripts/test-web-messaging-domain.mjs` | Web Messaging URLs, deployment origin allowlist, chat frame parser |
| `scripts/test-datatables-export.mjs` | Data table CSV/ZIP naming and row flattening |
| `scripts/test-prompts-export.mjs` | Prompts import CSV/WAV naming, Listen cells, recording URL allowlist, ZIP builder (flat names, token scoping, failure reporting) |
| `scripts/test-flow-execution-parser.mjs` | Execution parser timeline, variables, search, and error navigation |
| `scripts/test-launch-security.mjs` | Launch schema validation (`validateStartBody`), HMAC, vault encryption, rate limiting |
| `scripts/test-admin-operator-auth.mjs` | Operator password hash, admin session cookie, gated feature IDs |
| `scripts/test-admin.mjs` | Admin event store and dangerous-action filters |

## Concurrent job processing

Long-running bulk operations can be submitted as background jobs. The server returns a job ID immediately; clients poll for progress.

### Submit a job

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  --cookie "ps_tool_session=<vault session from extension launch>" \
  -d '{
    "type": "bulk-skill-assign",
    "payload": {
      "userIds": ["user-id-1", "user-id-2"],
      "skills": [{ "id": "skill-id", "proficiency": 5.0 }]
    }
  }'
```

Response:

```json
{ "jobId": "abc123", "status": "queued" }
```

### Poll job status

```bash
curl http://localhost:3000/api/jobs/{jobId} \
  --cookie "ps_tool_session=<vault session from extension launch>"
```

### Fetch results (after completion)

```bash
curl "http://localhost:3000/api/jobs/{jobId}/results?offset=0&limit=100" \
  --cookie "ps_tool_session=<vault session from extension launch>"
```

Existing synchronous endpoints (for example `POST /api/genesys/users/bulk-skill-assign`) remain unchanged. See [`docs/concurrent-processing.md`](docs/concurrent-processing.md) for architecture details and migration guidance.

### Testing concurrency locally

```bash
WORKER_COUNT=4 GENESYS_API_CONCURRENCY=4 npm test
WORKER_COUNT=4 GENESYS_API_CONCURRENCY=4 npm run dev
```

Compare `metrics.itemsPerSecond` and `metrics.durationMs` in completed job responses across different `WORKER_COUNT` values.

## Preparing for GitHub

Before pushing:

```bash
npm run clean          # Remove local SQLite files (may contain org/user data)
```

Ensure these are **not** tracked:

- `.env` (use `.env.example` as the template)
- `data/*.db` (session cache, export offload, user sync)
- `node_modules/`

The `.gitignore` covers all of the above.

## Security note

`npm audit` may report high-severity vulnerabilities in `tar` pulled in by `node-gyp` during the `sqlite3` install chain. This is a build-time dependency path, not runtime.

Do not commit `.env`, access tokens, or local database files.

## License

Private / internal use unless otherwise specified by the repository owner.
