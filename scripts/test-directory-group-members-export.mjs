import assert from "node:assert/strict";
import {
  mapDirectoryGroupMemberRow,
  buildRowsFromUsersAndGroups,
  DIRECTORY_GROUP_MEMBER_PREFERRED_COLUMNS,
} from "../src/lib/exports/directory-group-members-export.js";
import { getExportById, listDefaultBatchExportIds } from "../src/lib/exports/export-registry.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";
import { resolveCsvPreferredColumns } from "../src/lib/exports/catalog-export-service.js";

const group = {
  name: "Tier1",
  id: "grp-1",
  type: "official",
  visibility: "public",
  memberCount: 2,
  callsEnabled: true,
  rolesEnabled: false,
};

const users = [
  {
    id: "user-1",
    name: "Jane Agent",
    email: "jane@example.com",
    groups: [{ id: "grp-1", name: "Tier1" }],
  },
  {
    id: "user-2",
    name: "John Agent",
    username: "john.agent",
    groups: [
      { id: "grp-1", name: "Tier1" },
      { id: "grp-2", name: "Overflow" },
    ],
  },
];

const groups = [
  group,
  { name: "Overflow", id: "grp-2", type: "official", memberCount: 1 },
];

const rows = buildRowsFromUsersAndGroups(users, groups);

assert.equal(rows.length, 3);
assert.equal(rows.filter((row) => row.groupId === "grp-1").length, 2);
assert.equal(rows[0].groupName, "Overflow");
assert.match(rows.find((row) => row.memberId === "user-1").memberEmail, /jane@example.com/);

const single = mapDirectoryGroupMemberRow(group, {
  id: "user-1",
  name: "Jane Agent",
  memberType: "USER",
  email: "jane@example.com",
});
for (const column of DIRECTORY_GROUP_MEMBER_PREFERRED_COLUMNS) {
  assert.ok(Object.hasOwn(single, column), `missing column ${column}`);
}

const def = getExportById("directory-group-members");
assert.ok(def);
assert.equal(def.rowShape, "directory-group-members");
assert.ok(def.usersListPath?.includes("groups"));
assert.ok(listDefaultBatchExportIds().includes("directory-group-members"));
assert.ok(resolveCsvPreferredColumns(def).length > 5);

const csv = buildCsvFromRows(rows, { preferredColumns: DIRECTORY_GROUP_MEMBER_PREFERRED_COLUMNS });
assert.match(csv, /Tier1,grp-1/);
assert.match(csv, /Jane Agent/);

console.log("test-directory-group-members-export.mjs: ok");