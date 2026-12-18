import assert from "node:assert/strict";
import {
  mapQueueToExtraRow,
  QUEUES_EXTRA_PREFERRED_COLUMNS,
} from "../src/lib/exports/queues-extra-export.js";
import { getExportById } from "../src/lib/exports/export-registry.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";

const sampleQueue = {
  name: "Support",
  id: "queue-1",
  division: { name: "Home", id: "div-1" },
  description: "Tier 1",
  memberCount: 12,
  dateCreated: "2024-01-01T00:00:00Z",
  acwSettings: {
    wrapupCode: { name: "Resolved", id: "wrap-1" },
    timeoutMs: 30000,
  },
  skillEvaluationMethod: "MOST_SKILLFUL",
  callRoutingMethod: "Bullseye",
  queueRoutingMethod: "PRIORITIZED",
  routingRules: [{ operator: "GT", threshold: 5, waitSeconds: 30 }],
  bullseye: { rings: [{ actions: [{}], targets: [{}, {}] }] },
  mediaSettings: { call: { enabled: true }, chat: { enabled: false } },
  enableManualAssignment: true,
  enableTranscription: false,
};

const row = mapQueueToExtraRow(sampleQueue);

for (const column of QUEUES_EXTRA_PREFERRED_COLUMNS) {
  assert.ok(Object.hasOwn(row, column), `missing column ${column}`);
}

assert.equal(row.routingRulesCount, "1");
assert.match(row.routingRulesSummary, /GT:5/);
assert.equal(row.bullseyeRingCount, "1");
assert.match(row.mediaSettingsSummary, /call=true/);

const queuesDef = getExportById("queues");
assert.equal(queuesDef.rowShape, "queue-extra");
assert.ok(queuesDef.gchModules.includes("Queues - Extra"));

const csv = buildCsvFromRows([row], { preferredColumns: QUEUES_EXTRA_PREFERRED_COLUMNS });
assert.match(csv, /Support,queue-1,Home/);

console.log("test-queues-extra-export.mjs: ok");