#!/usr/bin/env node
/**
 * i18n key checker.
 *
 * Scans the source tree for translation usages, then compares them with every
 * locale catalogue:
 *   - a key used in code but missing from a language is an error
 *   - a key present in the catalogues but never used is an error
 *   - a key present in one language and absent from another is an error
 *   - a usage without the "namespace:" prefix is an error
 *
 * Exit code is 0 only when all four checks pass.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DEFAULT_SOURCE = join(ROOT, 'src');
const DEFAULT_LOCALES = join(ROOT, 'src', 'locales');
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];
const SCRIPT_EXTENSIONS = ['.js', '.jsx', '.mjs', '.cjs'];
const IGNORED_DIRS = new Set(['node_modules', 'dist', 'coverage', '.git']);

function parseArgs(argv) {
  const options = { source: DEFAULT_SOURCE, locales: DEFAULT_LOCALES, json: false, jsonPath: null };
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === '--src') {
      options.source = resolve(ROOT, argv[index + 1]);
      index += 1;
    } else if (flag === '--locales') {
      options.locales = resolve(ROOT, argv[index + 1]);
      index += 1;
    } else if (flag === '--json') {
      options.json = true;
      const next = argv[index + 1];
      if (next && !next.startsWith('-')) {
        options.jsonPath = resolve(ROOT, next);
        index += 1;
      }
    } else if (flag === '--help' || flag === '-h') {
      console.log('usage: pnpm i18n:check [--src <dir>] [--locales <dir>] [--json]');
      process.exit(0);
    } else {
      console.error(`unknown argument: ${flag}`);
      process.exit(2);
    }
  }
  return options;
}

function walk(directory, extensions, collected = []) {
  for (const entry of readdirSync(directory)) {
    if (IGNORED_DIRS.has(entry)) continue;
    const full = join(directory, entry);
    if (statSync(full).isDirectory()) {
      walk(full, extensions, collected);
    } else if (extensions.includes(full.slice(full.lastIndexOf('.')))) {
      collected.push(full);
    }
  }
  return collected;
}

function flatten(prefix, value, target) {
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix === '' ? key : `${prefix}.${key}`;
    if (entry !== null && typeof entry === 'object' && !Array.isArray(entry)) {
      flatten(path, entry, target);
    } else {
      target.push(path);
    }
  }
}

function readCatalogue(localeDirectory, language) {
  const directory = join(localeDirectory, language);
  const entries = readdirSync(directory, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => join(entry.parentPath, entry.name));
  const keys = new Set();
  for (const file of files) {
    // The namespace is the file name: src/locales/<language>/modules/members.json
    // and src/locales/<language>/common.json are both addressed as <namespace>:<key>.
    const namespace = file.slice(file.lastIndexOf('\\') + 1).replace(/\.json$/, '');
    const lines = [];
    flatten('', JSON.parse(readFileSync(file, 'utf8')), lines);
    for (const line of lines) keys.add(`${namespace}:${line}`);
  }
  return { language, keys };
}

const USAGE_PATTERNS = [
  // t('common:actions.submit') / t("errors:server.unknown", { ... })
  /\bt\(\s*['"`]([A-Za-z0-9_.:-]+)['"`]/g,
  // <T k="members:column.name" /> / <T k={'settings:title'} />
  /<T\s[^>]*?\bk=\{?\s*['"`]([A-Za-z0-9_.:-]+)['"`]/g,
  // i18n.getFixedT(language)('common:app.name')
  /getFixedT\([^)]*\)\(\s*['"`]([A-Za-z0-9_.:-]+)['"`]/g,
];

function collectUsages(sourceDirectory) {
  const usages = new Map();
  for (const file of walk(sourceDirectory, SOURCE_EXTENSIONS)) {
    const code = readFileSync(file, 'utf8');
    for (const pattern of USAGE_PATTERNS) {
      pattern.lastIndex = 0;
      let match = pattern.exec(code);
      while (match !== null) {
        const key = match[1];
        const locations = usages.get(key) ?? [];
        locations.push(relative(ROOT, file));
        usages.set(key, locations);
        match = pattern.exec(code);
      }
    }
  }
  return usages;
}

function describe(list, limit = 40) {
  const shown = list.slice(0, limit);
  const lines = shown.map((entry) => `  - ${entry}`);
  if (list.length > limit) lines.push(`  ... and ${list.length - limit} more`);
  return lines;
}

function main() {
  const options = parseArgs(process.argv.slice(2));

  let languageDirectories;
  try {
    languageDirectories = readdirSync(options.locales, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    console.error(`cannot read locale directory ${options.locales}: ${error.message}`);
    process.exit(1);
  }
  if (languageDirectories.length === 0) {
    console.error(`no locale directories found in ${options.locales}`);
    process.exit(1);
  }

  const catalogues = languageDirectories.map((language) =>
    readCatalogue(options.locales, language),
  );
  const usages = collectUsages(options.source);

  const malformed = [...usages.keys()].filter((key) => !key.includes(':')).sort();
  const missing = [];
  const unused = [];
  const uneven = [];

  for (const key of [...usages.keys()].filter((entry) => entry.includes(':')).sort()) {
    for (const catalogue of catalogues) {
      if (!catalogue.keys.has(key)) {
        missing.push(`${catalogue.language}  ${key}  (used in ${usages.get(key)[0]})`);
      }
    }
  }

  const union = new Set();
  for (const catalogue of catalogues) {
    for (const key of catalogue.keys) union.add(key);
  }
  for (const key of [...union].sort()) {
    if (!usages.has(key)) unused.push(key);
    const absent = catalogues.filter((catalogue) => !catalogue.keys.has(key));
    if (absent.length > 0) {
      const present = catalogues.filter((catalogue) => catalogue.keys.has(key));
      for (const catalogue of absent) {
        uneven.push(`${key}  present in ${present.map((entry) => entry.language).join(', ') || 'none'}  missing in ${catalogue.language}`);
      }
    }
  }

  const totalKeys = union.size;
  const totalUsages = usages.size;
  const report = {
    languages: languageDirectories,
    keys: totalKeys,
    usages: totalUsages,
    malformed,
    missing,
    unused,
    uneven,
    ok: malformed.length + missing.length + unused.length + uneven.length === 0,
  };

  if (options.jsonPath) {
    mkdirSync(dirname(options.jsonPath), { recursive: true });
    writeFileSync(options.jsonPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(`i18n check: ${totalKeys} keys, ${totalUsages} usages, ok=${report.ok}`);
    console.log(`report written to ${relative(ROOT, options.jsonPath)}`);
  } else if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`i18n check: ${languageDirectories.length} languages (${languageDirectories.join(', ')}), ${totalKeys} keys, ${totalUsages} usages`);
    if (malformed.length > 0) {
      console.log(`\nMalformed keys (missing "namespace:" prefix): ${malformed.length}`);
      for (const line of describe(malformed)) console.log(line);
    }
    if (missing.length > 0) {
      console.log(`\nMissing keys: ${missing.length}`);
      for (const line of describe(missing)) console.log(line);
    }
    if (uneven.length > 0) {
      console.log(`\nKeys not present in every language: ${uneven.length}`);
      for (const line of describe(uneven)) console.log(line);
    }
    if (unused.length > 0) {
      console.log(`\nUnused keys: ${unused.length}`);
      for (const line of describe(unused)) console.log(line);
    }
    console.log(report.ok ? '\ni18n check passed' : '\ni18n check failed');
  }

  process.exit(report.ok ? 0 : 1);
}

main();
