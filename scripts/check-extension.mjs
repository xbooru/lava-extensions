#!/usr/bin/env node
/**
 * Quick static check of a Lava extension/plugin source folder against the
 * public "stone passport". It is a helper, not a replacement for acceptance
 * and a real phone test.
 *
 * Usage: node scripts/check-extension.mjs lava-starter
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const targetArg = args.find((arg) => !arg.startsWith('--'));
if (!targetArg) {
  console.error('Usage: node scripts/check-extension.mjs <extension-folder>');
  process.exit(2);
}

const target = path.resolve(process.cwd(), targetArg);
const errors = [];
const warnings = [];
function error(message) { errors.push(message); }
function warn(message) { warnings.push(message); }

if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) {
  console.error(`Not a folder: ${target}`);
  process.exit(2);
}

const manifestPath = path.join(target, 'manifest.json');
const mainPath = path.join(target, 'main.js');
const readmePath = path.join(target, 'README.md');
let manifest = null;
if (!fs.existsSync(manifestPath)) error('manifest.json missing');
else {
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { error(`manifest.json is not valid JSON: ${e.message}`); }
}
if (!fs.existsSync(mainPath)) error('main.js missing');
if (!fs.existsSync(readmePath)) warn('README.md missing');

const semver = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
if (manifest && typeof manifest === 'object' && !Array.isArray(manifest)) {
  for (const key of ['id', 'name', 'version', 'description', 'author', 'minAppVersion', 'isDesktopOnly']) {
    if (manifest[key] === undefined || manifest[key] === '') error(`manifest.${key} is required`);
  }
  if (typeof manifest.id === 'string' && !/^[a-z][a-z0-9-]{2,63}$/.test(manifest.id)) {
    error('manifest.id must be lowercase latin with digits/hyphens, 3–64 chars');
  }
  if (typeof manifest.id === 'string' && manifest.id !== path.basename(target)) {
    warn(`folder name "${path.basename(target)}" differs from id "${manifest.id}" (catalog zip should match id)`);
  }
  if (manifest.name !== undefined && (typeof manifest.name !== 'string' || !manifest.name.trim())) error('manifest.name must be a non-empty string');
  if (typeof manifest.version === 'string' && !semver.test(manifest.version)) error('manifest.version must be semver (x.y.z)');
  if (typeof manifest.description === 'string' && manifest.description.length > 500) error('manifest.description longer than 500 chars');
  if (typeof manifest.minAppVersion === 'string' && !semver.test(manifest.minAppVersion)) error('manifest.minAppVersion must be semver (e.g. 0.6.0)');
  if (manifest.isDesktopOnly === true) warn('isDesktopOnly=true: hidden on phone');
  if (manifest.isDesktopOnly !== undefined && typeof manifest.isDesktopOnly !== 'boolean') error('manifest.isDesktopOnly must be boolean');
}

let main = '';
if (fs.existsSync(mainPath)) {
  main = fs.readFileSync(mainPath, 'utf8');
  if (!main.trim()) error('main.js is empty');
  if (Buffer.byteLength(main, 'utf8') > 512 * 1024) warn('main.js is larger than 512 KB — check loading cost on phone');
  try {
    execFileSync(process.execPath, ['--check', mainPath], { stdio: 'pipe' });
  } catch (e) {
    error(`node --check failed: ${String(e.stderr || e.message).split('\n')[0]}`);
  }
}

/** Remove JS comments and string/template literals; keep newlines for line numbers. */
function maskCode(code) {
  let out = '';
  let i = 0;
  let state = 'normal';
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (state === 'normal') {
      if (c === '/' && n === '/') { state = 'line'; out += '  '; i += 2; continue; }
      if (c === '/' && n === '*') { state = 'block'; out += '  '; i += 2; continue; }
      if (c === "'" || c === '"' || c === '`') { state = c === "'" ? 'single' : c === '"' ? 'double' : 'template'; out += ' '; i++; continue; }
      out += c; i++; continue;
    }
    if (state === 'line') { out += c === '\n' ? '\n' : ' '; i++; if (c === '\n') state = 'normal'; continue; }
    if (state === 'block') {
      if (c === '*' && n === '/') { state = 'normal'; out += '  '; i += 2; continue; }
      out += c === '\n' ? '\n' : ' '; i++; continue;
    }
    const quote = state === 'single' ? "'" : state === 'double' ? '"' : '`';
    if (c === '\\') {
      out += ' ';
      if (i + 1 < code.length) out += code[i + 1] === '\n' ? '\n' : ' ';
      i += 2; continue;
    }
    if (c === quote) { state = 'normal'; out += ' '; i++; continue; }
    out += c === '\n' ? '\n' : ' '; i++; continue;
  }
  return out;
}

/** Remove only JS comments, keep strings/CSS for layout checks. */
function stripComments(code) {
  let out = '';
  let i = 0;
  let state = 'normal';
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (state === 'normal') {
      if (c === '/' && n === '/') { state = 'line'; out += '  '; i += 2; continue; }
      if (c === '/' && n === '*') { state = 'block'; out += '  '; i += 2; continue; }
      if (c === "'" || c === '"' || c === '`') { state = c === "'" ? 'single' : c === '"' ? 'double' : 'template'; out += c; i++; continue; }
      out += c; i++; continue;
    }
    if (state === 'line') { if (c === '\n') { state = 'normal'; out += '\n'; } else out += ' '; i++; continue; }
    if (state === 'block') {
      if (c === '*' && n === '/') { state = 'normal'; out += '  '; i += 2; continue; }
      out += c === '\n' ? '\n' : ' '; i++; continue;
    }
    const quote = state === 'single' ? "'" : state === 'double' ? '"' : '`';
    if (c === '\\') { out += c; if (i + 1 < code.length) out += code[i + 1]; i += 2; continue; }
    if (c === quote) { state = 'normal'; out += c; i++; continue; }
    out += c; i++;
  }
  return out;
}

const forbiddenGlobals = [
  ['window', /\bwindow\b/, 'window'],
  ['document', /\bdocument\b/, 'document'],
  ['localStorage', /\blocalStorage\b/, 'localStorage'],
  ['sessionStorage', /\bsessionStorage\b/, 'sessionStorage'],
  ['indexedDB', /\bindexedDB\b/, 'indexedDB'],
  ['fetch()', /\bfetch\s*\(/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['WebSocket', /\bWebSocket\b/],
  ['EventSource', /\bEventSource\b/],
  ['Worker', /\bWorker\b/],
  ['navigator', /\bnavigator\b/, 'navigator'],
  ['importScripts', /\bimportScripts\b/],
  ['eval()', /\beval\s*\(/],
  ['new Function', /\bnew\s+Function\b/],
];

const maskedCode = maskCode(main);
// A wrapper may intentionally shadow a sandboxed global with a local, container-scoped shim
// (e.g. the vendored Varka UI in lava-shift). Downgrade those to warnings.
const localShims = new Set();
for (const [name] of [['window'], ['document'], ['localStorage'], ['sessionStorage'], ['indexedDB'], ['navigator']]) {
  if (new RegExp(`\\b(?:var|let|const)\\s+${name}\\b`).test(maskedCode)) localShims.add(name);
}
const maskedLines = maskedCode.split('\n');
for (let i = 0; i < maskedLines.length; i++) {
  for (const [label, regex, shimName] of forbiddenGlobals) {
    if (!regex.test(maskedLines[i])) continue;
    if (shimName && localShims.has(shimName)) {
      warn(`main.js:${i + 1}: local shim "${label}" detected — verify it is container-scoped and does not touch core DOM`);
    } else {
      error(`main.js:${i + 1}: forbidden global/API "${label}" (use the app.* public API and container.ownerDocument)`);
    }
  }
}

const rawCode = stripComments(main);
const rawLines = rawCode.split('\n');
for (let i = 0; i < rawLines.length; i++) {
  const line = rawLines[i];
  if (/position\s*:\s*(?:fixed|sticky)\b/i.test(line)) error(`main.js:${i + 1}: position:fixed/sticky is forbidden (keep overlays inside own screen flow)`);
  if (/(?:100dvh|100vh)\b/i.test(line)) error(`main.js:${i + 1}: 100vh/100dvh is forbidden as screen height; fill the passed container instead`);
  if (/position\s*:\s*absolute\b/i.test(line)) warn(`main.js:${i + 1}: position:absolute — allowed only for internal elements inside own content, never as a screen overlay`);
  if (/https?:\/\//i.test(line) && !/https?:\/\/www\.w3\.org\//i.test(line)) {
    warn(`main.js:${i + 1}: external URL in code/assets — extensions must work offline; external resources are not allowed in product UI`);
  }
}

// Passport rule 5: no gray/colored covers around icons. Scan CSS-like rules and
// remember the final background per icon/tile/option class (later rules win).
const lastCoverBackground = new Map();
const cssRule = /([^{}]+)\{([^{}]*)\}/g;
let cssMatch;
while ((cssMatch = cssRule.exec(rawCode))) {
  const selector = cssMatch[1];
  const declaration = cssMatch[2];
  const backgrounds = [...declaration.matchAll(/background(?:-color)?\s*:\s*([^;]+)/gi)];
  if (!backgrounds.length) continue;
  const classes = [...selector.matchAll(/\.([A-Za-z0-9_-]*(?:tile|option|icon)[A-Za-z0-9_-]*)/gi)]
    .map((hit) => hit[1].toLowerCase());
  for (const cls of new Set(classes)) {
    lastCoverBackground.set(cls, backgrounds[backgrounds.length - 1][1].trim());
  }
}
const transparentBackground = /^(?:transparent|none|unset|initial|inherit|rgba?\(\s*0\s*,\s*0\s*,\s*0\s*(?:,\s*0\s*)?\)|#[0-9a-f]{6}00)$/i;
for (const [cls, value] of lastCoverBackground) {
  if (!transparentBackground.test(value)) {
    warn(`CSS .${cls}: background "${value}" — gray/colored covers around icons are forbidden by passport (п.5); icon buttons must be background-free`);
  }
}

console.log(`Passport check: ${target}`);
if (errors.length) {
  console.log(`  ERRORS (${errors.length}):`);
  for (const e of errors) console.log(`   - ${e}`);
}
if (warnings.length) {
  console.log(`  warnings (${warnings.length}):`);
  for (const w of warnings) console.log(`   - ${w}`);
}
if (!errors.length) console.log(`  OK: manifest, syntax, public-API-only and container-safe layout checks passed${warnings.length ? ' (with warnings)' : ''}.`);
process.exit(errors.length ? 1 : 0);
