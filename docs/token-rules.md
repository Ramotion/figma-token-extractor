# Token extraction rules

The contract the model follows when it writes component tokens, and the rules
`npm run check` enforces. Every rule here is checked by `scripts/check.mjs`; a fragment that
breaks any of them is never merged.

## 1. The architecture

`tokens.json` has three kinds of collection. Each one has one job, and references only ever
point **down** this list:

| Collection | Holds | May reference |
| --- | --- | --- |
| `atoms`, `molecules`, `organisms` | the tokens of one component each | colors → `semantic`; everything else → `primitive` |
| `semantic` | colors with a meaning: `text/primary`, `background/brand`, … | `primitive.color` only |
| `primitive` | raw values: the palette and every scale | nothing — literals only |

```
atoms / molecules / organisms
   │ colors                      │ sizes, spacing, radius, borders, effects
   ▼                             │
semantic (colors only)           │
   │                             │
   ▼                             ▼
primitive (raw values)
```

- There is no semantic layer for sizes: a padding of 12 means the same in every component, so
  components take dimensions straight from the primitive scale.
- A component never references another component's token.
- There are no other collections. A `theme` group, or anything else, is an error. Dark mode,
  when it comes, will be a second mode on `semantic`, not a new collection.
- The `*_inverse` groups in `semantic` (`text_inverse`, `background_inverse`, …) are roles for
  dark surfaces inside the light UI — a tooltip, for example. They are ordinary roles.

**The extractor writes component layers only** — `atoms`, `molecules` or `organisms`, picked by
the folder of the SVG: `input/<layer>/<name>.svg` → `generated/<layer>/<component>.json`. An SVG
directly in `input/` is an atom. It never writes `primitive` or `semantic`: what they lack is
reported as JSON for a person to add in Figma (§7).

## 2. Token shape

```json
{ "type": "color" | "dimension" | "string", "value": <literal | "{path.to.token}">, "description": "" }
```

A reference path starts at the root of the file and is dot-separated.

### `description` is left out by default

A token in a fragment has **no `description` field** — not even an empty string. It is written
only for an open question a person has to decide, always as a note that starts with `TODO: `:

| Condition | Note |
| --- | --- |
| colour case **A2** — the role that matches by colour is not the one expected by meaning | `TODO: case A2 - reads as background.hover, but that points at neutral.200 while the mockup uses neutral.100` |
| colour case **C** — a hair off a palette colour | `TODO: case C - original #F7F7F7, nearest neutral.50 (dE 0.006)` |
| colour cases **B**, **D**, **E** — no semantic role covers the colour (blocks the merge, §6) | `TODO: case B - #0083C9 is primitive.color.sky.600, no semantic role covers it` |
| a measured dimension that is not on its scale and was rounded to the nearest step | `TODO: measured 14px, spacing has 12 and 16` |
| a dimension inferred rather than measured (outlined text, §8) | `TODO: padding inferred from the 60x36 bounding box` |

Nothing else gets a description: no explanations of what a token is, no restating its value.
`npm run check` rejects any other description in a fragment, and an empty one.

When a later extraction no longer carries the note — the role was added, the mockup fixed —
`npm run merge` removes the old `TODO` from `tokens.json`. Descriptions written in Figma by
a person (anything that is not a `TODO:` note) are never touched.

## 3. Which scale a component dimension comes from

The scale is picked by **what the value is**, not by its number — `spacing/8` and `radius/8` are
both 8px, but only one of them is a radius.

| Property (last segment of the token) | Scale |
| --- | --- |
| `padding`, `padding-x`, `padding-y`, `padding-top` / `-right` / `-bottom` / `-left`, `gap` | `primitive.spacing.*` |
| `radius` | `primitive.radius.*` — a pill shape is `radius.full` |
| `border-size`, `divider-size`, `outline-size`, `underline-size`, `status-ring-size` | `primitive.border-weight.*` |
| `size`, `width`, `height` | `primitive.size.*` |
| `shadow-x`, `shadow-y`, `shadow-blur`, `shadow-spread` (also numbered shadows, e.g. `shadow-2-blur`), `blur` | `primitive.effect.*` |
| `offset`, `*-offset` | `primitive.spacing.*` |
| `line-height`, `*-line-height` | `primitive.typography.line-height.*` |
| `opacity` | `primitive.opacity.*` |

- Pixel values are whole numbers. A measured `0.5px` or `1.5px` is rounded to the nearest step
  of the scale and noted in the report.
- A value that is not on its scale is not invented: write the nearest step, add a `TODO` with
  the measured value, and propose the missing step in the report.
- `primitive.opacity` holds percentage steps (`opacity.50`); a measured opacity that is not a step
  is handled like any other value off its scale.
- **Shadows.** Figma exports a drop shadow as `<feOffset dx dy>` and `<feGaussianBlur
  stdDeviation>`, and `stdDeviation` is **half** of the blur set in Figma. `shadow-x` = `dx`,
  `shadow-y` = `dy`, `shadow-blur` = 2 × `stdDeviation`. The shadow colour is the last row of the
  final `<feColorMatrix>`: `0 0 0 0.04 0` is black at 4% → `#0000000a`.

## 4. Naming inside a component

```
<layer>.<component>.<part?>.<variant?>.<size?>.<state?>.<state?>.<property>
```

Every folder is optional. Variants, sizes and states nest in that order.
Part folders may appear at any level, as in the upstream slider tokens
(`blue/knob/width`, `hover/fill/background`). Prefer part → variant → size → state
for new extractions where possible.

| Folder kind | Vocabulary | Example |
| --- | --- | --- |
| part | anything not listed below: a piece of the component with a look of its own | `card/logo/size`, `value-popover/row/gap` |
| variant | `primary`, `primary-black`, `primary-blue`, `secondary`, `tertiary`, `ghost`, `outline`, `inverse`, `neutral`, `brand`, `icon`, `blue`, `gray` | `tag/secondary/background` |
| size | `xs`, `sm`, `md`, `lg`, `xl` | `tab/sm/padding-x` |
| state | `hover`, `pressed`, `active`, `focus`, `error`, `disabled`, `typing`, `loading`, `selected`, `checked`, `indeterminate` | `input/focus/border-color` |

- Two states nest in the order *persistent, then interactive*: `tag/secondary/active/hover/background`.
- A size is its own folder: `button/icon/xs/size`, never `button/icon-xs/size`.
- The tokens directly in the component folder are its default look. A folder holds **only** the
  properties that differ from the level above (§5); everything else is inherited.
- Component names follow Figma in kebab-case: `drag-n-drop`, not `dragNDrop`.
- Figma property **values** become folder names the same way: lower-case kebab-case, so
  `variant=primary_black` → `primary-black`, `state=Hover` → `hover`. A value that glues a
  variant and a size — `size=icon-xs` — is split into nested folders: `icon/xs`.

**Properties.** The last segment is the property. It is one of these, optionally with an element
prefix (`title-color`, `footer-padding-top`, `copy-icon-color`, `label-width`):

| Property | Type |
| --- | --- |
| `background`, `*-color` (`text-color`, `border-color`, `icon-color`, `shadow-color`, …) | color |
| every property in the §3 table | dimension |

Typography — `font-family`, `font-size`, `font-weight`, `letter-spacing` — is
**not** a component token. Text in the design system is set with text styles; name the text
style the mockup uses in the report. Existing component `line-height` tokens are supported
and must reference `primitive.typography.line-height` rather than `primitive.size`.

## 5. Diffing variants — the core rule

An SVG arrives with every state at once. A token is written **only for a difference**.

1. The base state is the one with every property off (`active=False, hover=No`), or, for a
   property with several values, at its default: `state=default`, `size=default` (or `md`),
   and the first variant the component lists as its default (`variant=primary_black` for a
   button). Everything in it lands at the root of the component. Name the base in the report;
   if no value reads as the default, say which one was taken.
2. Each further state is compared against the base; only the properties that changed go into
   its folder.
3. A combined state is compared against its nearest parent, not against the base:
   `active=True, hover=Yes` is compared against `active=True, hover=No`.

From `examples/tabs.svg`: `active=True, hover=Yes` differs from `active=True, hover=No` by a
border alone, so exactly `active.hover.border-color` and `active.hover.border-size` appear —
background and text color are not repeated.

## 6. Colors

A component color **always references a semantic role**. Never match by eye — run every hex
from the SVG through the classifier:

```
npm run color -- "#0083C9" "#F2F2F2"
npm run color -- "#F2F2F2" --role=semantic.background.hover    # the role expected by meaning
npm run color -- "#0A0A0A" --role=semantic.text.strong         # names a role that does not exist yet
```

It names one of these cases:

| Case | What it is | What to write | Blocks merge |
| --- | --- | --- | --- |
| **0** | `#9747FF` — Figma's section frame | nothing, ignore it | — |
| **A** | exact palette match, a semantic role covers it | that role; several roles → pick by meaning and state | no |
| **A2** | exact match, but the role expected by meaning points at another color | the role that matches **by color** + `TODO` about the mismatch | no |
| **C** | within ΔE 0.02 of a palette color that has a role (lost in a round-trip) | that role + `TODO` carrying the original hex | no |
| **B** | exact palette match, no semantic role covers it | the role it **should** have + `TODO` | **yes** |
| **C** | within ΔE 0.02 of a palette color with no role | the role it should have + `TODO` with the hex | **yes** |
| **D** | translucent | the role it should have + `TODO`; needs a new primitive with alpha too | **yes** |
| **E** | no palette color within ΔE 0.02 | the role it should have + `TODO`; needs a new primitive too | **yes** |

**Color accuracy wins** in A2: the reference follows the color, so the component does not change
appearance. The mismatch goes into the `TODO` and the report, and a person resolves it.

### When no role covers the color

The token is still written — with a reference to the role the color **should** have, named by
its meaning (`{semantic.text.strong}`, `{semantic.border.accent}`). That role does not exist
yet, so `npm run check` reports it as an error and `npm run merge` refuses the fragment.

The classifier prints the JSON to add in Figma — the semantic role and, for D and E, the new
primitive it points at. The loop:

1. the fragment references the missing role, the report lists it with the JSON;
2. a designer adds the role (and primitive) in Figma;
3. `tokens.json` is re-exported;
4. `npm run check` passes, and the same fragment merges unchanged.

Never work around a missing role by referencing a primitive or writing a hex literal — both are
errors. Never drop the token either: a dropped token vanishes silently and the Figma component
keeps an unbound property.

### Open questions

A `TODO:` note lives in the description of the token itself:

```json
{
  "type": "color",
  "value": "{semantic.text.accent}",
  "description": "TODO: case B - #0083C9 is primitive.color.sky.600, no semantic role covers it"
}
```

The note travels into Figma's variables panel, and `npm run check` lists every one. Notes do
not block a merge on their own — missing roles do. A colour in case A gets no note at all.

## 7. What blocks a merge

`npm run check` reports errors; `npm run merge` refuses a fragment with any of them:

| Rule | Example of the error |
| --- | --- |
| a component color references something other than `semantic` | `component color must reference semantic, found {primitive.color.sky.600}` |
| a component color is a hex literal | `literal color #123456; a component color must reference a semantic role` |
| the semantic role referenced does not exist yet | `semantic role {semantic.text.strong} does not exist yet` |
| a component dimension is a raw number | `raw value 12; reference a primitive instead` |
| a dimension comes from the wrong scale | `"radius" comes from primitive.radius, found {primitive.spacing.8}` |
| a component references another component | `references another component token {atoms.tag.background}` |
| the property is unknown, or has the wrong type | `unknown property "thickness"` |
| font styling in a component (except supported line-height) | `typography is a text style, not a component token` |
| folders out of order | `folders out of order: hover (state) / secondary (variant)` |
| a size glued onto a folder name | `folder "icon-xs" glues a size onto a name; split it: "icon/xs"` |
| a semantic token that is not a color, or does not reference `primitive.color`, or is not `group/token` | `semantic holds colors only` |
| a primitive that is a reference, or a fractional pixel value | `fractional pixel value 0.5` |
| a collection other than `primitive`, `semantic`, `atoms`, `molecules`, `organisms` | `unknown collection "theme"` |
| a broken reference, a type mismatch, a cycle, a malformed literal | `unresolved reference`, `is dimension, but … is color` |
| a description in a fragment that is not a `TODO: ` note, or is empty | `description is written only for a "TODO: " note` |
| a fragment that writes `primitive` or `semantic`, or a layer other than its folder's | `a fragment writes component layers only`, `sits in the atoms folder but writes molecules` |

`tokens.json` as exported from Figma must be clean too: `npm test` asserts it.

## 8. What an SVG does not carry

- **outlined text.** With no `<text>` element in the file, the text style cannot be read and
  padding can only be inferred from the bounding box. Do not invent values: put the measured
  geometry in the report and ask for an export with *Outline text* off.
- **text styles.** Even with real text, the SVG carries font family, size and weight, not the
  style name. Name the matching text style in the report; never write typography tokens.

## 9. The report

Always print:

1. **Added / changed** — what will reach `tokens.json`, and the layer used.
2. **Blocked** — every missing semantic role (and primitive), with the JSON to add in Figma.
   Say plainly that the fragment cannot be merged until they exist.
3. **Open questions** — every `TODO` in the fragment, by case from §6.
4. **Not extracted from the SVG** — §8, including the text style to use.

The report matters more than the JSON: it shows where the system leaks.

## 10. Worked example

`examples/tabs.svg` → `examples/tab.json`, walked through in `examples/README.md`. Four
variants and every color case at once: the fragment is blocked by four missing roles until
they exist in Figma.

## 11. Boundaries

The extractor writes **only** `generated/<layer>/<component>.json`. It does not:

- edit `tokens.json` — `npm run merge` owns it, and only after `check` passes;
- add anything to `primitive` or `semantic` — it proposes, a person adds in Figma;
- invent shades, extend scales or name text styles that do not exist;
- rewrite other components;
- decide what wins when a mockup and the system disagree — it reports the conflict.

**What each script reads:**

| Script | Reads |
| --- | --- |
| `color.mjs` | `primitive` (palette) and `semantic` (roles, `*_inverse` included) |
| `check.mjs -- <fragment>` | the fragment's paths, plus whatever they reference |
| `merge.mjs -- <fragment>` | the fragment's components only — other components are never touched |
| `check.mjs` with no fragment | the whole file |

An SVG export always resolves a bound variable to its literal color, so a component in Figma
that already has variables bound is classified like any other.
