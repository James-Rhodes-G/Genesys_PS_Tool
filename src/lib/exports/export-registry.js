import { PHONES_LIST_QUERY, USERS_CACHE_EXPAND } from "../genesys.js";
import { PHONE_DETAILS_PREFERRED_COLUMNS } from "./phone-details-export.js";
import { QUEUES_EXTRA_PREFERRED_COLUMNS } from "./queues-extra-export.js";
import { SKILLS_LANGUAGES_PREFERRED_COLUMNS } from "./skills-languages-export.js";
import { USER_AGENT_DETAILS_PREFERRED_COLUMNS } from "./user-agent-export.js";

const SKILLS_EXPORT_USERS_LIST_PATH = `/api/v2/users?expand=${encodeURIComponent(USERS_CACHE_EXPAND)}&sortOrder=ascending&state=any`;

const EXPORT_CATEGORIES = {
  directory: "Org and directory",
  people: "People and routing",
  telephony: "Telephony",
  architect: "Architect",
  outbound: "Outbound",
};

/** @typedef {import('./catalog-export-service.js').CatalogExportDef} CatalogExportDef */

/** @type {CatalogExportDef[]} */
const CATALOG_EXPORTS = [
  {
    id: "users",
    label: "Users (Agent Details)",
    gchModules: ["Agent Details", "Agent Details Plus"],
    category: "people",
    listPath: `/api/v2/users?expand=${encodeURIComponent(USERS_CACHE_EXPAND)}&sortOrder=ascending&state=any`,
    preferredColumns: USER_AGENT_DETAILS_PREFERRED_COLUMNS,
    rowShape: "agent-details",
    batchDefault: true,
    uiNavId: "genesys-users",
  },
  {
    id: "divisions",
    label: "Divisions",
    gchModules: ["Divisions"],
    category: "directory",
    listPath: "/api/v2/authorization/divisions?pageSize=100&sortBy=name&sortOrder=ASC",
    preferredColumns: ["name", "id", "home", "description"],
    batchDefault: true,
  },
  {
    id: "wrapup-codes",
    label: "Wrap-Up Codes",
    gchModules: ["Wrap-Up Details"],
    category: "people",
    listPath: "/api/v2/routing/wrapupcodes",
    preferredColumns: ["name", "id", "division.name", "description", "dateCreated"],
    batchDefault: true,
  },
  {
    id: "sites",
    label: "Sites",
    gchModules: ["Sites"],
    category: "telephony",
    listPath: "/api/v2/telephony/providers/edges/sites",
    preferredColumns: ["name", "id", "location.name", "managed"],
    batchDefault: true,
  },
  {
    id: "locations",
    label: "Locations",
    gchModules: ["Locations"],
    category: "directory",
    listPath: "/api/v2/locations",
    preferredColumns: ["name", "id", "state"],
    batchDefault: true,
  },
  {
    id: "teams",
    label: "Teams",
    gchModules: ["Teams"],
    category: "people",
    listPath: "/api/v2/teams",
    preferredColumns: ["name", "id", "memberCount", "description"],
    batchDefault: true,
  },
  {
    id: "campaigns",
    label: "Campaigns",
    gchModules: ["Campaigns"],
    category: "outbound",
    listPath: "/api/v2/outbound/campaigns",
    preferredColumns: ["name", "id", "division.name", "campaignStatus", "dialingMode"],
    batchDefault: true,
  },
  {
    id: "roles",
    label: "Roles",
    gchModules: ["Agent Roles", "System Roles"],
    category: "directory",
    listPath: "/api/v2/authorization/roles",
    preferredColumns: ["name", "id", "description", "permissionPolicies"],
    batchDefault: true,
    uiNavId: "genesys-roles",
  },
  {
    id: "queues",
    label: "Queues (Queues + Extra)",
    gchModules: ["Queues", "Queues - Extra"],
    category: "people",
    listPath: "/api/v2/routing/queues",
    preferredColumns: QUEUES_EXTRA_PREFERRED_COLUMNS,
    rowShape: "queue-extra",
    batchDefault: true,
    uiNavId: "genesys-queues",
  },
  {
    id: "skills",
    label: "Skills (Skills and Languages)",
    gchModules: ["Skills and Languages"],
    category: "people",
    listPath: "/api/v2/routing/skills?sortBy=name&sortOrder=asc",
    usersListPath: SKILLS_EXPORT_USERS_LIST_PATH,
    preferredColumns: SKILLS_LANGUAGES_PREFERRED_COLUMNS,
    rowShape: "skills-languages",
    batchDefault: true,
    uiNavId: "genesys-skills",
  },
  {
    id: "groups",
    label: "Groups",
    gchModules: ["Directory Groups"],
    category: "directory",
    listPath: "/api/v2/groups?sortOrder=ascending",
    preferredColumns: ["name", "id", "memberCount", "type", "visibility"],
    batchDefault: true,
    uiNavId: "genesys-groups",
  },
  {
    id: "phones",
    label: "Phones (Phone Details)",
    gchModules: ["Phone Details"],
    category: "telephony",
    listPath: `/api/v2/telephony/providers/edges/phones?${PHONES_LIST_QUERY}`,
    preferredColumns: PHONE_DETAILS_PREFERRED_COLUMNS,
    rowShape: "phone-details",
    batchDefault: true,
    uiNavId: "genesys-phones",
  },
];

const exportById = new Map(CATALOG_EXPORTS.map((entry) => [entry.id, entry]));

const getExportById = (id) => exportById.get(String(id || "").trim()) || null;

const listCatalogExports = () => CATALOG_EXPORTS.map((entry) => ({ ...entry }));

const listExportsForRegistryApi = () =>
  CATALOG_EXPORTS.map(({ id, label, gchModules, category, batchDefault, uiNavId }) => ({
    id,
    label,
    gchModules,
    category,
    categoryLabel: EXPORT_CATEGORIES[category] || category,
    batchDefault: batchDefault !== false,
    uiNavId: uiNavId || null,
  }));

const listDefaultBatchExportIds = () =>
  CATALOG_EXPORTS.filter((entry) => entry.batchDefault !== false).map((entry) => entry.id);

const listUiCatalogExports = () => CATALOG_EXPORTS.filter((entry) => !entry.uiNavId);

export {
  EXPORT_CATEGORIES,
  CATALOG_EXPORTS,
  getExportById,
  listCatalogExports,
  listExportsForRegistryApi,
  listDefaultBatchExportIds,
  listUiCatalogExports,
};
