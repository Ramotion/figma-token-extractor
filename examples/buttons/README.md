# Experimental button extraction

`ramotion-buttons.svg` is a Figma re-export of the fixed-width illustration in
`../figma/ramotion-buttons.svg`. It has four variants and five states, with outlined
text. `button.draft.json` is the unapproved output of a Claude Code run.

```bash
npm run check -- examples/buttons/button.draft.json
```

Expected: one missing role, `semantic.background.transparent`, and two TODO notes.
The nonzero exit status is intentional. Do not merge this draft as-is.

Known review issues:

- Horizontal padding was inferred as 32px from distance to outlined glyphs. The
  source CSS uses 12px; the 112px sample width was imposed for illustration layout.
- A transparent background role was proposed to override the base background.
  The existing ghost CSS component already sets `background-color: transparent`;
  whether a token is necessary depends on the consumer's inheritance model.
- Only md text buttons are shown. Other sizes, icons and loading states are absent;
  `--prune` would incorrectly remove their existing tokens.

This fixture documents uncertainty and merge blocking, not a reference extraction.
