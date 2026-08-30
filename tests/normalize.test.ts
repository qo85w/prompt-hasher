import assert from "node:assert/strict";
import test from "node:test";

import {
  collapseBlankLines,
  normalizeNewlines,
  normalizePrompt,
  previewText,
  trimLineEnds,
} from "../src/normalize.ts";

test("normalizeNewlines converts CRLF and lone CR", () => {
  assert.equal(normalizeNewlines("a\r\nb\rc"), "a\nb\nc");
});

test("trimLineEnds removes spaces before newlines", () => {
  assert.equal(trimLineEnds("a  \nb\t\nc"), "a\nb\nc");
});

test("collapseBlankLines keeps a single blank line", () => {
  assert.equal(collapseBlankLines("a\n\n\n\nb"), "a\n\nb");
});

test("normalizePrompt applies the default pipeline", () => {
  assert.equal(normalizePrompt("  Hello\r\n\r\n\r\nWorld  "), "Hello\n\nWorld");
});

test("normalizePrompt can keep blank runs and lowercase", () => {
  const text = normalizePrompt("A\n\n\n\nB", {
    lowercase: true,
    collapseBlankLines: false,
    keepTrailingWhitespace: false,
  });
  assert.equal(text, "a\n\n\n\nb");
});

test("previewText flattens whitespace and truncates", () => {
  assert.equal(previewText("a  b\nc"), "a b c");
  assert.equal(previewText("abcdefghij", 5), "abcde...");
});
