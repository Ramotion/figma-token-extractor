# token-extractor

Design-system component tokens are extracted here from Figma SVG exports. See `README.md`
for the pipeline and commands.

## Before touching tokens

`tokens.json` must be current before any extraction. If the design system changed in Figma
since it was last exported, refresh it first with the **Design Tokens** plugin — see
`README.md`, step 1, for the exact export settings — and make sure `npm run check` is clean.
Extracting against a stale `tokens.json` misclassifies colours, since `scripts/color.mjs`
compares against whatever palette and semantic roles happen to be in the file.

Read `docs/token-rules.md` in full. It is the contract, not a reference sheet: the
architecture, scales, naming inside a component, the colour policy and what blocks a merge.
Every rule in it is an error in `npm run check`.

Run `/tokens` on Opus. It is pinned in the command's own frontmatter, but if you are
extracting tokens without going through the command, use Opus anyway — classifying every
colour correctly and diffing variants without skipping a state is not reliable on a faster
model.

## Boundaries

- write component layers only (`atoms`, `molecules`, `organisms`), and only into
  `generated/<layer>/<component>.json` — the layer is the folder of the SVG in `input/`
  (`input/molecules/card.svg` → `generated/molecules/card.json`; a bare `input/x.svg` is an atom);
- never edit `tokens.json` by hand — `npm run merge` owns it, and the Figma export replaces it;
- never edit `primitive` or `semantic` — propose what they lack as JSON for Figma;
- a component colour references a semantic role, always. When none covers the colour,
  reference the role it should have and let the merge stay blocked — never fall back to a
  primitive reference or a hex literal;
- never skip a token; use text styles for font styling — name the text style in the report.
  Component line-height may reference primitive.typography.line-height, matching upstream.

## After changing the scripts

```bash
npm test
npm run check
```

Both must pass with no errors. Keep `docs/token-rules.md`, `README.md` and the vocabulary in
`scripts/lib.mjs` (folders, properties, scales) in sync — the docs describe exactly what the
validator enforces.
