# Landing hero photo

The landing page looks for one file here:

```
assets/images/hero/landing-hero.jpg
```

Save it as **1920 × 1080, under 600 KB**. Until the file exists the hero keeps its blue gradient and no credit line is shown, so the site is never broken by a missing picture.

The file's details (alt text, credit, licence, status) live in one place only: `HERO` in `js/content.js`. Fill those in before the photo goes live:

- **alt**: one line describing the photo, read aloud by screen readers.
- **credit**: who took it or where it came from.
- **licence**: for example "My own photo", "CC BY 4.0", "Used with permission".
- **source**: a link or note showing where it came from.
- **status**: `verified` once the credit, licence and source are real. Leave it as `needs source` until then.

House rules for every picture on the site:

- JPG or WebP.
- At most 1600 px wide, under 400 KB (the hero is the one exception at under 600 KB).
- File names lowercase with hyphens, for example `lagos-market.jpg`.
- Only your own photos, licensed photos, or photos you have written permission to use. Never download a picture from another website and use it here.
