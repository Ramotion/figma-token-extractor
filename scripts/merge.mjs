#!/usr/bin/env node
/**
 * Merges a generated fragment into tokens.json.
 *
 * Validates the result before writing: a fragment with any error — a rule broken, or a semantic
 * role that does not exist yet — is never merged. Fields absent from the fragment (description,
 * blendMode) survive from the token already in place — except a TODO note, which the fragment
 * dropping means the question was resolved.
 *
 * A fragment describes its components completely, so tokens a component has in tokens.json but
 * not in the fragment are stale (a state removed in Figma, say). They are listed; --prune
 * deletes them.
 *
 * The target layer comes from the fragment's folder: generated/molecules/card.json
 * lands in molecules, generated/atoms/tab.json (or plain generated/tab.json) in atoms.
 *
 *   node scripts/merge.mjs generated/atoms/tab.json
 *   node scripts/merge.mjs generated/atoms/tab.json --dry
 *   node scripts/merge.mjs generated/atoms/tab.json --prune
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { flatten, isMain, isToken, layerOf, wrap } from './lib.mjs';
import { validate } from './check.mjs';

/**
 * Applies the patch in place, preserving key order: new keys are appended.
 * Returns what changed, for the report.
 */
export function apply(target, patch) {
  const added = [];
  const changed = [];
  const untouched = [];

  const walk = (node, source, path) => {
    for (const key of Object.keys(source)) {
      const next = path.concat(key);
      const incoming = source[key];

      if (isToken(incoming)) {
        const current = node[key];
        const result = current !== undefined ? { ...current, ...incoming } : incoming;
        // A TODO the fragment no longer carries has been resolved; any other description stays.
        if (!('description' in incoming) && String(result.description ?? '').startsWith('TODO:')) {
          delete result.description;
        }

        if (current === undefined) added.push(next.join('.'));
        else if (JSON.stringify(current) === JSON.stringify(result)) untouched.push(next.join('.'));
        else changed.push({ path: next.join('.'), before: current.value, after: result.value });

        node[key] = result;
        continue;
      }

      if (node[key] === undefined || isToken(node[key])) node[key] = {};
      walk(node[key], incoming, next);
    }
  };

  walk(target, patch, []);
  return { added, changed, untouched };
}

/** Tokens of the fragment's components that are in tokens.json but not in the fragment. */
export function stale(target, patch) {
  const incoming = new Set(flatten(patch).keys());
  const out = [];
  for (const [layer, components] of Object.entries(patch)) {
    for (const component of Object.keys(components)) {
      const existing = target[layer]?.[component];
      if (!existing) continue;
      for (const path of flatten({ [layer]: { [component]: existing } }).keys()) {
        if (!incoming.has(path)) out.push(path);
      }
    }
  }
  return out;
}

/** Deletes the given token paths, and any folder left empty by it. */
export function prune(target, paths) {
  for (const path of paths) {
    const keys = path.split('.');
    const parents = [target];
    for (const key of keys.slice(0, -1)) parents.push(parents.at(-1)?.[key]);
    delete parents.at(-1)[keys.at(-1)];
    for (let i = keys.length - 2; i >= 0; i -= 1) {
      if (Object.keys(parents[i + 1]).length === 0) delete parents[i][keys[i]];
    }
  }
}

if (isMain(import.meta.url)) {
  const [fragmentPath, ...flags] = process.argv.slice(2);
  const dry = flags.includes('--dry');
  const pruning = flags.includes('--prune');

  if (fragmentPath === undefined) {
    console.error('Usage: npm run merge -- generated/<layer>/<component>.json [--dry] [--prune]');
    process.exit(1);
  }

  const base = JSON.parse(readFileSync('tokens.json', 'utf8'));
  const fragment = JSON.parse(readFileSync(fragmentPath, 'utf8'));

  const layer = layerOf(fragmentPath);
  const { errors, missingRoles } = validate(base, fragment, layer);
  if (errors.length > 0) {
    console.error(`${fragmentPath} has ${errors.length} error(s); nothing was merged:\n`);
    for (const error of errors) console.error(`  ✗ ${error}`);
    if (missingRoles.size > 0) {
      console.error('\nAdd these semantic roles in Figma, re-export tokens.json, then merge again:');
      for (const role of missingRoles.keys()) console.error(`  + ${role}`);
    }
    process.exit(1);
  }

  const patch = wrap(fragment, layer);
  const outdated = stale(base, patch);
  const { added, changed, untouched } = apply(base, patch);
  if (pruning) prune(base, outdated);

  console.log(`${fragmentPath} -> tokens.json (${layer})${dry ? '  (--dry, nothing written)' : ''}\n`);

  if (added.length > 0) {
    console.log(`Added (${added.length}):`);
    for (const path of added) console.log(`  + ${path}`);
    console.log();
  }

  if (changed.length > 0) {
    console.log(`Changed (${changed.length}):`);
    for (const { path, before, after } of changed) {
      console.log(`  ~ ${path}\n      from: ${before}\n      to:   ${after}`);
    }
    console.log();
  }

  if (outdated.length > 0) {
    console.log(`${pruning ? 'Removed' : 'Stale — in tokens.json but not in the fragment; --prune removes them'} (${outdated.length}):`);
    for (const path of outdated) console.log(`  ${pruning ? '-' : '?'} ${path}`);
    console.log();
  }

  if (untouched.length > 0) console.log(`Unchanged: ${untouched.length}\n`);

  const removed = pruning ? outdated.length : 0;
  if (added.length + changed.length + removed === 0) {
    console.log('Nothing to merge.');
    process.exit(0);
  }

  if (changed.length + removed > 0) {
    console.log(
      'Note: token-importer only adds variables. Delete the changed or removed variables in Figma\n' +
        'before importing, or they keep their old values there.\n',
    );
  }

  if (dry) process.exit(0);

  writeFileSync('tokens.json', `${JSON.stringify(base, null, 2)}\n`);
  console.log('Written to tokens.json.');
}
