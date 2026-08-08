export type NormalizeOptions = {
  lowercase: boolean;
  collapseBlankLines: boolean;
  keepTrailingWhitespace: boolean;
};

export const defaultOptions: NormalizeOptions = {
  lowercase: false,
  collapseBlankLines: true,
  keepTrailingWhitespace: false,
};

export function normalizeNewlines(input: string): string {
  return input.replace(/\r\n?/g, "\n");
}

export function normalizeUnicode(input: string): string {
  return input.normalize("NFKC");
}

export function trimLineEnds(input: string): string {
  const lines = input.split("\n");
  const trimmed = lines.map((line) => line.replace(/[ \t]+$/u, ""));
  return trimmed.join("\n");
}

export function collapseBlankLines(input: string): string {
  return input.replace(/\n{3,}/gu, "\n\n");
}

export function normalizePrompt(
  input: string,
  options: NormalizeOptions = defaultOptions,
): string {
  let text = normalizeNewlines(input);
  text = normalizeUnicode(text);
  if (!options.keepTrailingWhitespace) {
    text = trimLineEnds(text);
  }
  if (options.collapseBlankLines) {
    text = collapseBlankLines(text);
  }
  text = text.trim();
  if (options.lowercase) {
    text = text.toLowerCase();
  }
  return text;
}

export function previewText(input: string, limit = 40): string {
  const flat = input.replace(/\s+/gu, " ").trim();
  if (flat.length <= limit) {
    return flat;
  }
  return flat.slice(0, limit) + "...";
}
