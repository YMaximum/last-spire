# Sprite style guide

The look every PixelLab sprite must match. The approved reference is
`public/sprites/enemies/swarmer/south.png` (issue #48, approved 2026-12-07). Every entry
in `public/sprites/manifest.json` records its prompt, seed and date.

## Identity

Last Spire's enemies and towers are **arcane machinery**: clockwork constructs with
riveted plates, jointed metal limbs and glowing gold runes. They are not organic monsters
or realistic insects, and they never copy another game's characters or art.

## Camera and size

| Asset            | Canvas                      | View                 | Directions     | Animations  |
| ---------------- | --------------------------- | -------------------- | -------------- | ----------- |
| Regular enemies  | 32×32                       | high top-down (~35°) | 4 (S, E, N, W) | idle, walk  |
| Bosses           | 64×64                       | high top-down        | 4              | idle, walk  |
| Spire and towers | to be decided in #52        | high top-down        | 1              | subtle idle |
| Arena ground     | tiles, to be decided in #53 | top-down             | n/a            | none        |

- **Rendering:** sprites are scaled with nearest-neighbour only (`imageSmoothingEnabled = false`), to the classic draw size (`radius × 3.2` world units), and drawn centred on the enemy.
- **Shadow:** the game draws the ground shadow, so sprites must have a transparent background and no shadow of their own.
- **Facing:** the south view faces the viewer straight on, because it is also the reference for rotation.

## Palette

Every sprite is generated with an explicit `palette`. The shared colours are:

| Colour     | Hex       | Use                                                 |
| ---------- | --------- | --------------------------------------------------- |
| Outline    | `#142c31` | 1px outline around the silhouette                   |
| Deep metal | `#2a4940` | Shadowed plates and seams **inside** the silhouette |
| Mid metal  | `#3d6762` | Limbs, undersides, edge-lit outlines (see below)    |
| Brass      | `#c5b27b` | Rivets, joints, trim                                |
| Rune gold  | `#ffdc8c` | Eyes, runes, cores (the brightest accent)           |

Each role adds its own body pair (base and highlight), taken from the classic renderer so
roles stay recognisable when the art style is switched:

| Role     | Base      | Highlight |
| -------- | --------- | --------- |
| swarmer  | `#739d86` | `#b1c999` |
| runner   | `#cd9575` | `#edc5a1` |
| armored  | `#688b91` | `#b5c4b4` |
| ranged   | `#ad7a91` | `#edb1b1` |
| support  | `#779b8e` | `#c2e2ac` |
| splitter | `#9b9b61` | `#d5d796` |
| elite    | `#b78d66` | `#f0cb8c` |
| boss     | `#8d6c89` | `#f5b6bb` |

Tower bodies use the classic tower colours (bastion `#eac88c`, pyre `#ff985c`, tempest
`#b5b5ff`, glacier `#94e8ed`, verdant `#b4df7c`, null `#d39df5`, monolith `#c2e3db`),
with the shared outline, metal, brass and gold.

The stage grounds the sprites must read against are `#102b2b` (stage 1, the hardest),
`#2c292a` and `#1f2437`.

## Rules

1. **Outline:** a 1px `#142c31` outline around the silhouette. No anti-aliasing against transparency.
2. **Light:** from the top-left. Plates use their role base, the highlight sits on top-left edges, and deep metal goes in seams and on bottom-right faces.
3. **Edge-light:** thin parts (legs, antennae, spikes) are drawn in mid metal `#3d6762` or lighter, never deep metal, so they still read on the stage 1 ground. Check this on every contact sheet.
4. **One focal accent:** each sprite gets a single brightest point in rune gold (eye, core or rune), which tells the player where the enemy is facing.
5. **Silhouette first:** each role must be identifiable from its silhouette alone at 1×. Don't separate roles by colour only.
6. **No text and no UI** (health bars, status icons) inside sprites; the game draws those.

## Generation recipe

1. **Non-humanoid bodies** (most enemies): draw the south view with `create_image_pro_flash` at the final size, using the palette above and the reference sprite as `style_image`. Try 2–3 seeds.
2. **Rotation:** `create_character` mode `v3` with the approved south view as the reference image, `view: "high top-down"` and `n_directions: 4` (32px costs 1 generation). The south rotation comes back unchanged.
3. **Animation:** `animate_character` with `mode: "pixminimax"`, the four directions, `keep_first_frame: false` and the palette above passed as `palette`: an 8-frame walk and a 4-frame idle cost 1 generation per direction each.
   Download the frames from the character ZIP at `api.pixellab.ai/mcp/characters/<id>/download`; the image CDN host is not on the environment's allowlist.
4. **Prompt template:** `Single small enemy sprite for a top-down tower-defense game, seen from a high top-down camera, facing south toward the viewer. "<Role>": <arcane clockwork construct description>. <Silhouette features>. One glowing gold <eye/core/rune>. Clean readable silhouette, 1px dark teal outline, simple two-tone shading lit from the top-left. Centered, transparent background, no ground shadow, no text.`
5. **Review:** composite the candidates on all three stage grounds at 1×, 2× and 4× with the game shadow, and share the sheet in chat (never commit it). Fix rule violations with exact pixel edits rather than regenerating: map stray colours to the nearest palette entry, then apply the edge-light rule automatically by recolouring deep metal outside a 3×3 morphological opening of the alpha mask (the body survives the opening; thin limbs do not). Record the user's approval on the issue.
6. **Record:** commit the approved PNGs and add a manifest entry with the prompt, seed, date, any post-processing and the approval.

## Manifest (schema v2)

`public/sprites/manifest.json` lists every sprite PNG, and `tests/sprites.test.ts` fails if a file is unlisted, the wrong size, semi-transparent or off its palette. Paths are relative to `public/sprites/`.

```json
{
  "id": "enemy.swarmer",
  "kind": "swarmer",
  "size": [32, 32],
  "frames": { "south": "enemies/swarmer/south.png", "east": "…", "north": "…", "west": "…" },
  "animations": {
    "walk": { "fps": 10, "frames": { "south": ["enemies/swarmer/walk/south/0.png", "…"] } },
    "idle": { "fps": 6, "frames": { "south": ["…"] } }
  },
  "palette": ["#142c31", "…"],
  "source": { "…": "generator, prompts, dates and post-processing" },
  "approved": "date and issue"
}
```

`frames` holds one still per facing; the renderer uses it when a clip is missing. A moving enemy plays `walk`, while a still or stunned one plays `idle`.
