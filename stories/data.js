/**
 * The real files the docs work with: tokens.json, the worked example and its SVG.
 * Every widget computes its output from these through the scripts in scripts/.
 */
import tokens from '../tokens.json';
import exampleFragment from '../examples/tab.json';
import tabsSvg from '../examples/tabs.svg?raw';
import { flatten, merge, refOf } from '../scripts/lib.mjs';
import { index } from '../scripts/color.mjs';

export { tokens, exampleFragment, tabsSvg };

export const all = flatten(tokens);
export const colorIndex = index(tokens);

/** A fresh, mutable copy — merge() and apply() work on copies, never on the module's data. */
export const clone = (value) => JSON.parse(JSON.stringify(value));

/** Follows references down to a literal value; undefined when one is missing. */
export function resolve(path, tree = all, depth = 0) {
  const token = tree.get(path);
  if (!token || depth > 20) return undefined;
  const ref = refOf(token.value);
  return ref === null ? token.value : resolve(ref, tree, depth + 1);
}

/**
 * The four roles and the primitive the worked example is blocked on, as the classifier proposes
 * them (examples/README.md, step 6). Adding them is what a designer does in Figma.
 */
export const exampleProposal = {
  primitive: { color: { alpha: { 'black-4': { type: 'color', value: '#0000000a' } } } },
  semantic: {
    text: {
      strong: { type: 'color', value: '{primitive.color.neutral.950}' },
      accent: { type: 'color', value: '{primitive.color.sky.600}' },
    },
    border: { accent: { type: 'color', value: '{primitive.color.sky.600}' } },
    shadow: { subtle: { type: 'color', value: '{primitive.color.alpha.black-4}' } },
  },
};

export const tokensWithProposal = merge(tokens, exampleProposal);

/** Counts for the architecture overview. */
export function stats() {
  const byCollection = {};
  for (const path of all.keys()) {
    const [collection, group] = path.split('.');
    byCollection[collection] ??= new Map();
    byCollection[collection].set(group, (byCollection[collection].get(group) ?? 0) + 1);
  }
  return byCollection;
}
