# PS Tool Migration Matrix

This matrix maps the extension actions in the legacy Genesys Cloud Chrome extension PS Tool to the **Genesys PS Tool** web app (`Genesys_PS_Tool`).

**Release 0.2.2:** Server [`package.json`](../package.json) and [`extension/manifest.json`](../extension/manifest.json) versions should be upgraded together when deploying (GCH-shaped exports in **0.2.2**; documentation ZIP and catalog exports from **0.2.0**). See [Upgrading in README](../README.md#upgrading).

## Status Legend

- `done`: available in the web app
- `next`: explicitly queued
- `planned`: should move after current work
- `redesign`: not a direct port; needs a web-app replacement
- `will not implement`: extension-only behavior intentionally excluded

## Action Matrix

| Extension Action | Source | Category | Web App Target | Status |
| --- | --- | --- | --- | --- |
| `orgMe` | `background.js` | read/report | `/api/genesys/organization` + connected org panel | done |
| `userList` | `background.js` | export | `/api/genesys/users` + export table | done |
| `exportUserRoles` | `users.js` | export | `/api/genesys/users/role-mappings` + export table | done |
| `userSkills` / `skills:proficiency` | `users.js` | export | `/api/genesys/users/skill-mappings` + export table | done |
| `phoneList` | `background.js` | export | `/api/genesys/phones` + export table | done |
| `userRoles` / `exportRoles` | `background.js` | export | `/api/genesys/roles` + role catalog export table | done |
| `queueList` | `background.js` | export | `/api/genesys/queues` + export table | done |
| `queueMemberList` | `background.js` | export | `/api/genesys/queues/:id/members` + selector + export table | done |
| `exportSkills` | `background.js` | export | `/api/genesys/skills` + export table | done |
| `exportPrompts` | `background.js` | export | `/api/genesys/prompts` + export table; **Listen** links, recordings ZIP (replaces `promptDownload`), and **Export for import** (Genesys bulk prompt import package) via `/api/genesys/prompts/export-package` | done |
| `exportGroups` | `background.js` | export | `/api/genesys/groups` + export table | done |
| `exportGroupUsers` | `background.js` | export | `/api/genesys/groups/:id/members` + selector + export table | done |
| Data tables export | TamperMonkey `dataTablesExporter.js` | export | `/api/genesys/datatables` + multi-select export UI | done |
| `exportAll` | `background.js` | export | Exports → Documentation export (`POST /api/genesys/exports/batch-package`) | done |
| `exportToCSV` | `background.js` | export | per-result CSV download on export tables | done |
| `printConversationData` | `background.js` | read/report | searchable JSON viewer panel | done |
| `goToFlowExecution` | `background.js` | read/report | flow execution results page/panel | done |
| `goToInteraction` | `background.js` | read/report | analytics interaction deep link | redesign |
| `disconnect` / `disco` | `background.js` | mutation/workflow | queue analytics query + selectable interaction disconnect | done |
| Priority updater | TamperMonkey `priorityUpdater.js` | mutation/workflow | bulk priority update (same interaction selection as disconnect) | done |
| Phone bulk mover | TamperMonkey `phoneBulkMoverFromList.js` | mutation/workflow | Phone Mover (manual IDs + cached phone picker) | done |
| Phone remover | TamperMonkey `phoneRemover.js` | mutation/workflow | Phone Remover (manual IDs + cached phone picker) | done |
| Phone site migrator | TamperMonkey `phoneSiteMigrator.js` | mutation/workflow | Phone Site Migrator (WebRTC phones only) | done |
| `intentHealth` | `background.js` | read/report | diagnostics page/panel | done |
| `utterances` | `background.js` | read/report | diagnostics page/panel | done |
| `chatAgentTester` | — | live test | Interaction Data → Chat Agent Tester (Web Messenger + AVA chat, message trace, conversation automation scripts) | done |
| `passwordReset` | `background.js` | mutation/workflow | bulk password reset workflow + confirmation modal | done |
| `logoff` / `userLogoff` | `background.js` | mutation/workflow | bulk user logoff workflow with preview | done |
| `bulkAssignRoles` | `background.js` | mutation/workflow | bulk role assignment workflow | done |
| `bulkAssignSkills` | `background.js` | mutation/workflow | bulk skill assignment workflow | done |
| `bulkAssignAutoAnswer` | `background.js` | mutation/workflow | bulk auto answer workflow | done |
| `bulkPhoneBuild` | `background.js` | mutation/workflow | bulk phone provisioning workflow | done |
| `createMasterAdmin` | `background.js` | mutation/workflow | guarded admin creation flow | done |
| `loadSchedules` | `background.js` | mutation/workflow | schedule template selection + import flow | done |
| `callSpoof` | `sidepanel.js` | mutation/workflow | dedicated form with explicit confirmation | done |
| User notifications | TamperMonkey / extension | quick action | User Notifications subscription page | done |
| Queue notifications | TamperMonkey / extension | quick action | Queue Notifications subscription page | done |
| Outbound notifications | TamperMonkey / extension | quick action | Outbound Notifications subscription page | done |
| Parsed notification messages | TamperMonkey / extension | quick action | Parsed Messages panel | done |
| Quick Nav buttons | `sidepanel.js` | chrome-only | configurable web shortcuts/navigation | redesign |
| Auto-enable side panel | `background.js` | chrome-only | not applicable in web app | will not implement |
| Extract token from tab session storage | `sidepanel.js` | chrome-only | extension reads tab per launch; web vault session (`POST /api/launch/start`) | done |
| Open tab next to current | `background.js` | chrome-only | standard links/new-window behavior | redesign |

## Supporting APIs (No Direct Extension Button)

| Capability | Web App Target | Status | Notes |
| --- | --- | --- | --- |
| Divisions lookup | `/api/genesys/divisions` | done | used by bulk role assign, load schedules |
| Sites lookup | `/api/genesys/sites` | done | used by phone mover/remover/site migrator; session-cached |
| Roles / Queues / Skills / Groups | catalog list endpoints | done | session-cached; shared by exports, bulk workflows, and dashboard |
| Data tables lookup | `/api/genesys/datatables` | done | used by data table export; session-cached |
| Organization limits docs | `/api/genesys/organizations/limits` | done | dashboard Organization Limits widget |
| Telephony call metrics | `/api/genesys/telephony/calls/metrics` | done | dashboard Telephony Metrics widget (live) |
| Password policy lookup | `/api/genesys/password-policy` | done | used by bulk password reset |
| Conversation lookup | `/api/genesys/conversations/:conversationId` | done | conversation data + attributes reports |
| Flow execution lookup | `/api/genesys/flow-executions` | done | flow selection + Genesys link |
| Flow execution timeline | `/api/genesys/flow-executions/:instanceId/download` | done | PS Tool Architect Execution Timeline Viewer |
| Outbound call spoof | `/api/genesys/call-spoof` | done | outbound call with spoofed CLID/CNAM |
| Inbound call spoof | `/api/genesys/call-spoof/inbound` | done | inbound DNIS spoof call |
| Bot flow diagnostics | bot flows, utterances, intent health routes | done | intent health + utterances panels |
| Chat agent tester | webdeployments, agentic virtual agents, guide session turns, guest WebSocket | done | Interaction Data nav + extension Digital Actions |
| Open interactions query | `/api/genesys/analytics/open-interactions/query` | done | bulk disconnect + priority updater (live, not cached) |
| Bulk phone move/delete | `/api/genesys/phones/bulk-move`, `bulk-delete` | done | phone mover, remover, site migrator |
| Bulk priority update | `/api/genesys/conversations/bulk-priority` | done | priority updater |
| Data table export | `/api/genesys/datatables/export-package` | done | ZIP with one CSV per table (`{org}_{tableName}_{YYYYMMDD}.csv`); rows use `showbrief=false` |
| Catalog export registry | `GET /api/genesys/exports/registry` | done | GC Helper displacement catalog metadata |
| Documentation ZIP | `POST /api/genesys/exports/batch-package` | done | Multi-catalog CSV bundle |
| Notification topics | `/api/genesys/notifications/availabletopics` | done | topic picker for subscription pages |
| Audit log query | `/api/genesys/audits/*` + Audit Log Viewer UI | done | async query; paged results (100/page); **Next page** + CSV fetches all pages |

## Foundation Decisions

- Business logic in `src/lib/genesys.js` and related helpers.
- Express routes stay thin in `src/routes/genesys.js`.
- Browser behavior in `public/js/*`.
- Chrome/TamperMonkey framework code is **not** ported — only functional behavior.
- Session-scoped caches for infrequently changing data (users in SQLite; phones/sites/divisions/data tables/roles/queues/skills/groups in memory).
- Live queries for interactions and routing state.

## Current App Status

**Done**

- Connection: **extension launch** via vault session and org binding.
- **PS Tool operator login** for server admin surfaces (separate from Genesys org access).
- Exports: users, user roles, user skills, phones, roles, queues, queue members, skills, groups, group users, prompts, **data tables**.
- Bulk actions: skill assign, role assign, auto answer, password reset, user logoff, bulk disconnect, **priority updater**, phone build, **phone mover**, **phone remover**, **phone site migrator**, load schedules, create master admin.
- **Organization Dashboard**: snapshot, inventory, health checks, organization limits, telephony metrics, session activity.
- Quick actions: user/queue/outbound notification subscriptions (WSS **Copy all**), parsed messages panel (per-message **Copy** + **Copy all**).
- Interaction data: conversation JSON (**Copy all**), attributes, flow execution, interaction details, call spoof, intent health, bot utterances, audit log viewer; Chat Agent trace copy controls.
- Shared UX: confirmation modal, in-place bulk selection, CSV export, progress reporting, session resource caching.

**Next**

- (none — `exportAll` shipped via documentation export ZIP)

**UI cleanup (not migration blockers)**

- Quick Actions sidebar still has placeholder buttons (`quickAction#4` … `#9`).

## Legacy ACES / GC Helper displacement

PS Tool is intended to **replace ACES** (operator + FRS/clone toolkits) and **GC_API_Helper** (62-module extract GUI) wherever feasible. Status for that program uses a separate legend (`displaced`, `partial`, `planned`, `hybrid`, `cannot-displace`) documented in **[`displacement-aces-gc-helper.md`](displacement-aces-gc-helper.md)**.

Use that document for:

- The full **GC_API_Helper module matrix** (62 rows) and phased roadmap (Phases 1–4).
- **ACES hub** and **FRS tab** displacement summary.
- **Cannot-displace** register and mitigations.

When a displacement item ships in the web app, add a row below (or promote an existing capability from `planned` in the displacement doc) using the migration-matrix statuses `done` / `next` / `planned`.

| Legacy source | Capability | Web app target | Displacement doc status | Migration status |
| --- | --- | --- | --- | --- |
| GC Helper — Data Tables | Data table content export | `/api/genesys/datatables/export-package` | displaced | done |
| GC Helper — Organization Limits | Org limits report | Dashboard + `/api/genesys/organizations/limits` | displaced | done |
| GC Helper — Agent Details / Plus | User directory extract | Users export + documentation ZIP registry `users` | displaced | done |
| GC Helper — Phone Details | Phone inventory extract | Phones export + documentation ZIP registry `phones` | displaced | done |
| GC Helper — Queues / Queues - Extra | Queue configuration extract | Queues export + documentation ZIP registry `queues` | displaced | done |
| GC Helper — Skills and Languages | Skills + language routing | Skills export + documentation ZIP registry `skills` | displaced | done |
| GC Helper — Directory Groups (members) | All-group member extract | `GET /api/genesys/exports/directory-group-members` + documentation ZIP | displaced | done |
| GC Helper — Prompts-User | User prompt workbook columns | Exports **Prompts** nav + documentation ZIP `prompts-user` | displaced | done |
| GC Helper — Prompts-System | System prompt workbook | Documentation ZIP `prompts-system` | displaced | done |
| GC Helper / ACES | Users, roles, skills, phones, queues, groups, prompts (user) | Export tables + prompts ZIP | displaced / partial | done |
| ACES menu 0 | Disconnect conversations | Bulk Disconnect | displaced | done |
| GC Helper — QM (4 modules) | Evaluation/Survey details & results | TBD exports + async jobs | planned (Phase 2) | — |
| ACES menu 17 | FRS workbook apply/rollback | TBD | cannot-displace (full) | — |
| ACES menu 7 | Clone to org / Archy | TBD per-type clone + hybrid Archy | hybrid / planned | — |
| GC Helper + extension | Batch all exports | Documentation export ZIP | displaced | done |
