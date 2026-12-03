/** Shared token-tree helpers and the vocabulary of the token architecture (docs/token-rules.md). */

export const TYPES = new Set(['color', 'dimension', 'string']);
export const LAYERS = ['atoms', 'molecules', 'organisms'];
export const GROUPS = new Set(['primitive', 'semantic', ...LAYERS]);

/** Folders inside a component (§4). */
export const STATES = ['hover', 'pressed', 'active', 'focus', 'error', 'disabled', 'typing', 'loading', 'selected', 'checked', 'indeterminate'];
export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
export const VARIANTS = [
  'primary', 'primary-black', 'primary-blue', 'secondary', 'tertiary', 'ghost',
  'outline', 'inverse', 'neutral', 'brand', 'icon', 'blue', 'gray',
];

/** Variants, sizes and states nest in that order; part folders may occur at any level. */
export const KIND_ORDER = ['part', 'variant', 'size', 'state'];

/** Kind of a folder inside a component: anything that is not a state, size or variant is a part. */
export const kindOf = (segment) =>
  STATES.includes(segment) ? 'state' : SIZES.includes(segment) ? 'size' : VARIANTS.includes(segment) ? 'variant' : 'part';

/**
 * Component properties (the last segment of a component token), each with the type it must have
 * and the primitive scale a dimension must come from (§3). A property may carry an element
 * prefix: `footer-padding-top`, `copy-icon-color`, `label-width`.
 */
export const PROPERTIES = [
  { pattern: /(^|-)line-height$/, type: 'dimension', scale: 'typography.line-height' },
  { pattern: /(^|-)background$/, type: 'color' },
  { pattern: /(^|-)color$/, type: 'color' },
  { pattern: /(^|-)padding(-(x|y|top|right|bottom|left))?$/, type: 'dimension', scale: 'spacing' },
  { pattern: /(^|-)gap$/, type: 'dimension', scale: 'spacing' },
  { pattern: /(^|-)radius$/, type: 'dimension', scale: 'radius' },
  { pattern: /(^|-)(border|divider|outline|underline|status-ring)-size$/, type: 'dimension', scale: 'border-weight' },
  { pattern: /(^|-)(size|width|height)$/, type: 'dimension', scale: 'size' },
  { pattern: /(^|-)shadow-(\d+-)?(x|y|blur|spread)$/, type: 'dimension', scale: 'effect' },
  { pattern: /(^|-)offset$/, type: 'dimension', scale: 'spacing' },
  { pattern: /(^|-)blur$/, type: 'dimension', scale: 'effect' },
  { pattern: /(^|-)opacity$/, type: 'dimension', scale: 'opacity' },
];

/** Font styling uses text styles; component line-height references are supported upstream. */
export const TYPOGRAPHY = /(^|-)(font-(family|size|weight)|letter-spacing)$/;

export const propertyOf = (name) => PROPERTIES.find(({ pattern }) => pattern.test(name)) ?? null;

export const isToken = (node) =>
  node !== null && typeof node === 'object' && 'type' in node && 'value' in node;

/**
 * True when the module at `url` was started from the command line rather than imported.
 * The URL is percent-encoded and argv is not, so a path with a space or any non-ASCII
 * character only matches once decoded.
 */
export const isMain = (url) => process.argv[1] === decodeURIComponent(new URL(url).pathname);

/** "{path.to.token}" -> "path.to.token", otherwise null. */
export const refOf = (value) =>
  typeof value === 'string' && /^\{[^}]+\}$/.test(value) ? value.slice(1, -1) : null;

/** Token tree -> Map<"dot.separated.path", token>. */
export function flatten(tree) {
  const out = new Map();

  const walk = (node, path) => {
    if (isToken(node)) return void out.set(path.join('.'), node);
    if (node !== null && typeof node === 'object') {
      for (const key of Object.keys(node)) walk(node[key], path.concat(key));
    }
  };

  walk(tree, []);
  return out;
}

/** Deep merge without mutating: patch over base. */
export function merge(base, patch) {
  if (patch === null || typeof patch !== 'object' || isToken(patch)) return patch;

  const out = { ...base };
  for (const key of Object.keys(patch)) {
    out[key] = key in out && !isToken(out[key]) ? merge(out[key], patch[key]) : patch[key];
  }
  return out;
}

/**
 * Component layer of a fragment, from the folder it sits in:
 * generated/molecules/card.json -> molecules. Anything else is atoms.
 */
export function layerOf(path) {
  const dirs = String(path).split(/[\\/]/).slice(0, -1);
  return dirs.reverse().find((dir) => LAYERS.includes(dir)) ?? 'atoms';
}

/** A fragment without a known top-level group goes under its layer (atoms by default). */
export function wrap(fragment, layer = 'atoms') {
  return Object.keys(fragment).every((key) => GROUPS.has(key)) ? fragment : { [layer]: fragment };
}
