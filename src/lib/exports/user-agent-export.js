import {
  formatUserSkillAssignments,
  normalizeRoutingSkills,
} from "../genesys.js";

/** GC Helper Agent Details + Agent Details Plus alignment (documentation / batch CSV). */
const USER_AGENT_DETAILS_PREFERRED_COLUMNS = [
  "name",
  "id",
  "email",
  "username",
  "state",
  "department",
  "title",
  "division",
  "manager",
  "team",
  "acdAutoAnswer",
  "dateLastLogin",
  "employeeId",
  "employeeType",
  "officialName",
  "dateHire",
  "locations",
  "roles",
  "roleDivision",
  "skills",
  "languages",
  "groups",
  "certifications",
  "station",
  "presence",
  "routingStatus",
  "customAttributes",
];

const joinNamed = (items, getLabel = (entry) => entry?.name || entry?.id || "") => {
  if (!Array.isArray(items) || items.length === 0) {
    return "";
  }

  return items
    .map((entry) => getLabel(entry))
    .filter(Boolean)
    .join(" | ");
};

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

const formatUserGroups = (user) => joinNamed(user?.groups);

const formatUserLocations = (user) => joinNamed(user?.locations);

const formatUserCertifications = (user) => {
  if (!Array.isArray(user?.certifications) || user.certifications.length === 0) {
    return "";
  }
  return user.certifications.map((entry) => String(entry)).filter(Boolean).join(" | ");
};

const formatUserStation = (user) => {
  const station = user?.station;
  if (!station) {
    return "";
  }
  const label = station.name || station.id || "";
  const type = station.type || station.associatedStation?.type;
  return type ? `${label} (${type})` : label;
};

const formatUserPresence = (user) => {
  const presence = user?.presence;
  if (!presence) {
    return "";
  }
  const definition = presence.presenceDefinition || presence;
  const label =
    definition?.label ||
    definition?.systemPresence ||
    definition?.name ||
    presence.source ||
    "";
  const modified = presence.modifiedDate || presence.modifiedDateTime;
  return modified ? `${label} @ ${modified}` : String(label);
};

const formatUserRoutingStatus = (user) => {
  const status = user?.routingStatus;
  if (!status) {
    return "";
  }
  const label = status.status || status.routingStatus || "";
  const start = status.startTime;
  return start ? `${label} @ ${start}` : String(label);
};

const formatCustomAttributes = (user) => {
  const attrs = user?.customAttributes;
  if (!attrs || typeof attrs !== "object") {
    return "";
  }

  return Object.entries(attrs)
    .map(([key, value]) => {
      if (value == null || value === "") {
        return "";
      }
      return `${key}=${String(value)}`;
    })
    .filter(Boolean)
    .join(" | ");
};

const mapUserToAgentDetailRow = (user) => {
  if (!user || typeof user !== "object") {
    return {};
  }

  const employer = user.employerInfo || {};
  const skills = normalizeRoutingSkills(user.skills);

  return {
    name: user.name || "",
    id: user.id || "",
    email: user.email || "",
    username: user.username || user.userName || "",
    state: user.state || "",
    department: user.department || "",
    title: user.title || "",
    division: user.division?.name || user.division?.id || "",
    manager: user.manager?.name || user.manager?.id || "",
    team: user.team?.name || user.team?.id || "",
    acdAutoAnswer: user.acdAutoAnswer == null ? "" : String(user.acdAutoAnswer),
    dateLastLogin: user.dateLastLogin || "",
    employeeId: employer.employeeId || "",
    employeeType: employer.employeeType || "",
    officialName: employer.officialName || "",
    dateHire: employer.dateHire || "",
    locations: formatUserLocations(user),
    roles: formatUserRoleNames(user),
    roleDivision: formatUserRoleDivisionAssignments(user),
    skills: formatUserSkillAssignments(skills),
    languages: formatUserLanguages(user),
    groups: formatUserGroups(user),
    certifications: formatUserCertifications(user),
    station: formatUserStation(user),
    presence: formatUserPresence(user),
    routingStatus: formatUserRoutingStatus(user),
    customAttributes: formatCustomAttributes(user),
  };
};

const mapUsersToAgentDetailRows = (users) =>
  (Array.isArray(users) ? users : []).map((user) => mapUserToAgentDetailRow(user));

export {
  USER_AGENT_DETAILS_PREFERRED_COLUMNS,
  mapUserToAgentDetailRow,
  mapUsersToAgentDetailRows,
  formatUserRoleNames,
  formatUserRoleDivisionAssignments,
  formatUserLanguages,
  formatUserGroups,
  formatUserLocations,
  formatUserCertifications,
  formatUserStation,
  formatUserPresence,
  formatUserRoutingStatus,
  formatCustomAttributes,
};