---
description: Extract component tokens from a Figma SVG export
argument-hint: <file.svg> [component-name]
allowed-tools: Read, Write, Edit, Bash(node:*), Bash(npm run:*), Glob, Grep
model: opus
---

Extract component tokens from the SVG: **$ARGUMENTS**

With no file given, take the most recent `.svg` under `input/` (subfolders included). With no
component name, derive it from the filename (`tabs.svg` → `tab`) and say so in the report.

The **layer** comes from the folder the SVG sits in: `input/atoms/`, `input/molecules/` or
`input/organisms/`. An SVG directly in `input/` is an atom. Say which layer was used in the
report.

## Procedure

1. Read `docs/token-rules.md` in full. That is the contract; what follows is only the order
   of operations.
2. Run `npm run check`. If `tokens.json` itself has errors, stop and say so — it has to be
   fixed in Figma and re-exported first.
3. Read the SVG. Parse the `<g id="prop=value, prop=value">` groups into a variant matrix.
   The dashed `#9747FF` frame is Figma's section wrapper, not part of the component.
4. From each variant take: fill, stroke and its width, corner radius, bounding box, shadows,
   padding, and text if it is not outlined. A shadow is `feOffset dx/dy` for `shadow-x/y`,
   **2 × `feGaussianBlur stdDeviation`** for `shadow-blur` (Figma exports half the blur), and
   the alpha in the last `feColorMatrix` row for its colour (§3).
5. Diff the variants per §5: the base state at the root, only differences in folders, folders
   nested with variants / sizes / states in order; parts can occur at any level (§4).
6. Resolve every dimension against its scale in §3. Classify every colour — do not match by eye:

   ```
   npm run color -- "#0083C9" "#F2F2F2"
   npm run color -- "#F2F2F2" --role=semantic.background.hover
   ```

   Every colour references a semantic role. When the case blocks (B, D, E, or C with no role),
   reference the role the colour should have, named by its meaning, and get its JSON with
   `npm run color -- "<hex>" --role=semantic.<group>.<name>`.

   Leave `description` out of every token. Write it only under the conditions of §2 — colour
   cases A2, B, C, D, E, a dimension rounded onto its scale, or one inferred rather than
   measured — and then always as `TODO: …`.

7. Write `generated/<layer>/<component>.json` — a fragment shaped `{ "<component>": { … } }`,
   with no layer wrapper. The folder is what tells `merge` where the fragment goes.
8. Run `npm run check -- generated/<layer>/<component>.json`. Fix every error except missing
   semantic roles — those are expected when a colour is not covered, and they are the point:
   they keep the fragment out of `tokens.json` until Figma has the role.
9. Print the report per §9: added / changed; **blocked** — the missing roles and primitives as
   ready-to-paste JSON, and a plain statement that the fragment cannot be merged until they
   exist in Figma; open questions; what the SVG did not carry, including the text style to use.
10. **Stop there.** Do not merge — a person runs
    `npm run merge -- generated/<layer>/<component>.json`.

## Do not

- do not reference a primitive colour or write a hex literal in a component — reference the
  semantic role, existing or missing;
- do not skip a token because its colour is missing from the system;
- do not substitute a near colour silently: case C carries a `TODO` with the original hex;
- do not change a component's colour for the sake of tidier semantics — case A2 references by
  colour;
- do not write font styling (`font-*`, letter-spacing) — name the text style in the report;
  component line-height may reference primitive.typography.line-height as in the design system;
- do not edit `tokens.json`, `primitive` or `semantic`; only `generated/`;
- do not write a fragment into a different layer than its SVG's folder;
- do not glue a size onto a folder name (`icon-xs`) — nest it (`icon/xs`);
- do not invent values the SVG does not carry;
- do not write a `description` that is not a `TODO: ` note, and never an empty one.
