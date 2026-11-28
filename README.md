# TexelForge Registry

**Open-Source Procedural PBR Material Registry for Web 3D & AI Coding Agents.**

This repository is the public material registry for **TexelForge**. Instead of downloading heavy multi-megabyte texture archives or burning AI tokens writing fragile GLSL shaders from scratch, developers and AI agents can fetch lightweight (~3–5 KB), deterministic, **100% seamless procedural PBR recipes** over CDN and bake all **8 PBR maps** locally on the GPU (`Base Color`, `Normal Map`, `ORM (RGB)`, `AO`, `Roughness`, `Metallic`, `Height`, `Emissive`).

---

## CDN Endpoints (CORS-Free via jsDelivr)

- **Catalog Index (JSON):**  
  `https://cdn.jsdelivr.net/gh/DeskyleDev/TexelForge-Registry@main/registry/catalog.json`
- **Individual Recipe Pattern:**  
  `https://cdn.jsdelivr.net/gh/DeskyleDev/TexelForge-Registry@main/registry/recipes/<id>.json`
- **AI Agent Discovery Guide:**  
  [llms.txt](./llms.txt)

---

## Included Materials

| ID | Name | Category | Emissive |
| --- | --- | --- | --- |
| `scifi-chamfered-hull-v2` | Sci-Fi Chamfered Hull | `scifi-hardsurface` | Yes |
| `obsidian-copper-plasma-core` | Obsidian Copper Plasma Core | `scifi-hardsurface` | Yes |
| `silicon-gold-trace-emerald-led` | Silicon Gold Trace & Emerald LED | `scifi-hardsurface` | Yes |
| `industrial-hazard-grate-amber` | Hazard Steel Grate & Amber Core | `scifi-hardsurface` | Yes |
| `sterile-acoustic-wave-panel` | Sterile Acoustic Wave Panel | `architectural-clean` | Yes |

---

## Hybrid Mode Architecture

1. **Procedural Mode (Default · Open Source):**  
   Fetch ~3–5 KB JSON recipe → bake all 8 seamless PBR maps on GPU via WebGL2 MRT (16-bit surface height, parametric knobs).
2. **Pre-Baked CDN Mode (Optional · Production):**  
   Entries with `cdnMaps` populated can serve pre-baked `.webp` / `.ktx2` textures directly for instant mobile/production loading with zero runtime GPU baking.

---

## Contributing a New Material (PR Workflow)

Every material you contribute helps AI agents and 3D developers worldwide reuse it without regenerating shaders from scratch!

1. Create & tune your material in **TexelForge Studio**.
2. Open **Export Maps → JSON Recipe → Download PR JSON** (`<id>.json`).
3. Upload `<id>.json` into [`registry/recipes/`](./registry/recipes/) via a Pull Request.
4. **Automated GitHub Actions CI** validates JSON schema, unique `id`, knob identifiers, and GPU shader safety (`scripts/validate-registry.mjs`) and checks `registry/catalog.json` (`scripts/build-registry-index.mjs`).

### Local Validation Commands
```bash
node scripts/validate-registry.mjs
node scripts/build-registry-index.mjs
```
