import assert from "node:assert/strict";
import {
  mapSkillsToLanguageDetailRows,
  SKILLS_LANGUAGES_PREFERRED_COLUMNS,
} from "../src/lib/exports/skills-languages-export.js";
import { getExportById } from "../src/lib/exports/export-registry.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";

const skills = [
  { name: "Billing", id: "skill-1", state: "active", version: 2 },
  { name: "English", id: "lang-en", state: "active", version: 1 },
];

const users = [
  {
    name: "Jane Agent",
    id: "user-1",
    skills: [{ name: "Billing", id: "skill-1", proficiency: 4 }],
    languages: [{ name: "English", id: "lang-en", proficiency: 5 }],
  },
  {
    name: "John Agent",
    id: "user-2",
    skills: [{ name: "Billing", id: "skill-1", proficiency: 2 }],
    languages: [{ name: "English", id: "lang-en", proficiency: 3 }],
  },
];

const rows = mapSkillsToLanguageDetailRows(skills, users);
assert.equal(rows.length, 2);

const billing = rows.find((row) => row.id === "skill-1");
assert.equal(billing.assignedUserCount, "2");
assert.match(billing.assignedUsers, /Jane Agent/);
assert.equal(billing.avgProficiency, "3");

const english = rows.find((row) => row.id === "lang-en");
assert.equal(english.languageUserCount, "2");
assert.match(english.languageUsers, /John Agent/);

for (const column of SKILLS_LANGUAGES_PREFERRED_COLUMNS) {
  assert.ok(Object.hasOwn(billing, column), `missing column ${column}`);
}

const skillsDef = getExportById("skills");
assert.equal(skillsDef.rowShape, "skills-languages");
assert.ok(skillsDef.usersListPath.includes("expand="));

const csv = buildCsvFromRows(rows, { preferredColumns: SKILLS_LANGUAGES_PREFERRED_COLUMNS });
assert.match(csv, /Billing,skill-1,active/);

console.log("test-skills-languages-export.mjs: ok");