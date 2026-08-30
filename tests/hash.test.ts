import assert from "node:assert/strict";
import test from "node:test";

import { buildDigest, digestText, shortDigest } from "../src/hash.ts";
import { defaultOptions } from "../src/normalize.ts";

test("digestText is stable across line endings", () => {
  const lf = digestText("prompt body\n");
  const crlf = digestText("prompt body\r\n");
  assert.equal(lf, crlf);
  assert.equal(lf.length, 64);
});

test("digestText ignores trailing spaces by default", () => {
  assert.equal(digestText("line   \n"), digestText("line\n"));
});

test("digestText changes when the body changes", () => {
  assert.notEqual(digestText("alpha"), digestText("beta"));
});

test("lowercase option folds case before hashing", () => {
  const folded = digestText("RPC Timeout", { ...defaultOptions, lowercase: true });
  assert.equal(folded, digestText("rpc timeout", { ...defaultOptions, lowercase: true }));
});

test("shortDigest validates the requested length", () => {
  const full = digestText("body");
  assert.equal(shortDigest(full, 8).length, 8);
  assert.throws(() => shortDigest(full, 3), RangeError);
  assert.throws(() => shortDigest(full, 100), RangeError);
});

test("buildDigest reports normalized byte size", () => {
  const digest = buildDigest("rpc-timeout.md", "RPC  timeout\r\n", defaultOptions, 10);
  assert.equal(digest.file, "rpc-timeout.md");
  assert.equal(digest.short.length, 10);
  assert.equal(digest.full.startsWith(digest.short), true);
  assert.equal(digest.normalizedBytes, 12);
});
