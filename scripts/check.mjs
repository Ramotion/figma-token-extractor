#!/usr/bin/env node
/**
 * Validates tokens.json, or a generated fragment against it, by the rules of docs/token-rules.md.
 *
 * Every rule is an error: a fragment with errors is never merged. A component token that
 * references a semantic role which does not exist yet is an error too — merge stays blocked
 * until the role is added in Figma and tokens.json is re-exported.
 * Open questions (TODO notes) are listed but do not block. In a fragment, a description is
 * allowed only as such a note.
 *
 * A fragment is applied virtually — the file on disk is never modified.
 *
 *   node scripts/check.mjs
 *   node scripts/check.mjs generated/atoms/tab.json
 */
import { readFileSync } from 'node:fs';
import {
  GROUPS, KIND_ORDER, LAYERS, SIZES, TYPES, TYPOGRAPHY,
  flatten, isMain, kindOf, layerOf, merge, propertyOf, refOf, wrap,
} from './lib.mjs';

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COMPOUND_SIZE = new RegExp(`^(.+)-(${SIZES.join('|')})$`);

/** Rules for where a component token sits and what it is called (§4). */
function checkComponentPath(path, token, errors) {
  const [, , ...rest] = path.split('.');
  const property = rest.at(-1);
  const folders = rest.slice(0, -1);

  if (TYPOGRAPHY.test(property)) {
    errors.push(`${path} — typography is a text style, not a component token; name the text style in the report instead`);
    return;
  }

  const known = propertyOf(property);
  if (known === null) {
    errors.push(`${path} — unknown property "${property}"; the last segment must end with a property from §4`);
  } else if (known.type !== token.type) {
    errors.push(`${path} — "${property}" must be a ${known.type}, found ${token.type}`);
  }

  for (const folder of folders) {
    const compound = kindOf(folder) === 'part' ? folder.match(COMPOUND_SIZE) : null;
    if (compound) {
      errors.push(`${path} — folder "${folder}" glues a size onto a name; split it: "${compound[1]}/${compound[2]}"`);
    }
  }

  const ranks = folders.filter((folder) => kindOf(folder) !== 'part').map((folder) => KIND_ORDER.indexOf(kindOf(folder)));
  if (ranks.some((rank, i) => i > 0 && rank < ranks[i - 1])) {
    const kinds = folders.map((folder) => `${folder} (${kindOf(folder)})`).join(' / ');
    errors.push(`${path} — folders out of order: ${kinds}; the order is variant / size / state (parts may occur at any level)`);
  }
}

export function validate(base, fragment = null, layer = 'atoms') {
  const errors = [];
  const questions = [];
  const missingRoles = new Map(); // semantic path -> component tokens waiting for it

  const scope = fragment ? wrap(fragment, layer) : null;

  // A fragment writes its own component layer only (§1, §11). primitive and semantic are
  // designed in Figma, and the folder of the fragment is what decides the layer.
  for (const collection of Object.keys(scope ?? {})) {
    if (!LAYERS.includes(collection)) {
      errors.push(`${collection} — a fragment writes component layers only; ${collection} is designed in Figma and comes in with tokens.json`);
    } else if (collection !== layer) {
      errors.push(`${collection} — the fragment sits in the ${layer} folder but writes ${collection}; move it to generated/${collection}/`);
    }
  }

  const all = flatten(scope ? merge(base, scope) : base);
  const paths = scope ? [...flatten(scope).keys()] : [...all.keys()];

  for (const path of paths) {
    const token = all.get(path);
    const [collection] = path.split('.');
    const inComponent = LAYERS.includes(collection);

    if (!GROUPS.has(collection)) {
      errors.push(`${path} — unknown collection "${collection}"; the collections are ${[...GROUPS].join(', ')}`);
      continue;
    }
    if (!TYPES.has(token.type)) {
      errors.push(`${path} — unknown type: ${token.type}`);
      continue;
    }
    if (inComponent && /(^|\s)TODO:/.test(token.description ?? '')) {
      questions.push(`${path} — ${token.description}`);
    }
    // A generated fragment carries a description only for an open question (§2). The Figma
    // export fills every description with "", so the whole-file check leaves them alone.
    if (scope && 'description' in token && !String(token.description).startsWith('TODO: ')) {
      errors.push(
        token.description === ''
          ? `${path} — empty description; leave the field out`
          : `${path} — description is written only for a "TODO: " note, found "${token.description}"`,
      );
    }
    if (inComponent) checkComponentPath(path, token, errors);
    if (collection === 'semantic' && path.split('.').length !== 3) {
      errors.push(`${path} — semantic tokens are named group/token, two levels deep`);
    }

    const ref = refOf(token.value);

    // Literal values.
    if (ref === null) {
      if (token.type === 'color' && !HEX.test(String(token.value))) {
        errors.push(`${path} — not a hex color: ${token.value}`);
      }
      if (token.type === 'dimension' && typeof token.value !== 'number') {
        errors.push(`${path} — not a number: ${JSON.stringify(token.value)}`);
      }
      if (collection === 'primitive' && token.type === 'dimension' && !Number.isInteger(token.value)) {
        errors.push(`${path} — fractional pixel value ${token.value}; pixel values are whole numbers`);
      }
      if (collection === 'semantic') {
        errors.push(`${path} — semantic must reference a primitive color, found a literal ${token.value}`);
      }
      if (inComponent) {
        errors.push(
          token.type === 'color'
            ? `${path} — literal color ${token.value}; a component color must reference a semantic role`
            : `${path} — raw value ${JSON.stringify(token.value)}; reference a primitive instead`,
        );
      }
      continue;
    }

    // References: target exists, types line up, no cycle.
    let cursor = ref;
    const seen = new Set([path]);
    while (cursor !== null) {
      if (seen.has(cursor)) {
        errors.push(`${path} — reference cycle through {${cursor}}`);
        break;
      }
      seen.add(cursor);

      const target = all.get(cursor);
      if (target === undefined) {
        if (inComponent && cursor === ref && ref.startsWith('semantic.')) {
          missingRoles.set(ref, (missingRoles.get(ref) ?? []).concat(path));
          errors.push(`${path} — semantic role {${ref}} does not exist yet; add it in Figma and re-export tokens.json`);
        } else {
          errors.push(`${path} — unresolved reference: {${cursor}}`);
        }
        break;
      }
      if (target.type !== token.type) {
        errors.push(`${path} — is ${token.type}, but {${cursor}} is ${target.type}`);
        break;
      }
      cursor = refOf(target.value);
    }

    // Reference direction between collections (§1).
    const [targetCollection, targetGroup] = ref.split('.');
    if (collection === 'primitive') {
      errors.push(`${path} — primitive holds raw values only, found a reference {${ref}}`);
    } else if (collection === 'semantic') {
      if (token.type !== 'color') errors.push(`${path} — semantic holds colors only, found ${token.type}`);
      else if (!(targetCollection === 'primitive' && targetGroup === 'color')) {
        errors.push(`${path} — semantic must reference primitive.color, found {${ref}}`);
      }
    } else if (inComponent) {
      if (LAYERS.includes(targetCollection)) {
        errors.push(`${path} — references another component token {${ref}}; components reference semantic or primitive only`);
      } else if (token.type === 'color') {
        if (targetCollection !== 'semantic') {
          errors.push(`${path} — component color must reference semantic, found {${ref}}; merge is blocked until a semantic role covers this color`);
        }
      } else if (targetCollection !== 'primitive' || targetGroup === 'color') {
        errors.push(`${path} — ${token.type} must reference a primitive scale, found {${ref}}`);
      } else {
        const property = path.split('.').pop();
        const scale = TYPOGRAPHY.test(property) ? null : propertyOf(property)?.scale;
        if (scale && !ref.startsWith(`primitive.${scale}.`)) {
          errors.push(`${path} — "${property}" comes from primitive.${scale}, found {${ref}}`);
        }
      }
    }
  }

  return { errors, questions, missingRoles, count: paths.length };
}

function report(label, items, marker) {
  if (items.length === 0) return;
  console.log(`${label} (${items.length}):`);
  for (const item of items) console.log(`  ${marker} ${item}`);
  console.log();
}

// Run only when invoked directly, so tests can import validate().
if (isMain(import.meta.url)) {
  const fragmentPath = process.argv[2];
  const base = JSON.parse(readFileSync('tokens.json', 'utf8'));
  const fragment = fragmentPath ? JSON.parse(readFileSync(fragmentPath, 'utf8')) : null;
  const { errors, questions, missingRoles, count } = validate(base, fragment, layerOf(fragmentPath ?? ''));

  console.log(`Checked ${fragmentPath ?? 'tokens.json'} — ${count} tokens\n`);
  report('Errors', errors, '✗');
  report(
    'Missing semantic roles — add them in Figma, re-export tokens.json, then merge',
    [...missingRoles].map(([role, users]) => `${role}  (used by ${users.join(', ')})`),
    '+',
  );
  report('Open questions', questions, '?');
  if (errors.length + questions.length === 0) console.log('Clean.');

  process.exit(errors.length > 0 ? 1 : 0);
}
