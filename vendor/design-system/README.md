# Ramotion Tools Design System

Source subset from https://gitlab.com/ramotion/tools/design-system.
Version 1.5.0, commit d408cfc6fbfb72a756de7b0a9d5784676d4b7e38.

Includes Button, Input, Checkbox, Text, Icon and Tooltip components, styles and the
token export. Source is vendored so documentation builds without a private npm
registry credential. Update these files together from the same upstream commit.
`tokens.json` here is the upstream compatibility fixture; the root export remains
the extraction workspace.

The public archive excludes font binaries and upstream `src/styles/fonts.css`.
Storybook uses system fallbacks from `.storybook/fonts.css`. See
`../../THIRD_PARTY_NOTICES.md` for source and asset notices.
