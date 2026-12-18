import assert from "node:assert/strict";
import {
  mapPhoneToDetailRow,
  PHONE_DETAILS_PREFERRED_COLUMNS,
  formatStationRecording,
} from "../src/lib/exports/phone-details-export.js";
import { getExportById, listDefaultBatchExportIds } from "../src/lib/exports/export-registry.js";
import { buildCsvFromRows } from "../src/lib/exports/rows-to-csv.js";

const samplePhone = {
  name: "jdoe_webRTC",
  id: "phone-1",
  state: "active",
  division: { name: "Home", id: "div-home" },
  site: { name: "Main Site", id: "site-1" },
  phoneBaseSettings: { name: "WebRTC Settings", id: "pbs-1" },
  hardwareName: "WebRTC",
  hardwareId: "webrtc-hw",
  webRtcUser: { name: "John Doe", id: "user-1" },
  dateCreated: "2024-01-01T00:00:00Z",
  dateModified: "2025-06-01T00:00:00Z",
  properties: {
    phone_label: {
      value: { instance: "Desk A" },
    },
  },
  lines: [
    {
      id: "line-1",
      name: "Line 1",
      edgeGroup: { name: "Edge East", id: "edge-1" },
      lineBaseSettings: { name: "Standard Line", id: "lbs-1" },
      loggedInUser: { name: "John Doe", id: "user-1" },
      defaultForUser: { name: "John Doe", id: "user-1" },
      extensions: [{ address: "+15551234001" }],
      properties: {
        station_recording_enabled: {
          value: { instance: true },
        },
        hardware_mac: {
          value: { instance: "00:11:22:33:44:55" },
        },
      },
    },
    {
      id: "line-2",
      name: "Line 2",
      extensions: [{ address: "+15551234002" }],
      properties: {
        "station remote address": {
          value: { instance: "+15559876543" },
        },
      },
    },
  ],
};

const row = mapPhoneToDetailRow(samplePhone);

for (const column of PHONE_DETAILS_PREFERRED_COLUMNS) {
  assert.ok(Object.hasOwn(row, column), `missing column ${column}`);
}

assert.equal(row.lineCount, "2");
assert.match(row.extensions, /\+15551234001/);
assert.match(row.extensions, /\+15551234002/);
assert.match(row.loggedInUsers, /John Doe/);
assert.match(row.edgeGroups, /Edge East/);
assert.equal(row.stationRecording, "true | false");
assert.match(row.macAddress, /00:11:22:33:44:55/);
assert.match(row.remoteAddress, /\+15559876543/);
assert.match(row.phoneProperties, /phone_label=Desk A/);

const mixedRecordingPhone = {
  ...samplePhone,
  lines: [
    samplePhone.lines[0],
    {
      id: "line-quiet",
      name: "Quiet",
      properties: {},
    },
  ],
};
assert.equal(formatStationRecording(mixedRecordingPhone), "true | false");

const phonesDef = getExportById("phones");
assert.ok(phonesDef);
assert.equal(phonesDef.rowShape, "phone-details");
assert.ok(listDefaultBatchExportIds().includes("phones"));
assert.match(phonesDef.listPath, /expand=/);

const csv = buildCsvFromRows([row], { preferredColumns: PHONE_DETAILS_PREFERRED_COLUMNS });
assert.match(csv, /jdoe_webRTC,phone-1,active/);

console.log("test-phone-details-export.mjs: ok");