#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

import { buildDigest, DEFAULT_SHORT_LENGTH, type PromptDigest } from "./hash.ts";
import { defaultOptions, type NormalizeOptions } from "./normalize.ts";

const USAGE = `usage: phash [options] <file-or-dir>...

options:
  --short <n>      digest prefix length (default ${DEFAULT_SHORT_LENGTH}, min 6)
  --lower          lowercase the prompt before hashing
  --keep-trailing  keep trailing spaces on each line
  --no-collapse    keep runs of blank lines as written
  --json           print a JSON array instead of plain lines
  -h, --help       show this message`;

export type ParsedArgs = {
  paths: string[];
  shortLength: number;
  json: boolean;
  help: boolean;
  options: NormalizeOptions;
};

export function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = {
    paths: [],
    shortLength: DEFAULT_SHORT_LENGTH,
    json: false,
    help: false,
    options: { ...defaultOptions },
  };
  let index = 0;
  while (index < argv.length) {
    const arg = argv[index];
    if (arg === "--short") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error("--short needs a value");
      }
      parsed.shortLength = Number.parseInt(value, 10);
      if (!Number.isInteger(parsed.shortLength)) {
        throw new Error("--short needs an integer");
      }
      index += 2;
      continue;
    }
    if (arg === "--lower") {
      parsed.options.lowercase = true;
      index += 1;
      continue;
    }
    if (arg === "--keep-trailing") {
      parsed.options.keepTrailingWhitespace = true;
      index += 1;
      continue;
    }
    if (arg === "--no-collapse") {
      parsed.options.collapseBlankLines = false;
      index += 1;
      continue;
    }
    if (arg === "--json") {
      parsed.json = true;
      index += 1;
      continue;
    }
    if (arg === "-h" || arg === "--help") {
      parsed.help = true;
      index += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    }
    parsed.paths.push(arg);
    index += 1;
  }
  return parsed;
}

export function expandPaths(paths: string[]): string[] {
  const files: string[] = [];
  for (const entry of paths) {
    const stats = statSync(entry);
    if (stats.isDirectory()) {
      const names = readdirSync(entry)
        .filter((name) => extname(name) === ".md")
        .sort();
      for (const name of names) {
        files.push(join(entry, name));
      }
    } else {
      files.push(entry);
    }
  }
  return files;
}

export function run(argv: string[], write: (line: string) => void): number {
  let parsed: ParsedArgs;
  try {
    parsed = parseArgs(argv);
  } catch (error) {
    write(`error: ${(error as Error).message}`);
    return 2;
  }
  if (parsed.help) {
    write(USAGE);
    return 0;
  }
  if (parsed.paths.length === 0) {
    write(USAGE);
    return 2;
  }
  let files: string[];
  try {
    files = expandPaths(parsed.paths);
  } catch (error) {
    write(`error: ${(error as Error).message}`);
    return 1;
  }
  const digests: PromptDigest[] = [];
  for (const file of files) {
    try {
      const text = readFileSync(file, "utf8");
      digests.push(buildDigest(basename(file), text, parsed.options, parsed.shortLength));
    } catch (error) {
      write(`error: ${file}: ${(error as Error).message}`);
      return 1;
    }
  }
  if (parsed.json) {
    write(JSON.stringify(digests, null, 2));
    return 0;
  }
  for (const digest of digests) {
    write(`${digest.short}  ${digest.file}  ${digest.normalizedBytes}b`);
  }
  return 0;
}

if (process.argv[1] && process.argv[1].endsWith("cli.ts")) {
  const code = run(process.argv.slice(2), (line) => {
    process.stdout.write(`${line}\n`);
  });
  process.exitCode = code;
}
