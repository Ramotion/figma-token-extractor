import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { flatten, isMain, layerOf, merge, refOf, wrap } from '../scripts/lib.mjs';
import { validate } from '../scripts/check.mjs';
import { apply, prune, stale } from '../scripts/merge.mjs';
import { classify, index } from '../scripts/color.mjs';

const tokens = JSON.parse(readFileSync('tokens.json', 'utf8'));
const example = JSON.parse(readFileSync('examples/tab.json', 'utf8'));

const token = (type, value, description) =>
  description === undefined ? { type, value } : { type, value, description };

/** Errors a one-token component fragment produces. */
const errorsOf = (fragment, layer = 'atoms') => validate(tokens, fragment, layer).errors.join('\n');

/* ------------------------------------------------------------- the files */

test('tokens.json follows every rule', () => {
  assert.deepEqual(validate(tokens).errors, []);
});

test('the example is blocked by exactly the four semantic roles it needs', () => {
  const { errors, missingRoles } = validate(tokens, example);
  assert.deepEqual(
    [...missingRoles.keys()].sort(),
    ['semantic.border.accent', 'semantic.shadow.subtle', 'semantic.text.accent', 'semantic.text.strong'],
  );
  assert.equal(errors.length, 4, errors.join('\n'));
});

test('the example merges cleanly once Figma has the roles', () => {
  const withRoles = merge(tokens, {
    primitive: { color: { alpha: { 'black-4': token('color', '#0000000a') } } },
    semantic: {
      text: { strong: token('color', '{primitive.color.neutral.950}'), accent: token('color', '{primitive.color.sky.600}') },
      border: { accent: token('color', '{primitive.color.sky.600}') },
      shadow: { subtle: token('color', '{primitive.color.alpha.black-4}') },
    },
  });
  assert.deepEqual(validate(withRoles, example).errors, []);
});

test('the example carries its open questions', () => {
  assert.equal(validate(tokens, example).questions.length, 5);
});

/* --------------------------------------------------------------- helpers */

test('flatten and refOf read the tree', () => {
  const flat = flatten({ a: { b: token('color', '{a.c}') } });
  assert.equal(flat.size, 1);
  assert.equal(refOf(flat.get('a.b').value), 'a.c');
  assert.equal(refOf('#ffffff'), null);
});

test('wrap only adds the layer envelope when needed', () => {
  assert.deepEqual(Object.keys(wrap({ tab: {} })), ['atoms']);
  assert.deepEqual(Object.keys(wrap({ semantic: {} })), ['semantic']);
  assert.deepEqual(Object.keys(wrap({ card: {} }, 'molecules')), ['molecules']);
  assert.deepEqual(Object.keys(wrap({ molecules: {} }, 'atoms')), ['molecules']);
});

test('layerOf reads the layer from the folder', () => {
  assert.equal(layerOf('generated/molecules/card.json'), 'molecules');
  assert.equal(layerOf('generated/organisms/header.json'), 'organisms');
  assert.equal(layerOf('generated/atoms/button.json'), 'atoms');
  assert.equal(layerOf('generated/button.json'), 'atoms', 'flat layout stays atoms');
  assert.equal(layerOf('molecules.json'), 'atoms', 'only folders count, not the file name');
});

test('a fragment writes its own component layer only', () => {
  const role = { text: { strong: token('color', '{primitive.color.neutral.950}') } };
  assert.match(errorsOf({ semantic: role }), /semantic — a fragment writes component layers only/);
  assert.match(errorsOf({ primitive: { color: {} } }), /primitive — a fragment writes component layers only/);

  const card = { card: { gap: token('dimension', '{primitive.spacing.8}') } };
  assert.match(errorsOf({ molecules: card }, 'atoms'), /sits in the atoms folder but writes molecules/);
  assert.equal(errorsOf({ molecules: card }, 'molecules'), '', 'an explicit wrapper of its own layer is fine');
  assert.equal(errorsOf(card, 'molecules'), '');
});

/* ------------------------------------------------------- component colors */

test('a component color must reference semantic', () => {
  assert.match(errorsOf({ tab: { background: token('color', '{primitive.color.sky.600}') } }), /must reference semantic/);
  assert.match(errorsOf({ tab: { background: token('color', '#123456') } }), /literal color/);
  assert.equal(errorsOf({ tab: { background: token('color', '{semantic.background.primary}') } }), '');
});

test('a missing semantic role blocks the merge and is named', () => {
  const { errors, missingRoles } = validate(tokens, { tab: { 'text-color': token('color', '{semantic.text.strong}') } });
  assert.match(errors.join(), /does not exist yet/);
  assert.deepEqual([...missingRoles.keys()], ['semantic.text.strong']);
});

/* --------------------------------------------------- component dimensions */

test('a component dimension must reference the right primitive scale', () => {
  assert.match(errorsOf({ tab: { 'padding-x': token('dimension', 12) } }), /raw value 12/);
  assert.match(errorsOf({ tab: { radius: token('dimension', '{primitive.spacing.8}') } }), /comes from primitive\.radius/);
  assert.match(errorsOf({ tab: { 'border-size': token('dimension', '{primitive.spacing.1}') } }), /comes from primitive\.border-weight/);
  assert.match(errorsOf({ tab: { 'icon-size': token('dimension', '{primitive.spacing.16}') } }), /comes from primitive\.size/);
  assert.match(errorsOf({ tab: { opacity: token('dimension', 0.5) } }), /raw value/);
  assert.equal(errorsOf({ tab: { radius: token('dimension', '{primitive.radius.full}') } }), '');
});

test('prefixed properties pick their scale from the suffix', () => {
  const card = {
    card: {
      'title-color': token('color', '{semantic.text.primary}'),
      'footer-padding-top': token('dimension', '{primitive.spacing.12}'),
      'label-width': token('dimension', '{primitive.size.80}'),
      'divider-size': token('dimension', '{primitive.border-weight.1}'),
    },
  };
  assert.equal(errorsOf(card, 'molecules'), '');
});

test('a component never references another component', () => {
  assert.match(errorsOf({ tab: { background: token('color', '{atoms.tag.background}') } }), /another component token/);
});

test('typography is a text style, not a component token', () => {
  assert.match(errorsOf({ tab: { 'font-size': token('dimension', '{primitive.typography.font-size.14}') } }), /text style/);
});

test('the property must be known and of the right type', () => {
  assert.match(errorsOf({ tab: { thickness: token('dimension', '{primitive.spacing.2}') } }), /unknown property "thickness"/);
  assert.match(errorsOf({ tab: { background: token('dimension', '{primitive.spacing.2}') } }), /must be a color/);
});

/* --------------------------------------------------------- component folders */

test('folders nest as part / variant / size / state', () => {
  const ok = { tag: { secondary: { active: { hover: { background: token('color', '{semantic.background.brand-hover}') } } } } };
  assert.equal(errorsOf(ok), '');
  const parts = { 'value-popover': { row: { hover: { background: token('color', '{semantic.background.hover}') } } } };
  assert.equal(errorsOf(parts, 'molecules'), '');
  const wrong = { tag: { hover: { secondary: { background: token('color', '{semantic.background.hover}') } } } };
  assert.match(errorsOf(wrong), /folders out of order/);
});

test('a size glued onto a folder name is split', () => {
  const glued = { button: { 'icon-xs': { size: token('dimension', '{primitive.size.24}') } } };
  assert.match(errorsOf(glued), /split it: "icon\/xs"/);
  const split = { button: { icon: { xs: { size: token('dimension', '{primitive.size.24}') } } } };
  assert.equal(errorsOf(split), '');
});

/* ----------------------------------------------------------- descriptions */

test('a generated token carries a description only as a TODO note', () => {
  const plain = { tab: { radius: token('dimension', '{primitive.radius.4}', 'corner of the tab') } };
  assert.match(errorsOf(plain), /description is written only for a "TODO: " note/);
  const empty = { tab: { radius: token('dimension', '{primitive.radius.4}', '') } };
  assert.match(errorsOf(empty), /empty description; leave the field out/);
  const note = { tab: { radius: token('dimension', '{primitive.radius.4}', 'TODO: measured 5px, radius has 4 and 6') } };
  assert.equal(errorsOf(note), '');
  assert.equal(errorsOf({ tab: { radius: token('dimension', '{primitive.radius.4}') } }), '');
});

test('the Figma export keeps its empty descriptions', () => {
  const exported = [...flatten(tokens).values()].filter((t) => t.description === '');
  assert.ok(exported.length > 0, 'the export fills descriptions with ""');
  assert.deepEqual(validate(tokens).errors, []);
});

test('the example writes descriptions only for its open questions', () => {
  const described = [...flatten(example).values()].filter((t) => 'description' in t);
  assert.equal(described.length, 5);
  assert.ok(described.every((t) => t.description.startsWith('TODO: ')));
});

/* ------------------------------------------------- primitive and semantic */

test('primitive holds whole raw values only', () => {
  const tree = merge(tokens, {
    primitive: {
      'border-weight': { '0_5': token('dimension', 0.5) },
      color: { copy: token('color', '{primitive.color.blue.500}') },
    },
  });
  const errors = validate(tree).errors.join('\n');
  assert.match(errors, /border-weight\.0_5 — fractional pixel value/);
  assert.match(errors, /color\.copy — primitive holds raw values only/);
});

test('semantic holds colors that reference primitive.color, two levels deep', () => {
  const tree = merge(tokens, {
    semantic: {
      text: { raw: token('color', '#ff0000'), gap: token('dimension', '{primitive.spacing.8}') },
      deep: { a: { b: token('color', '{primitive.color.blue.500}') } },
    },
  });
  const errors = validate(tree).errors.join('\n');
  assert.match(errors, /text\.raw — semantic must reference a primitive color/);
  assert.match(errors, /text\.gap — semantic holds colors only/);
  assert.match(errors, /deep\.a\.b — semantic tokens are named group\/token/);
});

test('an unknown collection is rejected', () => {
  const tree = merge(tokens, { theme: { light: { surface: token('color', '{semantic.background.primary}') } } });
  assert.match(validate(tree).errors.join(), /unknown collection "theme"/);
});

/* ---------------------------------------------------------- references */

test('validate rejects a broken reference, a type mismatch and a cycle', () => {
  assert.match(errorsOf({ tab: { radius: token('dimension', '{primitive.radius.nope}') } }), /unresolved reference/);
  assert.match(errorsOf({ tab: { radius: token('dimension', '{semantic.text.primary}') } }), /is dimension, but .* is color/);
  const cyclic = { semantic: { a: { b: token('color', '{semantic.a.c}'), c: token('color', '{semantic.a.b}') } } };
  assert.match(validate(cyclic).errors.join(), /reference cycle/);
});

test('validate rejects malformed literals', () => {
  const errors = errorsOf({ tab: { background: token('color', 'rgb(0,0,0)'), radius: token('dimension', 'wide') } });
  assert.match(errors, /not a hex color/);
  assert.match(errors, /not a number/);
});

/* ---------------------------------------------------------------- colors */

test('classify covers every case of the colour policy', () => {
  const built = index(tokens);
  const of = (hex, role) => classify(hex, built, role);

  assert.equal(of('#9747FF').case, '0', 'Figma section frame');
  assert.equal(of('#FAFAFA').case, 'A', 'exact match with a role');
  assert.equal(of('#F2F2F2', 'semantic.background.hover').case, 'A2', 'role points elsewhere');
  assert.equal(of('#0083C9').case, 'B', 'exact match, no role');
  assert.equal(of('#00000014').case, 'D', 'translucent');
  assert.equal(of('#7a8b3c').case, 'E', 'not in the system');

  for (const hex of ['#FAFAFA', '#9747FF']) assert.equal(of(hex).blocked, false);
  for (const hex of ['#0083C9', '#00000014', '#7a8b3c']) assert.equal(of(hex).blocked, true, hex);
});

test('a near match is usable only when a role covers it', () => {
  const built = index(tokens);
  const near = classify('#fafafb', built); // a hair off neutral.50, which has roles
  assert.equal(near.case, 'C');
  assert.equal(near.blocked, false);
  const nearNoRole = classify('#0084c9', built); // a hair off sky.600, which has none
  assert.equal(nearNoRole.case, 'C');
  assert.equal(nearNoRole.blocked, true);
});

test('roles for dark surfaces are offered too', () => {
  const { roles } = classify('#FAFAFA', index(tokens));
  assert.ok(roles.includes('semantic.text_inverse.primary'), roles.join());
});

test('a blocked colour proposes the role to add in Figma', () => {
  const { proposal } = classify('#0A0A0A', index(tokens), 'semantic.text.strong');
  assert.deepEqual(proposal, { semantic: { text: { strong: token('color', '{primitive.color.neutral.950}') } } });
  const translucent = classify('#0000000a', index(tokens), 'semantic.shadow.subtle').proposal;
  assert.equal(translucent.primitive.color.alpha['<name>'].value, '#0000000a');
});

test('classify ranks matches by ascending distance', () => {
  const { ranked } = classify('#fafafa', index(tokens));
  assert.equal(ranked[0].delta, 0, 'an exact match sits at distance zero');
  const sorted = ranked.every((entry, i) => i === 0 || ranked[i - 1].delta <= entry.delta);
  assert.ok(sorted, 'ranked list is ordered by distance');
});

test('classify refuses anything that is not a hex colour', () => {
  const built = index(tokens);
  for (const input of ['#zzzzzz', '#blue', '#12345', 'FAFAFA', 'rgb(0,0,0)']) {
    assert.throws(() => classify(input, built), /not a hex colour/, input);
  }
});

/* ----------------------------------------------------------------- merge */

test('apply reports added, changed and untouched tokens', () => {
  const base = { atoms: { tab: { radius: token('dimension', '{primitive.spacing.4}') } } };
  const patch = {
    atoms: { tab: { radius: token('dimension', '{primitive.radius.4}'), gap: token('dimension', '{primitive.spacing.8}') } },
  };
  const { added, changed, untouched } = apply(base, patch);
  assert.deepEqual(added, ['atoms.tab.gap']);
  assert.equal(changed[0].path, 'atoms.tab.radius');
  assert.equal(changed[0].after, '{primitive.radius.4}');
  assert.deepEqual(untouched, []);
});

test('apply keeps fields the fragment does not carry', () => {
  const base = { atoms: { tab: { radius: token('dimension', '{primitive.spacing.4}', 'kept') } } };
  apply(base, { atoms: { tab: { radius: token('dimension', '{primitive.radius.4}') } } });
  assert.equal(base.atoms.tab.radius.description, 'kept');
});

test('apply removes a TODO the fragment no longer carries', () => {
  const base = { atoms: { tab: { 'text-color': token('color', '{semantic.text.strong}', 'TODO: case B - no role') } } };
  apply(base, { atoms: { tab: { 'text-color': token('color', '{semantic.text.strong}') } } });
  assert.equal('description' in base.atoms.tab['text-color'], false);
});

test('apply preserves key order and appends new keys', () => {
  const base = { atoms: { tab: { a: token('dimension', 1), b: token('dimension', 2) } } };
  apply(base, { atoms: { tab: { c: token('dimension', 3) } } });
  assert.deepEqual(Object.keys(base.atoms.tab), ['a', 'b', 'c']);
});

test('stale finds tokens the fragment no longer has, prune removes them', () => {
  const base = {
    atoms: {
      tab: { gap: token('dimension', 1), hover: { background: token('color', 'x') } },
      tag: { gap: token('dimension', 1) },
    },
  };
  const patch = { atoms: { tab: { gap: token('dimension', 1) } } };
  const outdated = stale(base, patch);
  assert.deepEqual(outdated, ['atoms.tab.hover.background'], 'other components are never stale');
  prune(base, outdated);
  assert.deepEqual(Object.keys(base.atoms.tab), ['gap'], 'the emptied folder goes too');
  assert.ok(base.atoms.tag.gap, 'other components are untouched');
});

/* ------------------------------------------------------- command line */

test('isMain matches a path with spaces and non-ASCII characters', () => {
  const path = '/tmp/my tokens/ёлка/check.mjs';
  const saved = process.argv[1];
  try {
    process.argv[1] = path;
    assert.equal(isMain(pathToFileURL(path).href), true);
    assert.equal(isMain(pathToFileURL('/tmp/other.mjs').href), false);
  } finally {
    process.argv[1] = saved;
  }
});

test('check runs from a folder whose path has a space', () => {
  const dir = mkdtempSync(join(tmpdir(), 'token extractor '));
  try {
    cpSync('scripts', join(dir, 'scripts'), { recursive: true });
    cpSync('tokens.json', join(dir, 'tokens.json'));
    const out = execFileSync(process.execPath, ['scripts/check.mjs'], { cwd: dir, encoding: 'utf8' });
    assert.match(out, /Checked tokens\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});


// Keep the validator compatible with the pinned, complete upstream export.
test('Ramotion 1.5.0 upstream export validates without errors', () => {
  const upstream = JSON.parse(readFileSync('vendor/design-system/tokens.json', 'utf8'));
  assert.deepEqual(validate(upstream).errors, []);
  const wrongScale = structuredClone(upstream);
  wrongScale.molecules.card['line-height'].value = '{primitive.size.20}';
  assert.match(validate(wrongScale).errors.join('\n'), /primitive.typography.line-height/);
  const wrongOrder = { slider: { hover: { fill: { blue: { background: token('color', '{semantic.background.hover}') } } } } };
  assert.match(errorsOf(wrongOrder), /folders out of order/);
});
