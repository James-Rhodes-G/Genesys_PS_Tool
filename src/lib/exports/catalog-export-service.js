import {
  getCampaigns,
  getDivisions,
  getGroups,
  getLocations,
  getPhones,
  getPrompts,
  getQueues,
  getRoles,
  getSites,
  getSkills,
  getTeams,
  getWrapupCodes,
  paginateUsersExpanded,
} from "../genesys.js";
import { flattenEntities } from "./flatten-row.js";
import { getExportById } from "./export-registry.js";
import { mapPhonesToDetailRows } from "./phone-details-export.js";
import { mapQueuesToExtraRows } from "./queues-extra-export.js";
import { buildDirectoryGroupMemberRows } from "./directory-group-members-export.js";
import { buildSkillsLanguageDetailRows } from "./skills-languages-export.js";
import {
  mapPromptsToSystemDetailRows,
  mapPromptsToUserDetailRows,
} from "./prompts-detail-export.js";
import { mapUsersToAgentDetailRows } from "./user-agent-export.js";
import { paginateAllWithApiClient } from "./paginate-all.js";

/** Documentation / batch ZIP: full API flatten unless export uses a shaped row mapper. */
const BULK_CATALOG_WIDE_FLATTEN_OPTIONS = { preferredColumns: [], maxDepth: 4 };

const SHAPED_CATALOG_ROW_SHAPES = new Set([
  "agent-details",
  "phone-details",
  "queue-extra",
  "skills-languages",
  "directory-group-members",
  "prompts-user",
  "prompts-system",
]);

const isShapedCatalogExport = (exportDef) => SHAPED_CATALOG_ROW_SHAPES.has(exportDef?.rowShape);

const resolveCsvPreferredColumns = (exportDef) =>
  isShapedCatalogExport(exportDef) ? exportDef.preferredColumns || [] : [];

const CREDENTIAL_FETCHERS = {
  divisions: (credentials) => getDivisions(credentials),
  "wrapup-codes": (credentials) => getWrapupCodes(credentials),
  sites: (credentials) => getSites(credentials),
  locations: (credentials) => getLocations(credentials),
  teams: (credentials) => getTeams(credentials),
  campaigns: (credentials) => getCampaigns(credentials),
  roles: (credentials) => getRoles(credentials),
  queues: (credentials) => getQueues(credentials),
  skills: (credentials) => getSkills(credentials),
  groups: (credentials) => getGroups(credentials),
  phones: (credentials) => getPhones(credentials),
  "prompts-user": (credentials) => getPrompts(credentials),
  "prompts-system": (credentials) => getPrompts(credentials),
  users: (credentials) => paginateUsersExpanded(credentials),
};

const fetchCatalogEntitiesWithCredentials = async (exportId, credentials) => {
  const fetcher = CREDENTIAL_FETCHERS[exportId];
  if (!fetcher) {
    throw new Error(`No credential fetcher registered for export: ${exportId}`);
  }
  return fetcher(credentials);
};

const fetchCatalogEntitiesWithApiClient = async (exportId, apiClient, itemContext = {}) => {
  const def = getExportById(exportId);
  if (!def?.listPath) {
    throw new Error(`Unknown export or missing listPath: ${exportId}`);
  }
  return paginateAllWithApiClient(apiClient, def.listPath, { itemContext });
};

const entitiesToRows = (entities, exportDef) => {
  if (exportDef?.rowShape === "agent-details") {
    return mapUsersToAgentDetailRows(entities);
  }
  if (exportDef?.rowShape === "phone-details") {
    return mapPhonesToDetailRows(entities);
  }
  if (exportDef?.rowShape === "queue-extra") {
    return mapQueuesToExtraRows(entities);
  }
  if (exportDef?.rowShape === "prompts-user") {
    return mapPromptsToUserDetailRows(entities);
  }
  if (exportDef?.rowShape === "prompts-system") {
    return mapPromptsToSystemDetailRows(entities);
  }
  return flattenEntities(entities, BULK_CATALOG_WIDE_FLATTEN_OPTIONS);
};

const buildCatalogExportRows = async (exportId, { credentials, apiClient, itemContext } = {}) => {
  const def = getExportById(exportId);
  if (!def) {
    throw new Error(`Unknown export: ${exportId}`);
  }

  if (def.rowShape === "skills-languages") {
    return buildSkillsLanguageDetailRows({
      credentials,
      apiClient,
      itemContext,
      listPath: def.listPath,
      usersListPath: def.usersListPath,
    });
  }

  if (def.rowShape === "directory-group-members") {
    return buildDirectoryGroupMemberRows({
      credentials,
      apiClient,
      itemContext,
      groupsListPath: def.groupsListPath,
      usersListPath: def.usersListPath,
    });
  }

  let entities;
  if (credentials) {
    entities = await fetchCatalogEntitiesWithCredentials(exportId, credentials);
  } else if (apiClient) {
    entities = await fetchCatalogEntitiesWithApiClient(exportId, apiClient, itemContext);
  } else {
    throw new Error("credentials or apiClient is required.");
  }

  return entitiesToRows(entities, def);
};

const fetchCatalogRows = async (exportId, credentials) => {
  const def = getExportById(exportId);
  if (!def) {
    throw new Error(`Unknown export: ${exportId}`);
  }
  const rows = await buildCatalogExportRows(exportId, { credentials });
  return {
    exportId,
    label: def.label,
    rows,
    rowCount: rows.length,
    preferredColumns: resolveCsvPreferredColumns(def),
  };
};

export {
  BULK_CATALOG_WIDE_FLATTEN_OPTIONS,
  fetchCatalogEntitiesWithCredentials,
  fetchCatalogEntitiesWithApiClient,
  entitiesToRows,
  buildCatalogExportRows,
  resolveCsvPreferredColumns,
  fetchCatalogRows,
  CREDENTIAL_FETCHERS,
};
