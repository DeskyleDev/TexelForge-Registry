import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const REGISTRY_DIR = path.join(ROOT_DIR, 'registry');
const RECIPES_DIR = path.join(REGISTRY_DIR, 'recipes');
const CATALOG_PATH = path.join(REGISTRY_DIR, 'catalog.json');

const REPO = 'DeskyleDev/TexelForge-Registry';
const CDN_BASE = `https://cdn.jsdelivr.net/gh/${REPO}@main/registry`;

const files = fs
  .readdirSync(RECIPES_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

const materials = [];
const seenIds = new Set();

for (const file of files) {
  const fullPath = path.join(RECIPES_DIR, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const recipe = JSON.parse(raw);

  if (!recipe.id || !recipe.name || !recipe.glslBody || !recipe.knobs) {
    throw new Error(`Invalid recipe in ${file}: missing required fields (id, name, knobs, glslBody).`);
  }
  if (seenIds.has(recipe.id)) {
    throw new Error(`Duplicate recipe id "${recipe.id}" in ${file}.`);
  }
  seenIds.add(recipe.id);

  materials.push({
    id: recipe.id,
    name: recipe.name,
    description: recipe.description ?? '',
    category: recipe.category ?? 'realistic-pbr',
    tags: Array.isArray(recipe.tags) ? recipe.tags : ['stylized'],
    recipePath: `recipes/${file}`,
    recipeBytes: Buffer.byteLength(raw, 'utf8'),
    knobCount: Object.keys(recipe.knobs).length,
    hasEmissive: /\bemissive\s*=/.test(recipe.glslBody),
    cdnMaps: recipe.cdnMaps ?? null,
  });
}

const catalog = {
  schema: 'texelforge/registry/v1',
  version: '1.0.0',
  repo: REPO,
  cdnBase: CDN_BASE,
  updatedAt: new Date().toISOString(),
  count: materials.length,
  materials,
};

fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
console.log(`Built registry/catalog.json with ${materials.length} material(s).`);
