// Static sweep for LLM UI smells: decoration and copy that exist to look impressive rather
// than to orient the person using the screen.
//
// Usage (from the repository or app root):
//   bun <skill>/scripts/scanSmells.ts [--json out.json] [--ignore <substring>]... <path>...
//
// Every finding is a candidate, not a verdict. The smell catalog in SKILL.md decides each
// one: keep it when the element is motivated (it communicates state or hierarchy), and
// record why.

import {readdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {extname, join, relative} from "node:path";

export interface SmellFinding {
  file: string;
  line: number;
  match: string;
  smell: number;
  rule: string;
  snippet: string;
}

interface LineRule {
  smell: number;
  rule: string;
  pattern: RegExp;
  /** Only report when the match sits inside a string literal or JSX text. */
  copyOnly?: boolean;
}

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".css", ".html"]);
const SKIPPED_DIRECTORIES = new Set([
  "node_modules",
  "dist",
  "build",
  ".expo",
  "coverage",
  "ios",
  "android",
  "__snapshots__",
  ".git",
  "docs",
]);
const DEFAULT_IGNORES = [
  ".test.",
  ".spec.",
  ".isolated.",
  "bunSetup.",
  "playwright.config.",
  "/e2e/",
  "/test/",
  "/scripts/",
  "store/apiSdk.ts",
  "store/syncDbSdk.ts",
  "openApiSdk.ts",
  ".d.ts",
];

const MARKETING_VERBS =
  "elevate|supercharg\\w*|unleash\\w*|streamlin\\w*|empower\\w*|unlock (?:the|your)|transform (?:the|your)|seamless(?:ly)?|intuitive|cutting[- ]edge|next[- ]gen(?:eration)?|effortless(?:ly)?|revolutioni[sz]\\w*|game[- ]chang\\w*|harness the power|world[- ]class|blazing(?:ly)? fast|it'?s not just";

const LINE_RULES: LineRule[] = [
  {
    smell: 1,
    rule: "eyebrow: numbered or slashed section label",
    pattern: /(?:^|["'`>]\s*)(?:\/\/\s+[A-Z]{2,}|0\d\s*[—–-]\s*[A-Z]{2,})/,
    copyOnly: true,
  },
  {
    smell: 1,
    rule: "eyebrow: monospace label font",
    pattern: /fontFamily\s*[:=]\s*\{?\s*["'`][^"'`]*\b(?:mono|Mono|Courier|Menlo|Consolas)\b/,
  },
  {
    smell: 2,
    rule: "leakage: copy describes the stack, build, or pipeline",
    pattern:
      /\b(?:client[- ]side|server[- ]side|in your browser|processed locally|built with|powered by|written in|no mocks|real services|webassembly|wasm|react hooks|websocket|mongodb|mongoose|expo router|in the queue|not processed yet|queued for processing)\b/i,
    copyOnly: true,
  },
  {
    smell: 3,
    rule: "telemetry: looping or pulsing animation",
    pattern: /\bAnimated\.loop\(|\bwithRepeat\(|@keyframes\s+\w*pulse|animation(?:Name)?\s*:\s*["'`][^"'`]*(?:pulse|ping|glow)/i,
  },
  {
    smell: 3,
    rule: "telemetry: perpetual-state badge text",
    pattern:
      /\b(?:Badge|Pill|Chip|StatusDot)\b[^>]*\b(?:value|text|label|title)\s*=\s*\{?\s*["'`](?:live|active|online|verified|synced|ready|system ready|all systems go|operational|secure|connected)["'`]/i,
  },
  {
    smell: 4,
    rule: "aurora: gradient fill",
    pattern: /\bLinearGradient\b|\bRadialGradient\b|(?:linear|radial|conic)-gradient\(/,
  },
  {
    smell: 4,
    rule: "aurora: blur or glass effect",
    pattern: /\bBlurView\b|backdropFilter|backdrop-filter|filter\s*:\s*["'`]?blur\(/,
  },
  {
    smell: 4,
    rule: "aurora: glow shadow",
    pattern: /shadowRadius\s*:\s*(?:[2-9]\d|\d{3,})\b|box-shadow\s*:[^;]*\b(?:[3-9]\d|\d{3,})px\b/,
  },
  {
    smell: 6,
    rule: "emoji in UI copy",
    pattern: /\p{Extended_Pictographic}/u,
    copyOnly: true,
  },
  {
    smell: 7,
    rule: "performative copy",
    pattern: new RegExp(`\\b(?:${MARKETING_VERBS})\\b`, "i"),
    copyOnly: true,
  },
  {
    smell: 7,
    rule: "welcome-back / greeting filler",
    pattern: /\b(?:welcome back|ready to|let'?s get started|you'?re all set|let'?s go)\b/i,
    copyOnly: true,
  },
  {
    smell: 8,
    rule: "tasteful-AI: editorial serif or display mono font",
    pattern: /\b(?:Fraunces|Playfair|Cormorant|Instrument Serif|JetBrains Mono|IBM Plex Mono|Space Grotesk|Space Mono|DM Serif)\b/,
  },
];

const HEX = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

const parseHex = (hex: string): {h: number; s: number; l: number} => {
  const raw = hex.slice(1);
  const full = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) {
    return {h: 0, l, s: 0};
  }
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === r) {
    h = ((g - b) / d) % 6;
  } else if (max === g) {
    h = (b - r) / d + 2;
  } else {
    h = (r - g) / d + 4;
  }
  return {h: (h * 60 + 360) % 360, l, s};
};

const hexSmell = (hex: string): {smell: number; rule: string} | undefined => {
  const {h, s, l} = parseHex(hex);
  if (h >= 245 && h <= 290 && s >= 0.35 && l >= 0.3 && l <= 0.75) {
    return {rule: "aurora: indigo/violet color", smell: 4};
  }
  if (h >= 25 && h <= 55 && s >= 0.2 && s <= 0.7 && l >= 0.94 && l < 0.995) {
    return {rule: "tasteful-AI: cream / oatmeal paper background", smell: 8};
  }
  if (h >= 10 && h <= 25 && s >= 0.35 && s <= 0.7 && l >= 0.4 && l <= 0.6) {
    return {rule: "tasteful-AI: terracotta / clay accent", smell: 8};
  }
  return undefined;
};

const isCommentLine = (line: string): boolean => {
  const trimmed = line.trim();
  return (
    trimmed.startsWith("//") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("{/*")
  );
};

// Strings and JSX text on one line: quoted literals plus text between `>` and `<`.
const copySegments = (line: string): string[] => {
  const segments: string[] = [];
  for (const match of line.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)) {
    const value = match[2];
    // Skip import paths, testIDs, style keys and other identifiers with no spaces.
    if (/^[\w./@:-]*$/.test(value)) {
      continue;
    }
    segments.push(value);
  }
  for (const match of line.matchAll(/>([^<>{}]+)</g)) {
    segments.push(match[1]);
  }
  const trimmed = line.trim();
  // A bare line inside JSX children: prose with spaces, not an object key or argument.
  const isJsxTextLine =
    /^[A-Za-z][^<>{}=;()]*$/.test(trimmed) &&
    trimmed.includes(" ") &&
    !/^[\w$.]+\??\s*:\s/.test(trimmed) &&
    !trimmed.endsWith(",");
  if (isJsxTextLine) {
    segments.push(trimmed);
  }
  return segments;
};

const isIgnored = (path: string, ignores: string[]): boolean => {
  return ignores.some((ignore) => path.includes(ignore));
};

const walk = (path: string, ignores: string[], files: string[]): void => {
  const stats = statSync(path);
  if (stats.isFile()) {
    if (SOURCE_EXTENSIONS.has(extname(path)) && !isIgnored(path, ignores)) {
      files.push(path);
    }
    return;
  }
  for (const entry of readdirSync(path)) {
    if (SKIPPED_DIRECTORIES.has(entry)) {
      continue;
    }
    walk(join(path, entry), ignores, files);
  }
};

// Card nested inside Card (card inception), tracked by open/close depth per file.
// Returns true when the JSX opening tag starting at `start` ends in `/>`, skipping over
// `{...}` attribute expressions that may contain `>`.
const isSelfClosingTag = (text: string, start: number): boolean => {
  let braces = 0;
  for (let i = start; i < text.length; i += 1) {
    const char = text[i];
    if (char === "{") {
      braces += 1;
    } else if (char === "}") {
      braces -= 1;
    } else if (char === ">" && braces === 0) {
      return text[i - 1] === "/";
    }
  }
  return false;
};

const scanNestedCards = (file: string, lines: string[]): SmellFinding[] => {
  const findings: SmellFinding[] = [];
  const text = lines.join("\n");
  const lineOf = (offset: number): number => text.slice(0, offset).split("\n").length;
  let depth = 0;
  for (const token of text.matchAll(/<(\/?)((?:[A-Z]\w*)?Card)\b/g)) {
    const [, closing, name] = token;
    const offset = token.index ?? 0;
    if (closing) {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth >= 1) {
      const line = lineOf(offset);
      findings.push({
        file,
        line,
        match: `<${name}>`,
        rule: "card inception: card inside a card",
        smell: 5,
        snippet: lines[line - 1].trim().slice(0, 160),
      });
    }
    if (!isSelfClosingTag(text, offset)) {
      depth += 1;
    }
  }
  return findings;
};

export const scanFile = (file: string, root: string): SmellFinding[] => {
  const rel = relative(root, file);
  const lines = readFileSync(file, "utf8").split("\n");
  const findings: SmellFinding[] = [];
  lines.forEach((line, index) => {
    if (isCommentLine(line) || /^\s*import\b/.test(line)) {
      return;
    }
    const copy = copySegments(line).join(" \u0000 ");
    for (const rule of LINE_RULES) {
      const haystack = rule.copyOnly ? copy : line;
      const match = haystack.match(rule.pattern);
      if (!match) {
        continue;
      }
      findings.push({
        file: rel,
        line: index + 1,
        match: match[0].trim(),
        rule: rule.rule,
        smell: rule.smell,
        snippet: line.trim().slice(0, 160),
      });
    }
    for (const hex of line.match(HEX) ?? []) {
      const smell = hexSmell(hex);
      if (!smell) {
        continue;
      }
      findings.push({
        file: rel,
        line: index + 1,
        match: hex,
        snippet: line.trim().slice(0, 160),
        ...smell,
      });
    }
  });
  if (extname(file) === ".tsx" || extname(file) === ".jsx") {
    findings.push(...scanNestedCards(rel, lines));
  }
  return findings;
};

const main = (): void => {
  const args = process.argv.slice(2);
  const ignores = [...DEFAULT_IGNORES];
  const paths: string[] = [];
  let jsonOut: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--json") {
      jsonOut = args[++i];
    } else if (args[i] === "--ignore") {
      ignores.push(args[++i]);
    } else {
      paths.push(args[i]);
    }
  }
  if (paths.length === 0) {
    console.error("usage: bun scanSmells.ts [--json out.json] [--ignore <substring>]... <path>...");
    process.exit(2);
  }
  const root = process.cwd();
  const files: string[] = [];
  for (const path of paths) {
    walk(path, ignores, files);
  }
  const findings = files.flatMap((file) => scanFile(file, root));
  findings.sort((a, b) => a.smell - b.smell || a.file.localeCompare(b.file) || a.line - b.line);
  if (jsonOut) {
    writeFileSync(jsonOut, JSON.stringify(findings, null, 2));
  }
  console.info(`| smell | file:line | rule | match |`);
  console.info(`| --- | --- | --- | --- |`);
  for (const finding of findings) {
    const match = finding.match.replaceAll("|", "\\|");
    console.info(`| ${finding.smell} | ${finding.file}:${finding.line} | ${finding.rule} | \`${match}\` |`);
  }
  console.info(`\n${findings.length} candidates in ${files.length} files`);
};

if (import.meta.main) {
  main();
}
