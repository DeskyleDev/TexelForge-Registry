# TexelForge Registry

Open-source procedural PBR material registry for **TexelForge** (`schema: texelforge/registry/v1`).

Each material is stored as a lightweight (~3–6 KB) deterministic JSON recipe containing parametric knobs and tileable WebGL2 GLSL logic that bakes into 8 synchronized PBR maps (`albedo`, `normal`, `orm`, `ao`, `roughness`, `metallic`, `height`, `emissive`).

## CDN Endpoints (CORS-free via jsDelivr)

- **Catalog Index:**  
  `https://cdn.jsdelivr.net/gh/DeskyleDev/TexelForge-Registry@main/registry/catalog.json`
- **Recipe JSON Pattern:**  
  `https://cdn.jsdelivr.net/gh/DeskyleDev/TexelForge-Registry@main/registry/recipes/<id>.json`

## Structure

```text
registry/
├── catalog.json          # Auto-generated index of all validated materials
└── recipes/
    └── <id>.json         # Individual procedural PBR material recipe
```

## Quick Usage

```ts
import {
  ProceduralPBRBaker,
  validateAndCompileRecipe,
  getDefaultKnobValues,
} from '@texelforge/core';
import { createProceduralThreeMaterial } from '@texelforge/three';

const recipe = await fetch(
  'https://cdn.jsdelivr.net/gh/DeskyleDev/TexelForge-Registry@main/registry/recipes/japanese-tatami-floor.json'
).then((r) => r.json());

const baker = new ProceduralPBRBaker();
const compiled = validateAndCompileRecipe(recipe, baker);
if (!compiled.ok) throw new Error(compiled.errorLog);

const baked = baker.bake(
  compiled.material,
  getDefaultKnobValues(compiled.material),
  1024
);
const pbr = createProceduralThreeMaterial(baked, { uvRepeat: 2 });
```

## Adding a Material Recipe

1. Add a new `<id>.json` file inside `registry/recipes/`.
2. Validate all recipes and rebuild `catalog.json`:
   ```bash
   npm run registry:validate
   npm run registry:build
   ```
3. Commit both the new recipe file and the updated `registry/catalog.json`.

## License

MIT
