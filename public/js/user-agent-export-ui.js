import { getSkillsFromUser, formatUserSkillAssignments } from "./user-skill-export.js";

const formatUserRoleNames = (user) => {
  const roles = user?.authorization?.roles;
  if (!Array.isArray(roles) || roles.length === 0) {
    return "";
  }

  return roles
    .map((role) => role?.name || role?.id || "")
    .filter(Boolean)
    .join(" | ");
};

const formatUserRoleDivisionAssignments = (user) => {
  const roles = user?.authorization?.roles;
  if (!Array.isArray(roles) || roles.length === 0) {
    return "";
  }

  return roles
    .map((role) => {
      const roleName = role?.name || role?.id || "";
      const divisionName =
        role?.division?.name ||
        role?.assignedDivisions?.[0]?.name ||
        (role?.divisionId ? role.divisionId : "All");
      if (!roleName) {
        return "";
      }
      return divisionName && divisionName !== "All" ? `${roleName}:${divisionName}` : `${roleName}:All`;
    })
    .filter(Boolean)
    .join(" | ");
};

const formatUserLanguages = (user) => {
  const languages = user?.languages;
  if (!Array.isArray(languages) || languages.length === 0) {
    return "";
  }

  return languages
    .map((entry) => {
      const label = entry?.name || entry?.id || "";
      const proficiency = entry?.proficiency;
      if (!label) {
        return "";
      }
      return proficiency != null && proficiency !== "" ? `${label}:${proficiency}` : label;
    })
    .filter(Boolean)
    .join(" | ");
};

const joinNamed = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return "";
  }
  return items
    .map((entry) => entry?.name || entry?.id || "")
    .filter(Boolean)
    .join(" | ");
};

const USER_AGENT_EXPORT_DEFAULT_COLUMNS = [
  "name",
  "id",
  "email",
  "userName",
  "state",
  "department",
  "title",
  "division.name",
  "manager",
  "team",
  "acdAutoAnswer",
  "dateLastLogin",
  "employeeId",
  "employeeType",
  "roles",
  "roleDivision",
  "skills",
  "languages",
  "groups",
  "certifications",
  "station",
  "presence",
  "routingStatus",
  "locations",
  "customAttributes",
];

const buildUserAgentExportBaseColumns = (renderUserId = null) => [
  { key: "name", header: "Name" },
  {
    key: "id",
    header: "ID",
    renderCell: (row) => (typeof renderUserId === "function" ? renderUserId(row.id) : row.id),
    toCsv: (row) => row.id || "",
  },
  { key: "email", header: "Email" },
  {
    key: "userName",
    header: "User Name",
    getValues: (row) => [row.userName || row.username].filter(Boolean),
    toCsv: (row) => row.userName || row.username || "",
  },
  { key: "state", header: "State" },
  { key: "department", header: "Department" },
  { key: "title", header: "Title" },
  { key: "division.name", header: "Division" },
  {
    key: "manager",
    header: "Manager",
    getValues: (row) => [row.manager?.name || row.manager?.id].filter(Boolean),
    toCsv: (row) => row.manager?.name || row.manager?.id || "",
  },
  {
    key: "team",
    header: "Team",
    getValues: (row) => [row.team?.name || row.team?.id].filter(Boolean),
    toCsv: (row) => row.team?.name || row.team?.id || "",
  },
  { key: "acdAutoAnswer", header: "ACD Auto Answer" },
  { key: "dateLastLogin", header: "Date Last Login" },
  {
    key: "employeeId",
    header: "Employee ID",
    getValues: (row) => [row.employerInfo?.employeeId].filter(Boolean),
    toCsv: (row) => row.employerInfo?.employeeId || "",
  },
  {
    key: "employeeType",
    header: "Employee Type",
    getValues: (row) => [row.employerInfo?.employeeType].filter(Boolean),
    toCsv: (row) => row.employerInfo?.employeeType || "",
  },
  {
    key: "roles",
    header: "Roles",
    getValues: (row) => [formatUserRoleNames(row)].filter(Boolean),
    toCsv: (row) => formatUserRoleNames(row),
  },
  {
    key: "roleDivision",
    header: "Role:Division",
    getValues: (row) => [formatUserRoleDivisionAssignments(row)].filter(Boolean),
    toCsv: (row) => formatUserRoleDivisionAssignments(row),
  },
  {
    key: "skills",
    header: "Skills",
    getValues: (row) => [formatUserSkillAssignments(getSkillsFromUser(row))].filter(Boolean),
    toCsv: (row) => formatUserSkillAssignments(getSkillsFromUser(row)),
  },
  {
    key: "languages",
    header: "Languages",
    getValues: (row) => [formatUserLanguages(row)].filter(Boolean),
    toCsv: (row) => formatUserLanguages(row),
  },
  {
    key: "groups",
    header: "Groups",
    getValues: (row) => [joinNamed(row.groups)].filter(Boolean),
    toCsv: (row) => joinNamed(row.groups),
  },
  {
    key: "certifications",
    header: "Certifications",
    getValues: (row) =>
      [Array.isArray(row.certifications) ? row.certifications.join(" | ") : ""].filter(Boolean),
    toCsv: (row) =>
      Array.isArray(row.certifications) ? row.certifications.join(" | ") : "",
  },
  {
    key: "station",
    header: "Station",
    getValues: (row) => [row.station?.name || row.station?.id].filter(Boolean),
    toCsv: (row) => row.station?.name || row.station?.id || "",
  },
  {
    key: "presence",
    header: "Presence",
    getValues: (row) => {
      const definition = row.presence?.presenceDefinition;
      const label =
        definition?.label || definition?.systemPresence || definition?.name || row.presence?.source;
      return label ? [label] : [];
    },
    toCsv: (row) => {
      const definition = row.presence?.presenceDefinition;
      return definition?.label || definition?.systemPresence || definition?.name || row.presence?.source || "";
    },
  },
  {
    key: "routingStatus",
    header: "Routing Status",
    getValues: (row) => [row.routingStatus?.status].filter(Boolean),
    toCsv: (row) => row.routingStatus?.status || "",
  },
  {
    key: "locations",
    header: "Locations",
    getValues: (row) => [joinNamed(row.locations)].filter(Boolean),
    toCsv: (row) => joinNamed(row.locations),
  },
  {
    key: "customAttributes",
    header: "Custom Attributes",
    getValues: (row) => {
      const attrs = row.customAttributes;
      if (!attrs || typeof attrs !== "object") {
        return [];
      }
      const text = Object.entries(attrs)
        .map(([key, value]) => (value != null && value !== "" ? `${key}=${value}` : ""))
        .filter(Boolean)
        .join(" | ");
      return text ? [text] : [];
    },
    toCsv: (row) => {
      const attrs = row.customAttributes;
      if (!attrs || typeof attrs !== "object") {
        return "";
      }
      return Object.entries(attrs)
        .map(([key, value]) => (value != null && value !== "" ? `${key}=${value}` : ""))
        .filter(Boolean)
        .join(" | ");
    },
  },
];

export {
  USER_AGENT_EXPORT_DEFAULT_COLUMNS,
  buildUserAgentExportBaseColumns,
  formatUserRoleNames,
};