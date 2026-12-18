import assert from "node:assert/strict";
import {
  filterPromptsByType,
  mapPromptsToSystemDetailRows,
  mapPromptsToUserDetailRows,
} from "../src/lib/exports/prompts-detail-export.js";

const prompts = [
  {
    id: "u1",
    name: "Welcome",
    description: "Hi",
    type: "user",
    dateCreated: "2024-01-01",
    resources: [
      { id: "en-us", language: "en-US", ttsString: "Hello", text: "Hello", mediaUri: "https://a.wav", uploadStatus: "COMPLETE" },
    ],
  },
  {
    id: "s1",
    name: "SystemTone",
    description: "",
    type: "system",
    resources: [{ id: "en-us", ttsString: "Beep", uploadStatus: "COMPLETE" }],
  },
  { id: "u2", name: "NoType", resources: [] },
];

assert.equal(filterPromptsByType(prompts, "user").length, 2);
assert.equal(filterPromptsByType(prompts, "system").length, 1);

const userRows = mapPromptsToUserDetailRows(prompts);
assert.equal(userRows.length, 2);
assert.equal(userRows[0].name, "Welcome");
assert.equal(userRows[0].resourceCount, "1");
assert.equal(userRows[0].languages, "en-us");
assert.equal(userRows[0].mediaUris, "https://a.wav");
assert.equal(userRows[1].name, "NoType");
assert.equal(userRows[1].type, "");

const systemRows = mapPromptsToSystemDetailRows(prompts);
assert.equal(systemRows.length, 1);
assert.equal(systemRows[0].name, "SystemTone");
assert.equal(systemRows[0].type, "system");

console.log("test-prompts-detail-export: ok");