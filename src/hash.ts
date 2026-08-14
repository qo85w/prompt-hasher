import { createHash } from "node:crypto";

import {
  defaultOptions,
  normalizePrompt,
  previewText,
  type NormalizeOptions,
} from "./normalize.ts";

export const HASH_ALGORITHM = "sha256";
export const DEFAULT_SHORT_LENGTH = 12;
export const MIN_SHORT_LENGTH = 6;

export type PromptDigest = {
  file: string;
  full: string;
  short: string;
  preview: string;
  normalizedBytes: number;
};

export function digestText(
  text: string,
  options: NormalizeOptions = defaultOptions,
): string {
  const normalized = normalizePrompt(text, options);
  return createHash(HASH_ALGORITHM).update(normalized, "utf8").digest("hex");
}

export function shortDigest(
  full: string,
  length: number = DEFAULT_SHORT_LENGTH,
): string {
  if (!Number.isInteger(length)) {
    throw new RangeError(`short length must be an integer, got ${length}`);
  }
  if (length < MIN_SHORT_LENGTH) {
    throw new RangeError(`short length must be at least ${MIN_SHORT_LENGTH}`);
  }
  if (length > full.length) {
    throw new RangeError(`short length ${length} exceeds digest width ${full.length}`);
  }
  return full.slice(0, length);
}

export function buildDigest(
  file: string,
  text: string,
  options: NormalizeOptions = defaultOptions,
  shortLength: number = DEFAULT_SHORT_LENGTH,
): PromptDigest {
  const full = digestText(text, options);
  const normalized = normalizePrompt(text, options);
  return {
    file,
    full,
    short: shortDigest(full, shortLength),
    preview: previewText(normalized),
    normalizedBytes: Buffer.byteLength(normalized, "utf8"),
  };
}
