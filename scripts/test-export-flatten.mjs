import assert from "node:assert/strict";
import { flattenRow, getByPath } from "../src/lib/exports/flatten-row.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";
import { getExportById, listDefaultBatchExportIds } from "../src/lib/exports/export-registry.js";
import {
  BULK_CATALOG_WIDE_FLATTEN_OPTIONS,
  entitiesToRows,
  resolveCsvPreferredColumns,
} from "../src/lib/exports/catalog-export-service.js";

assert.equal(getByPath({ division: { name: "Home" } }, "division.name"), "Home");

const flat = flattenRow(
  { name: "Q1", id: "abc", division: { name: "East", id: "div-1" }, memberCount: 3 },
  { preferredColumns: ["name", "id", "division.name", "memberCount"] }
);

assert.deepEqual(flat, {
  name: "Q1",
  id: "abc",
  "division.name": "East",
  memberCount: 3,
});

const csv = buildCsvFromRows([flat], { preferredColumns: ["name", "id", "division.name", "memberCount"] });
assert.match(csv, /name,id,division.name,memberCount/);
assert.match(csv, /Q1,abc,East,3/);

assert.ok(getExportById("divisions"));
assert.ok(listDefaultBatchExportIds().includes("wrapup-codes"));

const wideFlat = flattenRow(
  { name: "Q1", id: "abc", division: { name: "East", id: "div-1" }, memberCount: 3 },
  BULK_CATALOG_WIDE_FLATTEN_OPTIONS
);
assert.ok(Object.keys(wideFlat).length > 4);
assert.equal(wideFlat["division.name"], "East");

const divisionRows = entitiesToRows(
  [{ name: "Home", id: "div-1", home: true, description: "Primary" }],
  getExportById("divisions")
);
assert.ok(divisionRows[0].description);
assert.equal(resolveCsvPreferredColumns(getExportById("divisions")).length, 0);
assert.ok(resolveCsvPreferredColumns(getExportById("users")).length > 10);
assert.ok(resolveCsvPreferredColumns(getExportById("phones")).length > 10);
assert.ok(resolveCsvPreferredColumns(getExportById("queues")).length > 10);
assert.ok(resolveCsvPreferredColumns(getExportById("skills")).length > 5);

console.log("test-export-flatten.mjs: ok");
