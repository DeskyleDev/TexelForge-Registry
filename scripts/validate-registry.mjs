import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const RECIPES_DIR = path.join(ROOT_DIR, 'registry', 'recipes');

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KNOB_KEY_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
const FORBIDDEN_GLSL = [
  { re: /^\s*#/m, label: 'preprocessor directive (#version/#define)' },
  { re: /\bvoid\s+main\b/, label: 'void main()' },
  { re: /\buniform\b/, label: 'uniform declaration' },
  { re: /\blayout\s*\(/, label: 'layout(...) qualifier' },
  { re: /\bwhile\b/, label: 'while loop' },
  { re: /\bdo\s*\{/, label: 'do-while loop' },
  { re: /\bdiscard\b/, label: 'discard statement' },
  { re: /\b(outAlbedo|outSurface|outEmissive)\b/, label: 'direct MRT output write' },
];

const files = fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith('.json')).sort();
if (files.length === 0) {
  console.error('No recipe JSON files found in registry/recipes/.');
  process.exit(1);
}

const seenIds = new Set();
let errors = 0;

for (const file of files) {
  const fullPath = path.join(RECIPES_DIR, file);
  let recipe;
  try {
    recipe = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    console.error(`[FAIL] ${file}: Invalid JSON — ${err.message}`);
    errors++;
    continue;
  }

  const fileIssues = [];
  if (typeof recipe.id !== 'string' || !ID_RE.test(recipe.id)) {
    fileIssues.push('id must be kebab-case (e.g. "scifi-hull-v2")');
  } else if (seenIds.has(recipe.id)) {
    fileIssues.push(`duplicate id "${recipe.id}"`);
  } else {
    seenIds.add(recipe.id);
  }

  if (typeof recipe.name !== 'string' || !recipe.name.trim()) {
    fileIssues.push('missing non-empty "name"');
  }
  if (!recipe.knobs || typeof recipe.knobs !== 'object' || Object.keys(recipe.knobs).length === 0) {
    fileIssues.push('must declare at least 1 knob');
  } else {
    for (const key of Object.keys(recipe.knobs)) {
      if (!KNOB_KEY_RE.test(key)) {
        fileIssues.push(`invalid knob key "${key}"`);
      }
    }
  }

  if (typeof recipe.glslBody !== 'string' || !recipe.glslBody.trim()) {
    fileIssues.push('missing non-empty "glslBody"');
  } else {
    for (const rule of FORBIDDEN_GLSL) {
      if (rule.re.test(recipe.glslBody)) {
        fileIssues.push(`forbidden GLSL construct: ${rule.label}`);
      }
    }
  }

  if (fileIssues.length > 0) {
    console.error(`[FAIL] ${file}:\n  - ${fileIssues.join('\n  - ')}`);
    errors++;
  } else {
    console.log(`[PASS] ${file} (${recipe.id})`);
  }
}

if (errors > 0) {
  console.error(`\nRegistry validation failed with ${errors} invalid file(s).`);
  process.exit(1);
}

console.log(`\nAll ${files.length} registry recipe(s) passed schema & GPU safety validation.`);
