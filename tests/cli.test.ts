import assert from "node:assert/strict";
import test from "node:test";

import { parseArgs } from "../src/cli.ts";

test("parseArgs defaults to twelve character prefixes", () => {
  const parsed = parseArgs(["prompts/"]);
  assert.equal(parsed.shortLength, 12);
  assert.equal(parsed.json, false);
  assert.deepEqual(parsed.paths, ["prompts/"]);
});

test("parseArgs reads flags in any order", () => {
  const parsed = parseArgs(["--json", "--short", "16", "--lower", "prompts/a.md"]);
  assert.equal(parsed.json, true);
  assert.equal(parsed.shortLength, 16);
  assert.equal(parsed.options.lowercase, true);
});

test("parseArgs rejects unknown options", () => {
  assert.throws(() => parseArgs(["--nope"]), /unknown option/);
});
