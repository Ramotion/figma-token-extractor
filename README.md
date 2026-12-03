# Figma Token Extractor

[![Verify workflow status on main][ci-badge]][ci]
[![ISC license][license-badge]](LICENSE)

Turning a Figma component into design tokens means translating visual properties into
the design system's existing color roles and size scales, then tracking what changes
across variants and states. Doing that by hand is repetitive, and a missing color role
can be easy to overlook.

Figma Token Extractor uses Claude Code to draft a reviewable JSON fragment from a Figma
SVG export. Designers can see where a draft needs a decision, and design system engineers
can validate references and preview changes to `tokens.json` before applying them.
Extraction is experimental and requires human review.

- **Draft one component at a time.** Keep the base values at the root and record differences
  for variants, sizes, and states in the fragment.
- **Find gaps in your color roles.** Compare SVG colors with the current palette and see
  which semantic roles match or need to be added.
- **Review changes before merging.** Check token names, types, and references, then preview
  additions, updates, and existing tokens omitted from the draft.

## Table of contents

- [Quick start](#quick-start)
- [Figma export and import](#figma-export-and-import)
- [Review and troubleshoot a draft](#review-and-troubleshoot-a-draft)
- [Token architecture](#token-architecture)
- [Color policy](#color-policy)
- [Command reference](#command-reference)
- [Storybook](#storybook)
- [Contributing](#contributing)
- [License](#license)

## Quick start

Use **Node.js 20+** for the CLI and tests. The CLI runs without installing npm dependencies.
To draft tokens, open the repository in **Claude Code** with access to Opus. The project
command specifies `model: opus`. The [Variables exporter and importer](#figma-export-and-import)
are separate Figma plugins.

### 1. Prepare the inputs

The commands below assume an atom named `status-tag`. Use a component whose colors already
have semantic roles to follow the successful path.

1. Make sure the root `tokens.json` matches your design system in Figma. Refresh it using
   the [Variables export settings](#refresh-tokensjson) when the Figma variables change.
2. [Export the component and its variants as SVG](#export-a-component) and save your export
   as `input/atoms/status-tag.svg`.

Run the base validation from the repository root.

```bash
npm run check
```

### 2. Draft the fragment

Start Claude Code from the repository root.

```bash
claude
```

Run the project command **inside Claude Code**.

```text
/tokens input/atoms/status-tag.svg status-tag
```

The [command](.claude/commands/tokens.md) directs Claude to read the token rules, classify
colors, compare variants, write `generated/atoms/status-tag.json`, and run the validator.
It stops after reporting the draft changes, missing roles or primitives, open questions, and
details the SVG could not supply, such as the Figma text style. The merge is a separate step
you run after review.

For example, a component fill of `#F2F2F2` that uses `semantic.background.secondary` can
produce this entry in the fragment. The file wraps the tokens in the component name.

```json
{
  "status-tag": {
    "background": {
      "type": "color",
      "value": "{semantic.background.secondary}"
    }
  }
}
```

### 3. Check, preview, and merge

Compare the fragment and report with the original component in Figma. Check the variants,
dimensions, and intended color roles, and resolve or confirm the open questions. Then run
these commands from the repository root.

```bash
npm run check -- generated/atoms/status-tag.json
npm run merge -- generated/atoms/status-tag.json --dry
```

The example entry passes validation against the included `tokens.json`. Its dry run lists
`atoms.status-tag.background` under **Added** and leaves the file on disk untouched.
Once the full draft passes validation and you've reviewed the preview, apply the merge.

```bash
npm run merge -- generated/atoms/status-tag.json
```

The preview labels tokens already in `tokens.json` but absent from the draft as **stale**.
A normal merge keeps them. For a complete component export, you can explicitly remove
stale tokens after confirming that each one was intentionally removed in Figma.

```bash
npm run merge -- generated/atoms/status-tag.json --prune
```

To bring the result back to Figma Variables, follow the [import steps](#import-into-figma).

## Figma export and import

### Refresh `tokens.json`

The classifier uses the palette and roles in the root `tokens.json`. Refresh the file with
the [Design Tokens plugin](https://www.figma.com/community/plugin/888356646278934516/design-tokens)
whenever the Variables in your design system change.

| File export setting | Value |
| --- | --- |
| **Include types in export** | Enable only **Figma Variables (BETA)** |
| **Compress JSON output file** | Off |
| **Exclude extension property** | On |

| Advanced setting | Value |
| --- | --- |
| **Add mode to design token name (if 2 or more modes)** | On |
| **Add mode to design token value** | Off |
| **Resolve same collection or same mode variable references (experimental)** | Off |
| **Include token prefix in token names** | On, with default prefixes |

Replace the root `tokens.json` with the export and run `npm run check`. Resolve any validation
errors in the Figma source and export again before drafting component tokens.

### Export a component

Select the component frame containing all variants. In Figma's **Export** panel, choose
**SVG** and use these settings.

| SVG setting | Value |
| --- | --- |
| **Ignore overlapping layers** | On |
| **Include bounding box** | On |
| **Include "id" attribute** | On |
| **Outline text** | Off |

Save the SVG under `input/atoms/`, `input/molecules/`, or `input/organisms/`. The folder
determines the fragment's layer under `generated/`. An export directly in `input/` defaults
to `atoms`. With no file argument, `/tokens` looks for the newest SVG under `input/`.
With no component name, it uses the filename as a starting point, for example `tabs.svg`
becomes `tab`.

### Import into Figma

Load the merged `tokens.json` using the separate `token-importer` plugin. It only adds
Variables. To apply changes or removals, first delete the affected Variables in Figma,
then import the merged file.

## Review and troubleshoot a draft

### What to review in Figma

- **Variants and states.** Compare the draft with the full component set. Claude may miss
  properties or variants, and the SVG shows rendered states without the underlying
  inheritance and interaction rules.
- **Spacing and layout.** Verify padding and sizing in Figma. SVG geometry lacks Auto Layout
  rules, and the distance from a glyph to the frame is an unreliable measure of padding.
- **Typography.** Outlining text removes font information. Even with live text, confirm the
  named Figma text style in the source.
- **Validation results.** A passing check confirms the rules implemented by the validator,
  including token structure, types, references, and scales. Review visual fidelity,
  intended semantics, and variant coverage in Figma before merging.

The [token rules](docs/token-rules.md) and validator reflect this design system's architecture.
Using the workflow with another system may require adapting both.

### Missing semantic roles

The validator reports **errors**, the subset involving **missing semantic roles** and their
dependent tokens, and **open questions** recorded as `TODO` notes. It exits with a nonzero
status on errors, and the merge script rejects fragments with validation errors. Review any
open questions even when the check passes.

When a color has no matching role, the draft can reference the intended role, such as
`{semantic.text.strong}`. The classifier and extraction report can propose JSON for the
role and any needed primitive. Confirm the proposal in Figma, add the approved Variables,
[re-export `tokens.json`](#refresh-tokensjson), and check the draft again. If the design
itself needs a correction, update the component and extract from a fresh SVG.

### Worked examples

**Tabs.** The [four-variant SVG](examples/tabs.svg) and [draft fragment](examples/tab.json)
show how variant differences become tokens. The [worked example](examples/README.md)
walks through color classification, decoded shadow geometry, and the steps to resolve the
four missing roles. To repeat the extraction, run `/tokens examples/tabs.svg` inside Claude
Code. To see the expected validation error without Claude Code, run the checked-in draft.

```bash
npm run check -- examples/tab.json
```

**Buttons.** This [experimental run](examples/buttons/README.md) drafted 21 tokens from a
fixed-width illustration. Claude inferred 32px horizontal padding, while the source
component uses 12px. The missing `semantic.background.transparent` role blocks the merge.
The existing ghost Button sets transparency in CSS, so the role proposal depends on how
the consuming component handles inheritance. The illustration only shows medium text
buttons, so the draft omits other sizes, icons, and loading states.

![Fixed-width Ramotion button illustration showing four variants and five states](docs/images/ramotion-buttons.png)

```bash
npm run check -- examples/buttons/button.draft.json
```

![Button validation output showing one missing semantic role and two open questions](docs/images/button-validation.png)

## Token architecture

```text
atoms / molecules / organisms
  ├─ colors     → semantic roles → primitive.color
  └─ dimensions → primitive scales
```

| Collection | Rules |
| --- | --- |
| `primitive` | Stores raw values. Pixel values are whole numbers. |
| `semantic` | Stores color roles named `group/token`, each referencing `primitive.color`. |
| `atoms`, `molecules`, `organisms` | Reference semantic roles for colors and the appropriate primitive scales for dimensions. For example, radius uses `radius`, padding and gap use `spacing`, border size uses `border-weight`, width and height use `size`, and shadow dimensions use `effect`. |

Component tokens use references instead of literals or references to other components.
Variant, size, and state folders nest in that order. Parts can appear at any level, and
sizes use their own folder, such as `icon/xs`. Font styling stays in Figma text styles.
Component line-height can reference `primitive.typography.line-height`.

A generated fragment writes to its own component layer. Changes to `primitive` and
`semantic` are made in Figma. The merge preserves existing fields the fragment omits, such
as `blendMode` and ordinary descriptions. A fragment may carry a `description` only as a
`TODO: ` note, such as a color mismatch or a dimension inferred or rounded to a scale.
When a later draft omits the note for that token, the merge removes the old `TODO`.

See the [full token rules](docs/token-rules.md) for all scales, naming conventions, and
validation rules.

## Color policy

The [color classifier](scripts/color.mjs) accepts hex colors and compares them with the current
palette using OKLab distance and a near-match threshold of `SNAP = 0.02`. It flags the purple
Figma section frame (`#9747FF`) to be skipped.

| Case | Finding | Draft behavior |
| --- | --- | --- |
| A | Exact palette match with a semantic role | Reference a matching role |
| A2 | Exact palette match, but the expected role points to another color | Reference a role that matches the color and record the conflict in a `TODO` |
| C | Near palette match with a semantic role | Reference the matching role and record the original hex in a `TODO` |
| B | Exact palette match with no semantic role | Blocked pending a semantic role |
| C | Near palette match with no semantic role | Blocked pending a semantic role |
| D | Translucent color | Blocked pending an alpha primitive and semantic role |
| E | No near palette match | Blocked pending a primitive and semantic role |

See the [full color policy](docs/token-rules.md#6-colors) for how the cases are applied.

## Command reference

Run the npm commands from the repository root.

| Command | Purpose |
| --- | --- |
| `npm run check` | Validate the entire `tokens.json` |
| `npm run check -- generated/atoms/tab.json` | Validate a draft against the base export in the draft's layer |
| `npm run color -- "#0083C9"` | Classify a hex color and list palette matches, roles, and whether the case blocks the merge |
| `npm run color -- "#F2F2F2" --role=semantic.background.hover` | Compare the color with the expected role |
| `npm run color -- "#0A0A0A" --role=semantic.text.strong` | Name the proposed role when the color has no match among existing roles |
| `npm run merge -- generated/<layer>/<component>.json [--dry] [--prune]` | Apply a validated fragment, preview changes with `--dry`, or remove stale tokens with `--prune` |
| `npm test` | Run the Node.js test suite |
| `npm run storybook` | Serve the documentation locally on port 6007 |
| `npm run build-storybook` | Build the static documentation into `storybook-static/` |

## Storybook

The local Storybook includes a visual walkthrough, a token browser, a color classifier, and
a fragment lab. The interactive examples run the repository scripts in the browser against
the included `tokens.json`.

Node.js 22.12 or newer is recommended for Storybook. Install dependencies from the lockfile
with `npm ci`. The project also supports `npm install` for local documentation setup.

```bash
npm ci
npm run storybook
```

Open [the local Storybook](http://localhost:6007). To build the static version, run
`npm run build-storybook`.

Storybook uses vendored Ramotion Design System 1.5.0 components, including Button and Input,
and the system's CSS tokens. The public distribution uses system font fallbacks. The
[vendored source notes](vendor/design-system/README.md) record the upstream commit and update
procedure. The vendored token export is a separate compatibility fixture, and building
Storybook uses the vendored code without private registry credentials.

## Contributing

Run the same core checks GitHub Actions uses before opening a pull request.

```bash
npm test
npm run check
python3 scripts/ci/check_forbidden_files.py
```

The [test suite](test/tokens.test.mjs) covers token rules, color classification, merge behavior,
and compatibility with the vendored token export. It also checks that the tabs draft reports
four missing roles and passes validation once those roles are present. The
[Verify workflow](.github/workflows/ci.yml) also builds Storybook.

For local security checks, install pre-commit and [Gitleaks](docs/security-checks.md#install-gitleaks),
then enable the hooks in your clone.

```bash
pipx install pre-commit
pre-commit install
```

The retained [GitLab CI configuration](.gitlab-ci.yml) includes SAST, Secret Detection,
Dependency Scanning, and the forbidden-files check. See the [security checks guide](docs/security-checks.md)
for tool installation and false-positive handling.

### Repository layout

| Path | Purpose |
| --- | --- |
| [`tokens.json`](tokens.json) | Figma Variables export used by extraction and validation |
| [`docs/token-rules.md`](docs/token-rules.md) | Architecture, scales, naming, and color policy |
| [`.claude/commands/tokens.md`](.claude/commands/tokens.md) | Claude Code extraction instructions |
| [`scripts/`](scripts/) | CLI scripts and shared token tree helpers |
| [`examples/`](examples/) | Checked-in SVGs and worked fragments |
| [`stories/`](stories/) and [`.storybook/`](.storybook/) | Visual docs and browser configuration, including a `node:fs` stub |
| [`input/`](input/) and [`generated/`](generated/) | Git-ignored workspace for your SVG exports and fragments |

## License

ISC. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md) for vendored
source and font exclusions.

[ci-badge]: https://github.com/Ramotion/figma-token-extractor/actions/workflows/ci.yml/badge.svg?branch=main
[ci]: https://github.com/Ramotion/figma-token-extractor/actions/workflows/ci.yml
[license-badge]: https://img.shields.io/badge/license-ISC-blue
