# Token Extractor

A Claude Code workflow for drafting component tokens from Figma SVG exports, with
color classification, architecture validation, and merge previews.

**Experimental · Designer review required · Not a Figma plugin or MCP server**

![Ramotion button variants and states used as the extraction input](docs/images/ramotion-buttons.png)

Export a component from Figma, ask Claude Code to draft a JSON fragment, then check its
references and naming against your token system before merging. The scripts validate the
JSON; they do not verify that Claude measured every property correctly.

## Try the validator first

With Node.js 22.12+ installed, run these commands from the repository root:

```bash
npm test
npm run check
npm run check -- examples/tab.json
```

The last command intentionally exits with four missing-role errors. This is a worked
example of a blocked fragment, not a broken installation. No dependency installation
is needed for these CLI scripts.

For extraction, open this folder in Claude Code and invoke the project command:

```bash
claude
```

Then, **inside Claude Code** (not your terminal shell):

```text
/tokens examples/tabs.svg
```

The project recommends Opus. Review the generated fragment and report before merging.
Claude Code access is required for extraction; the CLI validation scripts work independently.

## What a run surfaces

![Validation of a generated button fragment: one missing semantic role and two open questions](docs/images/button-validation.png)

This button run produced 21 draft tokens and was blocked by a proposed transparent
background role. It also inferred 32px horizontal padding from a fixed-width illustration,
while the source component uses 12px. That inference needs correction, even though the
reference itself is valid. The proposed ghost background role depends on the consumer
implementation: the existing CSS component sets transparency explicitly in code.

The screenshot documents an experimental run, not an approved replacement for the button
tokens. The illustration uses fixed-width samples and is not a native Figma component set.

## Limitations

- Extraction depends on model interpretation and may miss variants, properties, or geometry.
- Outlined text loses typography information. Visible distance to glyphs does not prove padding.
- SVG does not preserve Auto Layout rules or all component behavior. State inheritance needs review.
- Validation checks structure, types, references, and scales, not visual fidelity or completeness.
- The included token architecture is specific to this design system; adapt it for another system.
- A partial component export is not a complete replacement: do not use `--prune` without reviewing stale tokens.

## Project overview

Component tokens — the colors, paddings and radii of a single component — are the most
repetitive part of `tokens.json` and the easiest to get subtly wrong. This repository holds:

- **the rules** a model (Opus) follows when it writes them — [`docs/token-rules.md`](docs/token-rules.md);
- **a colour classifier** that decides which semantic role a colour from a mockup is, so
  colours are never matched by eye;
- **a validator** that enforces every rule of the architecture;
- **a merge step** that refuses anything the validator rejects.

The output can feed the separate `token-importer` Figma plugin, which loads `tokens.json` into
Figma Variables. That plugin and the Design Tokens exporter are not bundled here.

## The token architecture it enforces

```
atoms / molecules / organisms        one collection per level of the component hierarchy
   │ colors              │ sizes, spacing, radius, borders, effects
   ▼                     │
semantic                 │           colors with a meaning: text/primary, background/brand …
   │ primitive.color     │
   ▼                     ▼
primitive                            raw values: the palette and every scale
```

| Rule | Enforced as |
| --- | --- |
| `primitive` holds raw values only; pixel values are whole numbers | error |
| `semantic` holds colors only, each referencing `primitive.color`, named `group/token` | error |
| a component color references a `semantic` role — never a primitive, never a hex | error |
| a component dimension references the right `primitive` scale (radius → `radius`, padding/gap → `spacing`, border-size → `border-weight`, size/width/height → `size`, shadows → `effect`) | error |
| a component never references another component; no raw numbers | error |
| variants, sizes and states nest in order; parts may occur at any level; sizes are their own folder | error |
| font styling uses text styles; component line-height references its typography scale | error |
| the only collections are `primitive`, `semantic`, `atoms`, `molecules`, `organisms` | error |
| a generated token has no `description`, except a `TODO: ` note for an open question | error (fragments only) |
| a fragment writes only the layer of its folder — never `primitive`, `semantic` or another layer | error (fragments only) |

The full rules, with the reasoning and the colour policy, are in
[`docs/token-rules.md`](docs/token-rules.md). The same architecture is documented visually in
the design system's Storybook, under **Tokens → Structure**.

## How it works

```
Figma component (all variants)
        │  export as SVG
        ▼
input/<layer>/<name>.svg                 layer = atoms | molecules | organisms
        │  /tokens — the model reads the rules, classifies every colour,
        │            diffs the variants, writes a fragment, runs check
        ▼
generated/<layer>/<component>.json
        │  npm run check
        ├──────────────► errors? ──► missing semantic role ──► designer adds it in Figma
        │                               │                      re-export tokens.json
        │                               └──────────────────────────────┐
        │  no errors                                                   │
        ▼                                                              │
npm run merge  ──►  tokens.json  ◄─────────────────────────────────────┘
        │
        ▼
token-importer plugin  ──►  Figma Variables
```

**The model never edits `tokens.json`.** It writes a small fragment for one component; a
deterministic script validates and merges it. A fragment that breaks a rule never reaches
`tokens.json`.

**A missing semantic role blocks the merge.** When a colour in the mockup is covered by no
semantic role, the token is written anyway — referencing the role it *should* have, e.g.
`{semantic.text.strong}`. That reference does not resolve yet, so `check` fails and `merge`
refuses. The classifier and the report give the exact JSON to add in Figma; once the role is
there and `tokens.json` is re-exported, the same fragment merges unchanged. Nothing is ever
worked around with a primitive reference or a hex literal.

## Documentation

A visual guide lives in Storybook: the pipeline and the worked example animated step by step, the
architecture, the colour classifier with its decision path, every rule broken once, a fragment lab
and a token browser. Every result on its pages is computed by the scripts against `tokens.json`.

```bash
npm install
npm run storybook        # http://localhost:6007
npm run build-storybook  # static site in storybook-static/
```

## Requirements

Node 22.12 or newer is recommended for the complete project (including Storybook).
The CLI scripts support Node 20+. The scripts have no dependencies — `npm install` is only needed for the
documentation. Claude Code, with the **Opus** model — `/tokens` pins it in its own frontmatter
(`model: opus`).

## Step by step

### 1. Refresh `tokens.json`

The classifier compares colours against the palette and roles in `tokens.json`, so it must match
Figma. `tokens.json` is the same export the design-system repository uses; refresh it whenever
the design system changed in Figma.

Run the **[Design Tokens](https://figma.com/community/plugin/888356646278934516/design-tokens)**
plugin on the design-system file, with:

**File export settings**
- **Include types in export** — only **Figma Variables (BETA)** checked. Everything else
  (Colors, Typography, Borders, Sizes, Opacity, Gradients, Effects, Breakpoints, Spacing,
  Font Styles, Grids, Radii, Motion) unchecked.
- **Compress JSON output file** off.
- **Exclude extension property** on.

**Advanced settings**
- **Add mode to design token name (if 2 or more modes)** on.
- **Add mode to design token value** off.
- **Resolve same collection or same mode variable references (experimental)** off.
- **Include token prefix in token names** on, prefixes left at their defaults.

Replace `tokens.json` with the result and run `npm run check` — it must be clean. If it is not,
the problems are in Figma: fix them there and export again.

### 2. Export the component

In the Figma file, select the component frame with **every variant**, then in Figma's own
**Export** panel:

- format **SVG**
- **Ignore overlapping layers** on
- **Include bounding box** on
- **Include "id" attribute** on
- **Outline text** off

Save it to the folder of its layer: `input/atoms/`, `input/molecules/` or `input/organisms/`.
That folder decides where the tokens land. An SVG saved directly in `input/` is an atom.

### 3. Extract

```bash
claude                          # from the repository root
/tokens input/atoms/tabs.svg    # writes generated/atoms/tab.json and prints a report
```

The model reads the rules, classifies every colour with `npm run color`, diffs the variants,
writes the fragment and runs `npm run check` on it. The report has four parts: what was added,
what is **blocked** (missing semantic roles, with the JSON for Figma), open questions (`TODO`
notes) and what the SVG did not carry (outlined text, the text style to use).

### 4. Unblock, if needed

If the report lists missing semantic roles, add them in Figma (the JSON says exactly what and
where), re-export `tokens.json` (step 1), and run the check again:

```bash
npm run check -- generated/atoms/tab.json
```

### 5. Merge

```bash
npm run merge -- generated/atoms/tab.json --dry    # preview: added, changed, stale
npm run merge -- generated/atoms/tab.json          # write tokens.json
npm run merge -- generated/atoms/tab.json --prune  # also remove stale tokens
```

A fragment describes its component completely, so tokens the component still has in
`tokens.json` but not in the fragment — a state removed in Figma, say — are listed as **stale**.
`--prune` deletes them; without it they stay.

### 6. Import into Figma

Load `tokens.json` with the `token-importer` plugin. The plugin **only adds** variables: it never
changes or deletes one that exists. So when `merge` reports changed or removed tokens, delete
those variables in Figma first, then import — otherwise they keep their old values there.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run check` | validate the whole `tokens.json` |
| `npm run check -- generated/atoms/tab.json` | validate a fragment against `tokens.json`, inside its layer |
| `npm run color -- "#0083C9"` | classify a colour: palette match, semantic roles, §6 case, whether it blocks; anything that is not hex is refused |
| `npm run color -- "#F2F2F2" --role=semantic.background.hover` | compare against the role expected by meaning |
| `npm run color -- "#0A0A0A" --role=semantic.text.strong` | name the role to propose when none covers the colour |
| `npm run merge -- generated/<layer>/<c>.json [--dry] [--prune]` | merge a fragment, refused on any error |
| `npm test` | run the test suite |
| `npm run storybook` | the documentation, on port 6007 |

`check` prints three lists: **errors** (block the merge), **missing semantic roles** (a subset of
the errors, with the tokens waiting for each) and **open questions** (`TODO` notes, which do not
block). It exits non-zero on errors.

## The colour policy in short

| Case | Meaning | Result |
| --- | --- | --- |
| A | exact match, a semantic role covers it | reference the role |
| A2 | exact match, but the role expected by meaning is another colour | reference the role that matches by colour + `TODO` |
| C | a hair off a palette colour that has a role | reference the role + `TODO` with the original hex |
| B | exact match, no role | **blocked** — reference the role it should have, add it in Figma |
| C | a hair off a palette colour with no role | **blocked**, same as B |
| D | translucent | **blocked** — needs a new primitive with alpha and a role |
| E | not in the palette | **blocked** — needs a new primitive and a role |

Colours are compared in OKLab, where a fixed distance means the same perceptual difference
across the whole space; the threshold is `SNAP = 0.02` in `scripts/color.mjs`.

## Security checks

The repository follows the internal secure tool baseline: Gitleaks and hygiene
hooks locally, and GitLab SAST, Secret Detection, Dependency Scanning and a
forbidden-files check in CI. Hooks are not versioned by Git, so each clone needs:

```bash
pipx install pre-commit   # and gitleaks for your OS
pre-commit install
```

Details, false-positive handling and the full list of checks:
[`docs/security-checks.md`](docs/security-checks.md).

## Layout

```
tokens.json              the Figma export: the single source of truth
docs/token-rules.md      the rules: architecture, scales, naming, colour policy, what blocks a merge
.claude/commands/        /tokens, the extraction command
scripts/lib.mjs          shared tree helpers and the architecture vocabulary (folders, properties, scales)
scripts/check.mjs        validator
scripts/color.mjs        colour classifier and proposals for missing roles
scripts/merge.mjs        fragment → tokens.json, with stale detection and --prune
examples/README.md       a worked example, end to end
examples/tabs.svg        a four-variant export
examples/tab.json        the fragment it produces
test/                    node:test suite
stories/                 Storybook documentation, running the scripts in the browser
.storybook/              Storybook config; stubs node:fs so the scripts load unchanged
input/<layer>/           SVG exports, by layer (git-ignored)
generated/<layer>/       fragments, by layer (git-ignored)
```

## Design decisions

**Extraction and merging are separate steps.** A model editing a large source of truth directly
is a bad trade. It writes a small fragment instead, reviewable as a diff, and a deterministic
script applies it. Fields the fragment does not carry — descriptions, blend modes — survive from
the token already in place.

**Rules are errors, not warnings.** A warning scrolls away; an error stops the merge. Every rule
of the architecture is checked, so `tokens.json` can only ever hold tokens that follow it.

**A missing role blocks instead of being worked around.** Referencing a primitive "for now"
would let the component drift from the meaning layer for good. Referencing the role the colour
should have keeps the fragment correct as written: it simply waits until Figma has the role.

**A token is never dropped.** A skipped property vanishes silently and the Figma component keeps
an unbound value. Open questions live in the token's own description (`TODO:`), where they
travel into Figma and `check` lists them.

**Descriptions are for open questions only.** A generated token has no `description` unless a
person has to decide something about it — a colour case other than A, a value rounded onto its
scale, or one inferred rather than measured — and then it is always a `TODO: ` note. That keeps
every description in Figma meaningful: if a variable has one, it needs attention. When a later
extraction drops the note, `merge` removes it from `tokens.json`; descriptions a person wrote in
Figma are never touched. The full list of conditions is in §2 of the rules.

**Colour accuracy beats naming.** When a mockup uses a shade that a role of another meaning
covers, the reference follows the colour, so the component does not change appearance; the
conflict is recorded in a `TODO` rather than resolved silently.

**The extractor writes component layers only.** `primitive` and `semantic` are designed in Figma;
the extractor proposes what they lack as ready-to-paste JSON.

## Tests

```bash
npm test
```

Covers every rule of the validator (component colors, scales, raw values, cross-component
references, typography, properties, folder order, glued sizes, primitive and semantic rules,
unknown collections, broken references, cycles, fragments writing outside their layer), the
colour policy and its blocking cases, the refusal of anything that is not a hex colour, the
proposals for missing roles, running from a path with spaces, the merge (added / changed /
untouched, field preservation, key order) and stale detection with `--prune`. `tokens.json`
itself is asserted to follow every rule, and the worked example is asserted to be blocked by
exactly its four missing roles — and to merge once they exist.

GitHub Actions (`.github/workflows/ci.yml`) runs the tests, token validation, file hygiene
check, and Storybook build. The original GitLab CI configuration is retained.

## Design-system integration

Storybook uses Ramotion 1.5.0 Button and Input components and the system CSS tokens
from `vendor/design-system`. The public distribution uses system font fallbacks; font
binaries are excluded. The pinned upstream commit and update
procedure are in `vendor/design-system/README.md`. This source subset avoids requiring a private
registry credential to build the docs. The root `tokens.json` remains the Figma extraction export;
the vendored export is tested separately for compatibility.

## License

ISC; see [LICENSE](LICENSE). Vendored source provenance and font exclusions are documented
in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
