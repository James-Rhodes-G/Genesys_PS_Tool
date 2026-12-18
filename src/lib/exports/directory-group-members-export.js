import { getGroups, paginateUsersExpanded, USERS_CACHE_EXPAND } from "../genesys.js";
import { paginateAllWithApiClient } from "./paginate-all.js";

const GROUPS_LIST_PATH = "/api/v2/groups?sortOrder=ascending";
const USERS_LIST_PATH = `/api/v2/users?expand=${encodeURIComponent(USERS_CACHE_EXPAND)}&sortOrder=ascending&state=any`;

/** GC Helper Directory Groups wide members alignment (all groups, one row per member). */
const DIRECTORY_GROUP_MEMBER_PREFERRED_COLUMNS = [
  "groupName",
  "groupId",
  "groupType",
  "groupVisibility",
  "groupMemberCount",
  "groupCallsEnabled",
  "groupRolesEnabled",
  "memberId",
  "memberName",
  "memberType",
  "memberEmail",
  "memberUsername",
];

const formatBool = (value) => {
  if (value == null) {
    return "";
  }
  return value ? "true" : "false";
};

const mapDirectoryGroupMemberRow = (group, member) => {
  if (!group || !member) {
    return {};
  }

  return {
    groupName: group.name || "",
    groupId: group.id || "",
    groupType: group.type || "",
    groupVisibility: group.visibility || "",
    groupMemberCount: group.memberCount == null ? "" : String(group.memberCount),
    groupCallsEnabled: formatBool(group.callsEnabled),
    groupRolesEnabled: formatBool(group.rolesEnabled),
    memberId: member.id || "",
    memberName: member.name || "",
    memberType: member.memberType || member.type || "",
    memberEmail: member.email || "",
    memberUsername: member.username || member.userName || "",
  };
};

const memberFromUser = (user) => ({
  id: user?.id || "",
  name: user?.name || "",
  memberType: "USER",
  email: user?.email || "",
  username: user?.username || user?.userName || "",
});

/**
 * Build rows from users expanded with `groups` (same payload as Agent Details / user cache).
 * Does not include non-user group members (e.g. nested groups) that only appear on /individuals.
 */
const buildRowsFromUsersAndGroups = (users, groups) => {
  const groupsById = new Map();
  for (const group of groups || []) {
    if (group?.id) {
      groupsById.set(group.id, group);
    }
  }

  const rows = [];

  for (const user of users || []) {
    const userGroups = Array.isArray(user?.groups) ? user.groups : [];
    for (const groupRef of userGroups) {
      const groupId = groupRef?.id;
      if (!groupId) {
        continue;
      }
      const group = groupsById.get(groupId) || groupRef;
      rows.push(mapDirectoryGroupMemberRow(group, memberFromUser(user)));
    }
  }

  rows.sort((left, right) => {
    const groupCompare = String(left.groupName).localeCompare(String(right.groupName));
    if (groupCompare !== 0) {
      return groupCompare;
    }
    return String(left.memberName).localeCompare(String(right.memberName));
  });

  return rows;
};

const buildDirectoryGroupMemberRows = async ({
  credentials,
  apiClient,
  itemContext = {},
  groupsListPath = GROUPS_LIST_PATH,
  usersListPath = USERS_LIST_PATH,
} = {}) => {
  let groups = [];
  let users = [];

  if (credentials) {
    [groups, users] = await Promise.all([getGroups(credentials), paginateUsersExpanded(credentials)]);
  } else if (apiClient) {
    const groupsPath = String(groupsListPath || GROUPS_LIST_PATH).trim();
    const userPath = String(usersListPath || USERS_LIST_PATH).trim();
    [groups, users] = await Promise.all([
      paginateAllWithApiClient(apiClient, groupsPath, { itemContext }),
      paginateAllWithApiClient(apiClient, userPath, { itemContext }),
    ]);
  } else {
    throw new Error("credentials or apiClient is required for directory group members export.");
  }

  return buildRowsFromUsersAndGroups(users, groups);
};

export {
  GROUPS_LIST_PATH,
  USERS_LIST_PATH,
  DIRECTORY_GROUP_MEMBER_PREFERRED_COLUMNS,
  mapDirectoryGroupMemberRow,
  memberFromUser,
  buildRowsFromUsersAndGroups,
  buildDirectoryGroupMemberRows,
};