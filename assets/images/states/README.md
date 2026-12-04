# State crest images — drop-in folder

The state page header (`assets/images/states/` slot) shows a round crest image
when the file below exists, and a clean state monogram (first letter, brand
blue) when it does not. Nothing is invented: **no crest files are bundled**,
because official crests must come from official sources.

## How it works

- File name must match **exactly** (lowercase, spaces become hyphens):
  e.g. `akwa-ibom.png`, `cross-river.png`, `fct.png`.
- Any square image works; it is displayed in a 54 px circle on the state page
  (a square PNG with a transparent background looks best).
- If a file is missing or broken, the monogram shows instead — the page never
  breaks.
- The state grid tiles deliberately keep the Nigerian flag (a national symbol,
  not a state one) — no action needed there.

## The 37 files to add (one per state + FCT)

- `abia.png`
- `adamawa.png`
- `akwa-ibom.png`
- `anambra.png`
- `bauchi.png`
- `bayelsa.png`
- `benue.png`
- `borno.png`
- `cross-river.png`
- `delta.png`
- `ebonyi.png`
- `edo.png`
- `ekiti.png`
- `enugu.png`
- `fct.png`
- `gombe.png`
- `imo.png`
- `jigawa.png`
- `kaduna.png`
- `kano.png`
- `katsina.png`
- `kebbi.png`
- `kogi.png`
- `kwara.png`
- `lagos.png`
- `nasarawa.png`
- `niger.png`
- `ogun.png`
- `ondo.png`
- `osun.png`
- `oyo.png`
- `plateau.png`
- `rivers.png`
- `sokoto.png`
- `taraba.png`
- `yobe.png`
- `zamfara.png`

## Sourcing rules (important)

1. Use only official or properly licensed images: the state government's own
   website or press releases, or a Wikimedia file whose licence page you check.
2. Never screenshot a crest from a random blog.
3. Keep a note of where each file came from (date + URL) — this project records
   a source for every piece of content, crests included.
4. Do not draw or generate "coats of arms" and pass them off as official:
   that would be invented content about real states.

## After adding files

No code change needed — refresh the page (Ctrl+Shift+R) and the crest appears.
