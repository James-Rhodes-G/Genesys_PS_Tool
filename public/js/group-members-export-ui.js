const GROUP_MEMBER_EXPORT_DEFAULT_COLUMNS = [
  "groupName",
  "groupId",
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

const mapDirectoryGroupMemberRow = (group, member) => ({
  groupName: group?.name || "",
  groupId: group?.id || "",
  groupType: group?.type || "",
  groupVisibility: group?.visibility || "",
  groupMemberCount: group?.memberCount == null ? "" : String(group.memberCount),
  groupCallsEnabled: formatBool(group?.callsEnabled),
  groupRolesEnabled: formatBool(group?.rolesEnabled),
  memberId: member?.id || "",
  memberName: member?.name || "",
  memberType: member?.memberType || member?.type || "",
  memberEmail: member?.email || "",
  memberUsername: member?.username || member?.userName || "",
});

const buildGroupMembersExportBaseColumns = () =>
  GROUP_MEMBER_EXPORT_DEFAULT_COLUMNS.map((key) => ({
    key,
    header: key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (char) => char.toUpperCase())
      .trim(),
  }));

const memberFromUser = (user) => ({
  id: user?.id || "",
  name: user?.name || "",
  memberType: "USER",
  email: user?.email || "",
  username: user?.username || user?.userName || "",
});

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

export {
  GROUP_MEMBER_EXPORT_DEFAULT_COLUMNS,
  mapDirectoryGroupMemberRow,
  buildGroupMembersExportBaseColumns,
  buildRowsFromUsersAndGroups,
};