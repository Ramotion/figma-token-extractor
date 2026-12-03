#!/usr/bin/env node
/**
 * Classifies a colour taken from an SVG: finds it in the palette and lists the semantic roles
 * pointing at it. Answers "which case of §6 is this?" so colours are never matched by eye.
 *
 * A component colour may only reference a semantic role. When no role covers the colour the
 * case is *blocked*: the classifier prints the role (and, if needed, the primitive) to add in
 * Figma, and the fragment cannot be merged until they exist.
 *
 *   node scripts/color.mjs "#0083C9" "#F2F2F2"
 *   node scripts/color.mjs "#F2F2F2" --role=semantic.background.hover
 *   node scripts/color.mjs "#0A0A0A" --role=semantic.text.strong     (name for a missing role)
 */
import { readFileSync } from 'node:fs';
import { flatten, isMain, refOf } from './lib.mjs';

/** OKLab threshold: below it the colour is the same one lost in a round-trip. */
export const SNAP = 0.02;

/** The colour forms an SVG export contains. Anything else would classify as noise. */
const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** The dashed frame Figma draws around a section, never part of a component. */
const FIGMA_SECTION_FRAME = /^#9747ff/i;

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const expand = (hex) => {
  const value = hex.replace('#', '');
  return value.length === 3 || value.length === 4 ? [...value].map((c) => c + c).join('') : value;
};

export function oklab(hex) {
  const value = expand(hex);
  const [r, g, b] = [0, 2, 4].map((i) => toLinear(parseInt(value.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const alphaOf = (hex) => {
  const value = expand(hex);
  return value.length === 8 ? parseInt(value.slice(6, 8), 16) / 255 : 1;
};

/** Builds the palette and the primitive -> semantic-roles index once per run. */
export function index(tokens) {
  const all = flatten(tokens);

  const palette = [...all]
    .filter(([path, token]) => path.startsWith('primitive.') && token.type === 'color' && refOf(token.value) === null)
    .map(([path, token]) => [path, token.value]);

  // Every semantic role, the *_inverse groups included: those are the roles for dark surfaces.
  const roles = new Map();
  for (const [path, token] of all) {
    if (!path.startsWith('semantic.')) continue;
    const ref = refOf(token.value);
    if (ref !== null) roles.set(ref, (roles.get(ref) ?? []).concat(path));
  }

  return { all, palette, roles };
}

/** Ready-to-paste JSON for the semantic role (and primitive) a blocked colour needs. */
function proposalFor(kind, hex, primitivePath, roleName) {
  const [group, name] = (roleName ?? 'semantic.<group>.<name>').split('.').slice(1);
  const role = (value) => ({ semantic: { [group]: { [name]: { type: 'color', value } } } });

  if (kind === 'new-primitive') {
    const target = primitivePath ?? 'primitive.color.<hue>.<step>';
    const [, , hue, step] = target.split('.');
    return {
      ...role(`{${target}}`),
      primitive: { color: { [hue]: { [step]: { type: 'color', value: hex.toLowerCase() } } } },
    };
  }
  return role(`{${primitivePath}}`);
}

/**
 * Classifies one colour. Returns the §6 case, whether it blocks the merge, the ranked palette
 * matches, the semantic roles worth considering and, for a blocked case, what to add in Figma.
 *
 * `expectedRole` is the role the colour should have by meaning. When it exists it is compared
 * against the colour (case A2); when it does not exist yet it names the role to propose.
 */
export function classify(hex, { all, palette, roles }, expectedRole = null) {
  if (!HEX.test(hex)) throw new Error(`not a hex colour: ${hex}; use #rgb, #rgba, #rrggbb or #rrggbbaa`);
  if (FIGMA_SECTION_FRAME.test(hex)) return { case: '0', blocked: false, ranked: [], roles: [] };

  const lab = oklab(hex);
  const ranked = palette
    .map(([path, value]) => ({ path, value, delta: distance(lab, oklab(value)) }))
    .sort((a, b) => a.delta - b.delta);

  const nearest = ranked[0];
  const exact = nearest.delta < 1e-6;
  const role = expectedRole !== null ? all.get(expectedRole) : undefined;
  const newRoleName = expectedRole !== null && role === undefined ? expectedRole : null;

  if (alphaOf(hex) < 1) {
    return {
      case: 'D', blocked: true, ranked, roles: [], alpha: alphaOf(hex),
      proposal: proposalFor('new-primitive', hex, 'primitive.color.alpha.<name>', newRoleName),
    };
  }

  if (!exact && nearest.delta >= SNAP) {
    return { case: 'E', blocked: true, ranked, roles: [], proposal: proposalFor('new-primitive', hex, null, newRoleName) };
  }

  const candidates = roles.get(nearest.path) ?? [];

  if (candidates.length === 0) {
    return {
      case: exact ? 'B' : 'C', blocked: true, ranked, roles: [],
      proposal: proposalFor('role', hex, nearest.path, newRoleName),
    };
  }

  if (!exact) return { case: 'C', blocked: false, ranked, roles: candidates };

  if (role !== undefined && refOf(role.value) !== nearest.path) {
    return { case: 'A2', blocked: false, ranked, roles: candidates, expectedRole, pointsAt: refOf(role.value) };
  }

  return { case: 'A', blocked: false, ranked, roles: candidates };
}

const ADVICE = {
  0: 'Figma section frame, not part of the component. Ignore it.',
  A: 'Exact palette match with a semantic role.',
  A2: 'Exact match, but the role expected by meaning points at another colour.',
  B: 'Exact palette match, but no semantic role covers it.',
  C: `No exact match, but within ${SNAP} of a palette colour — likely lost in a round-trip.`,
  D: 'Translucent; the palette holds no colours with alpha.',
  E: `No palette colour within ${SNAP} — this colour is not in the system.`,
};

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2);
  const expectedRole = args.find((a) => a.startsWith('--role='))?.slice('--role='.length) ?? null;
  const tokens = JSON.parse(readFileSync('tokens.json', 'utf8'));
  const built = index(tokens);

  let failed = false;
  for (const input of args.filter((a) => !a.startsWith('--'))) {
    const hex = input.startsWith('#') ? input : `#${input}`;
    let result;
    try {
      result = classify(hex, built, expectedRole);
    } catch (error) {
      console.error(`\n${input}  —  ${error.message}`);
      failed = true;
      continue;
    }
    const [nearest] = result.ranked;

    console.log(`\n${hex}  —  case ${result.case}${result.blocked ? '  (BLOCKS MERGE)' : ''}`);
    console.log(`  ${ADVICE[result.case]}`);
    if (result.case === '0') continue;

    if (result.case === 'D') console.log(`  alpha ${result.alpha.toFixed(2)}`);
    else if (nearest.delta < 1e-6) console.log(`  exact match: ${nearest.path} ${nearest.value}`);
    else {
      console.log(`  nearest: ${nearest.path} ${nearest.value} dE=${nearest.delta.toFixed(4)}`);
      for (const { path, value, delta } of result.ranked.slice(1, 3)) {
        console.log(`           ${path} ${value} dE=${delta.toFixed(4)}`);
      }
    }

    if (result.case === 'A2') {
      console.log(`  ${result.expectedRole} points at ${result.pointsAt}`);
      console.log('  -> reference the role that matches by colour, plus a TODO note about the mismatch:');
      for (const r of result.roles) console.log(`       {${r}}`);
    } else if (result.case === 'A' && result.roles.length === 1) {
      console.log(`  -> {${result.roles[0]}}`);
    } else if (result.case === 'A' || result.case === 'C') {
      console.log(`  -> pick the role that matches the meaning${result.case === 'C' ? `, plus a TODO note carrying ${hex}` : ''}:`);
      for (const r of result.roles) console.log(`       {${r}}`);
    } else if (result.blocked) {
      const role = Object.entries(result.proposal.semantic)[0];
      const roleRef = `semantic.${role[0]}.${Object.keys(role[1])[0]}`;
      console.log(`  -> no semantic role covers this colour. Reference the role it should have — {${roleRef}} —`);
      console.log('     and add it in Figma. The merge stays blocked until tokens.json has it:');
      console.log(JSON.stringify(result.proposal, null, 2).replace(/^/gm, '     '));
    }
  }

  if (failed) process.exit(1);
}
