# Worked example: tabs

`tabs.svg` is a real four-variant export of a Tab component. `tab.json` is the fragment the
extractor produces from it. This page shows the whole path between them — including why this
fragment cannot be merged yet.

Reproduce it with:

```bash
/tokens examples/tabs.svg
```

## 1. What the SVG carries

Figma names each variant group after its properties, which is what makes the matrix readable:

```xml
<g id="active=False, hover=No">  …
<g id="active=False, hover=Yes" filter="url(#filter0_d_183_11563)"> …
<g id="active=True, hover=No">   …
<g id="active=True, hover=Yes">  …
```

Reading the four groups out:

| Variant | Background | Text | Border | Shadow |
| --- | --- | --- | --- | --- |
| `active=False, hover=No` | — | `#0A0A0A` | — | — |
| `active=False, hover=Yes` | `#F2F2F2` | `#0A0A0A` | — | x 4, y 4, blur 8, black at 4% |
| `active=True, hover=No` | `#FAFAFA` | `#0083C9` | — | — |
| `active=True, hover=Yes` | `#FAFAFA` | `#0083C9` | 1px `#0083C9` | — |

Every tab measures 60×36 with a 4px corner radius. The dashed `#9747FF` rectangle around
everything is Figma's section frame and is discarded.

The shadow comes from the filter on the hover group:

```xml
<feOffset dx="4" dy="4"/>
<feGaussianBlur stdDeviation="4"/>
<feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.04 0"/>
```

`stdDeviation` is half of Figma's blur, so the blur is **8**, not 4. The last matrix row gives
the colour: black at 4%, `#0000000a`.

## 2. Classifying the colours

```
$ npm run color -- "#0A0A0A" "#F2F2F2" "#FAFAFA" "#0083C9"

#0A0A0A  —  case B  (BLOCKS MERGE)   primitive.color.neutral.950, no semantic role
#F2F2F2  —  case A                   primitive.color.neutral.100, several roles
#FAFAFA  —  case A                   primitive.color.neutral.50 -> background.primary, text_inverse.primary, …
#0083C9  —  case B  (BLOCKS MERGE)   primitive.color.sky.600, no semantic role
```

`#F2F2F2` is a hover background, so the role expected by meaning is worth checking:

```
$ npm run color -- "#F2F2F2" --role=semantic.background.hover

#F2F2F2  —  case A2
  semantic.background.hover points at primitive.color.neutral.200
  -> reference the role that matches by colour, plus a TODO note about the mismatch
```

The shadow is black at 4% — translucent, case D. Neither `#0A0A0A`, `#0083C9` nor the shadow is
covered by a semantic role, so each one gets the role it **should** have, named by meaning, and
the classifier prints the JSON for it:

```
$ npm run color -- "#0A0A0A" --role=semantic.text.strong

#0A0A0A  —  case B  (BLOCKS MERGE)
  -> no semantic role covers this colour. Reference the role it should have — {semantic.text.strong} —
     and add it in Figma. The merge stays blocked until tokens.json has it:
     { "semantic": { "text": { "strong": { "type": "color", "value": "{primitive.color.neutral.950}" } } } }
```

## 3. Diffing the variants

The base state is `active=False, hover=No`; everything else is written only where it differs
from its nearest parent:

| Path | Comes from |
| --- | --- |
| `tab.padding-*`, `tab.radius`, `tab.text-color` | base state |
| `tab.hover.background`, `tab.hover.shadow-*` | differs from base |
| `tab.active.background`, `tab.active.text-color` | differs from base |
| `tab.active.hover.border-color`, `.border-size` | differs from `active=True, hover=No` |

`active=True, hover=Yes` adds a border and nothing else, so the fragment repeats neither the
background nor the text colour. Sizes land on their own scales: `radius` on `primitive.radius.4`,
`border-size` on `primitive.border-weight.1`, the shadow offsets on `primitive.effect.4` and its
blur on `primitive.effect.8`.

## 4. The fragment

See [`tab.json`](tab.json) — 13 tokens. Every colour references a semantic role; four of those
roles do not exist yet.

Only five tokens carry a `description`, and each is a `TODO:` note for an open question (cases
A2, B and D). The other eight — the case-A colour and every dimension that sits exactly on its
scale — have no `description` field at all.

## 5. Checking it

```
$ npm run check -- generated/atoms/tab.json

Errors (4):
  ✗ atoms.tab.text-color — semantic role {semantic.text.strong} does not exist yet
  ✗ atoms.tab.hover.shadow-color — semantic role {semantic.shadow.subtle} does not exist yet
  ✗ atoms.tab.active.text-color — semantic role {semantic.text.accent} does not exist yet
  ✗ atoms.tab.active.hover.border-color — semantic role {semantic.border.accent} does not exist yet

Missing semantic roles — add them in Figma, re-export tokens.json, then merge (4):
  + semantic.text.strong  (used by atoms.tab.text-color)
  + semantic.shadow.subtle  (used by atoms.tab.hover.shadow-color)
  + semantic.text.accent  (used by atoms.tab.active.text-color)
  + semantic.border.accent  (used by atoms.tab.active.hover.border-color)

Open questions (5): …
```

`npm run merge` refuses the fragment with the same list.

## 6. The report

```
Layer: atoms. 13 tokens for atoms.tab.

Blocked — cannot be merged until these exist in Figma:
  "semantic": {
    "text":   { "strong": { "type": "color", "value": "{primitive.color.neutral.950}" },
                "accent": { "type": "color", "value": "{primitive.color.sky.600}" } },
    "border": { "accent": { "type": "color", "value": "{primitive.color.sky.600}" } },
    "shadow": { "subtle": { "type": "color", "value": "{primitive.color.alpha.black-4}" } }
  },
  "primitive": { "color": { "alpha": { "black-4": { "type": "color", "value": "#0000000a" } } } }

Open questions:
  B   neutral.950 (tab text) has no role; text.primary is neutral.900 — a new role, or the mockup is off?
  B   sky.600 (active accent) has no role; the brand colour is blue.500.
  A2  hover background is neutral.100 while background.hover points at neutral.200.
  D   shadow is black at 4% — the palette holds no translucent colours.

Not extracted: text is outlined, so the text style is unknown;
  padding-x=16 / padding-y=8 were inferred from the 60x36 bounding box.
```

## 7. Unblocking

A designer decides each open question. Say the roles are accepted as proposed: they are added in
Figma, `tokens.json` is re-exported, and the very same fragment passes:

```
$ npm run check -- generated/atoms/tab.json      # no errors, only the open questions
$ npm run merge -- generated/atoms/tab.json --dry
```

`merge` adds the tokens `atoms.tab` does not have yet, updates the ones whose value changed,
and lists the tab's existing tokens the fragment does not carry (here `sm/padding-*`) as
**stale** — `--prune` would remove them, so check that they are really gone from the component
in Figma before using it.

If instead the designer decides the mockup is wrong — the tab text should be `text.primary` —
the mockup is fixed, the SVG exported again, and the extraction re-run.

## 8. What this example is really showing

The tokens were the easy part. The output that matters is what the run surfaced, and hand-written
tokens had missed all of it:

- two colours the component uses are covered by no semantic role;
- the active tab is accented in `sky.600` while the system's brand colour is `blue.500`;
- the hover background contradicts what `background.hover` means everywhere else;
- the shadow cannot be expressed, because the palette has no translucent colours.

Each of these now **stops** the component from entering `tokens.json` until it is decided —
instead of slipping in as a primitive reference nobody revisits.
