import assert from "node:assert/strict";
import {
  mapUserToAgentDetailRow,
  USER_AGENT_DETAILS_PREFERRED_COLUMNS,
} from "../src/lib/exports/user-agent-export.js";
import { getExportById, listDefaultBatchExportIds } from "../src/lib/exports/export-registry.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";

const sampleUser = {
  name: "Jane Agent",
  id: "user-1",
  email: "jane@example.com",
  username: "jane.agent",
  state: "active",
  department: "Support",
  title: "Agent",
  division: { name: "Home", id: "div-home" },
  manager: { name: "Pat Lead", id: "mgr-1" },
  team: { name: "East Team", id: "team-1" },
  acdAutoAnswer: true,
  dateLastLogin: "2026-01-01T00:00:00Z",
  employerInfo: {
    employeeId: "E123",
    employeeType: "FullTime",
    officialName: "Jane M Agent",
    dateHire: "2020-05-01",
  },
  locations: [{ name: "NYC", id: "loc-1" }],
  authorization: {
    roles: [
      { name: "Agent", id: "role-agent", division: { name: "Home" } },
      { name: "Quality Admin", id: "role-qm" },
    ],
  },
  skills: [{ name: "Billing", id: "sk-1", proficiency: 4 }],
  languages: [{ name: "English", id: "lang-en", proficiency: 5 }],
  groups: [{ name: "Tier1", id: "grp-1" }],
  certifications: ["Genesys Cloud CX"],
  station: { name: "Station 42", id: "st-42", type: "inin_webrtc_softphone" },
  presence: {
    presenceDefinition: { label: "Available", systemPresence: "AVAILABLE" },
  },
  routingStatus: { status: "IDLE", startTime: "2026-01-02T00:00:00Z" },
  customAttributes: { badgeColor: "blue" },
};

const row = mapUserToAgentDetailRow(sampleUser);

for (const column of USER_AGENT_DETAILS_PREFERRED_COLUMNS) {
  assert.ok(Object.hasOwn(row, column), `missing column ${column}`);
}

assert.equal(row.username, "jane.agent");
assert.match(row.skills, /Billing:4/);
assert.match(row.roleDivision, /Agent:Home/);
assert.match(row.roleDivision, /Quality Admin:All/);
assert.match(row.station, /Station 42/);
assert.equal(row.presence, "Available");
assert.equal(row.routingStatus, "IDLE @ 2026-01-02T00:00:00Z");

const usersDef = getExportById("users");
assert.ok(usersDef);
assert.equal(usersDef.rowShape, "agent-details");
assert.ok(listDefaultBatchExportIds().includes("users"));

const csv = buildCsvFromRows([row], { preferredColumns: USER_AGENT_DETAILS_PREFERRED_COLUMNS });
assert.match(csv, /Jane Agent,user-1,jane@example.com/);

console.log("test-user-agent-export.mjs: ok");