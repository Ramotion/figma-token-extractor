# Source and asset notices

## Ramotion design-system source

`vendor/design-system` contains a source subset from
https://gitlab.com/ramotion/tools/design-system, version 1.5.0,
commit `d408cfc6fbfb72a756de7b0a9d5784676d4b7e38`.

Ramotion authorized inclusion of this source and its token export in the public
Token Extractor distribution. The upstream version is pinned; this archive does
not claim to contain the latest GitLab source.

The public package excludes all vendored font binaries and the upstream
`fonts.css`. Storybook uses `.storybook/fonts.css`, which provides system font
fallbacks. Font names in tokens and screenshots describe the source design system;
they do not grant a license to font software. No Graphik or Roboto Mono font
software is distributed in this archive.

## Dependencies

Dependencies declared in `package.json` retain their own licenses. They are
installed separately with `npm ci`; `node_modules` is not included.

## Screenshots and examples

The screenshots show an experimental Claude Code run against Ramotion button
illustrations. Generated suggestions require review and are not approved changes
to the underlying design system.
