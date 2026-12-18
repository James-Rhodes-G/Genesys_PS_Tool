import {
  normalizeRoutingSkills,
  paginateUsersExpanded,
  getSkills,
  USERS_CACHE_EXPAND,
} from "../genesys.js";
import { paginateAllWithApiClient } from "./paginate-all.js";

const USERS_LIST_PATH = `/api/v2/users?expand=${encodeURIComponent(USERS_CACHE_EXPAND)}&sortOrder=ascending&state=any`;

const joinPipe = (values) =>
  values
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(" | ");

const capUserList = (users, limit = 25) => {
  if (!Array.isArray(users) || users.length === 0) {
    return "";
  }
  if (users.length <= limit) {
    return joinPipe(users);
  }
  return `${joinPipe(users.slice(0, limit))} | +${users.length - limit} more`;
};

const buildSkillAssignmentStats = (users) => {
  const bySkillId = new Map();

  for (const user of users || []) {
    const displayName = user?.name || user?.username || user?.userName || user?.id || "";
    const skills = normalizeRoutingSkills(user?.skills);

    for (const skill of skills) {
      const skillId = skill?.id || skill?.name;
      if (!skillId) {
        continue;
      }
      if (!bySkillId.has(skillId)) {
        bySkillId.set(skillId, { count: 0, users: [], proficiencies: [] });
      }
      const entry = bySkillId.get(skillId);
      entry.count += 1;
      if (displayName) {
        entry.users.push(displayName);
      }
      if (skill.proficiency != null && skill.proficiency !== "") {
        const value = Number(skill.proficiency);
        if (!Number.isNaN(value)) {
          entry.proficiencies.push(value);
        }
      }
    }
  }

  return bySkillId;
};

const buildLanguageStatsBySkill = (users) => {
  const byKey = new Map();

  for (const user of users || []) {
    const displayName = user?.name || user?.username || user?.userName || user?.id || "";
    const languages = Array.isArray(user?.languages) ? user.languages : [];

    for (const language of languages) {
      const key = language?.id || language?.name;
      if (!key) {
        continue;
      }
      if (!byKey.has(key)) {
        byKey.set(key, { count: 0, users: [] });
      }
      const entry = byKey.get(key);
      entry.count += 1;
      if (displayName) {
        entry.users.push(displayName);
      }
    }
  }

  return byKey;
};

const lookupLanguageStats = (skill, languageStats) => {
  const keys = [skill?.id, skill?.name].filter(Boolean);
  for (const key of keys) {
    if (languageStats.has(key)) {
      return languageStats.get(key);
    }
  }
  return null;
};

/** GC Helper Skills and Languages alignment (catalog + user routing/language rollups). */
const SKILLS_LANGUAGES_PREFERRED_COLUMNS = [
  "name",
  "id",
  "state",
  "version",
  "dateCreated",
  "dateModified",
  "assignedUserCount",
  "assignedUsers",
  "avgProficiency",
  "languageUserCount",
  "languageUsers",
];

const mapSkillToLanguageDetailRow = (skill, assignmentStats, languageStats) => {
  if (!skill || typeof skill !== "object") {
    return {};
  }

  const skillKey = skill.id || skill.name;
  const assignment = skillKey ? assignmentStats.get(skillKey) : null;
  const language = lookupLanguageStats(skill, languageStats);

  let avgProficiency = "";
  if (assignment?.proficiencies?.length) {
    const sum = assignment.proficiencies.reduce((total, value) => total + value, 0);
    avgProficiency = String(Math.round((sum / assignment.proficiencies.length) * 100) / 100);
  }

  return {
    name: skill.name || "",
    id: skill.id || "",
    state: skill.state || "",
    version: skill.version == null ? "" : String(skill.version),
    dateCreated: skill.dateCreated || "",
    dateModified: skill.dateModified || "",
    assignedUserCount: assignment ? String(assignment.count) : "0",
    assignedUsers: assignment ? capUserList(assignment.users) : "",
    avgProficiency,
    languageUserCount: language ? String(language.count) : "0",
    languageUsers: language ? capUserList(language.users) : "",
  };
};

const mapSkillsToLanguageDetailRows = (skills, users) => {
  const assignmentStats = buildSkillAssignmentStats(users);
  const languageStats = buildLanguageStatsBySkill(users);

  return (Array.isArray(skills) ? skills : []).map((skill) =>
    mapSkillToLanguageDetailRow(skill, assignmentStats, languageStats)
  );
};

const buildSkillsLanguageDetailRows = async ({
  credentials,
  apiClient,
  itemContext = {},
  listPath,
  usersListPath,
} = {}) => {
  let skills = [];
  let users = [];

  if (credentials) {
    [skills, users] = await Promise.all([
      getSkills(credentials),
      paginateUsersExpanded(credentials),
    ]);
  } else if (apiClient) {
    const skillsPath = String(listPath || "").trim();
    if (!skillsPath) {
      throw new Error("Skills listPath is required for skills export.");
    }
  const userPath = String(usersListPath || USERS_LIST_PATH).trim();
    [skills, users] = await Promise.all([
      paginateAllWithApiClient(apiClient, skillsPath, { itemContext }),
      paginateAllWithApiClient(apiClient, userPath, { itemContext }),
    ]);
  } else {
    throw new Error("credentials or apiClient is required for skills export.");
  }

  return mapSkillsToLanguageDetailRows(skills, users);
};

export {
  SKILLS_LANGUAGES_PREFERRED_COLUMNS,
  USERS_LIST_PATH,
  mapSkillToLanguageDetailRow,
  mapSkillsToLanguageDetailRows,
  buildSkillsLanguageDetailRows,
  buildSkillAssignmentStats,
};