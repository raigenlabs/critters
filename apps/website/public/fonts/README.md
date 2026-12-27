# Hero Display Font (`OffBit Outra`)

**OffBit** (Power Type™ Foundry) is a commercial typeface and is not bundled in this open-source repository.

To activate the exact sharp-edged **OffBit Outra** font on the hero headline (`CRITTERS / FOR THE WEB`), place your licensed font file in this directory:

- `apps/website/public/fonts/OffBit-Outra.woff2` *(preferred)*
- or `apps/website/public/fonts/OffBit-Outra.ttf` / `OffBit-Outra.otf`

`@font-face` in `apps/website/src/styles/index.css` will load `/fonts/OffBit-Outra.*` automatically at `font-weight: 700` with crisp pixel rendering (`font-synthesis: none`). Until the file is added, the hero falls back to `Tiny5`.
