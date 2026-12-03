import { useMemo } from 'react';
import { validate } from '../../scripts/check.mjs';
import { tokens } from '../data.js';
import { Icon, Json } from './shared.jsx';

/** One small fragment per rule in §7 of docs/token-rules.md. The output below each is computed. */
const RULES = [
  {
    title: 'A component colour references a primitive',
    why: 'Components speak in meanings. A primitive skips the semantic layer, and the component no longer follows when the role is re-pointed.',
    fragment: { tag: { background: { type: 'color', value: '{primitive.color.sky.600}' } } },
  },
  {
    title: 'A component colour is a hex literal',
    why: 'A literal is not linked to anything — it never changes with the system.',
    fragment: { tag: { background: { type: 'color', value: '#0083c9' } } },
  },
  {
    title: 'The semantic role does not exist yet',
    why: 'This is the intended block: the role is added in Figma, then the same fragment merges.',
    fragment: { tag: { 'text-color': { type: 'color', value: '{semantic.text.strong}' } } },
  },
  {
    title: 'A raw number',
    why: 'Every size comes from a primitive scale, so the scale stays the single place to change it.',
    fragment: { tag: { 'padding-x': { type: 'dimension', value: 12 } } },
  },
  {
    title: 'A dimension from the wrong scale',
    why: 'The scale follows what the value is: spacing/8 and radius/8 are both 8px, but only one is a radius.',
    fragment: { tag: { radius: { type: 'dimension', value: '{primitive.spacing.8}' } } },
  },
  {
    title: 'A component references another component',
    why: 'Components stay independent; a change to one never ripples into another.',
    fragment: { chip: { background: { type: 'color', value: '{atoms.tag.background}' } } },
  },
  {
    title: 'An unknown property',
    why: 'The last segment must be a known property, so its type and scale can be checked.',
    fragment: { input: { 'border-thickness': { type: 'dimension', value: '{primitive.border-weight.1}' } } },
  },
  {
    title: 'Typography in a component',
    why: 'Text is set with text styles in the design system. The report names the style instead.',
    fragment: { tag: { 'font-size': { type: 'dimension', value: '{primitive.typography.font-size.14}' } } },
  },
  {
    title: 'Folders out of order',
    why: 'Variants, sizes and states nest in order; part folders can occur at any level, matching the design system.',
    fragment: { tag: { hover: { secondary: { background: { type: 'color', value: '{semantic.background.secondary}' } } } } },
  },
  {
    title: 'A size glued onto a folder name',
    why: 'A size is its own folder: icon/xs, never icon-xs.',
    fragment: { button: { 'icon-xs': { size: { type: 'dimension', value: '{primitive.size.16}' } } } },
  },
  {
    title: 'A description that is not a TODO note',
    why: 'A description in Figma means “a person must decide something”. Anything else is noise.',
    fragment: { tag: { radius: { type: 'dimension', value: '{primitive.radius.4}', description: 'Corner radius of the tag' } } },
  },
  {
    title: 'A fragment that writes semantic',
    why: 'Roles are designed in Figma. A fragment that added one itself would slip past the very block that sends missing roles to a designer.',
    fragment: { semantic: { text: { strong: { type: 'color', value: '{primitive.color.neutral.950}' } } } },
  },
  {
    title: 'A fragment that writes another layer',
    why: 'The folder decides the layer. A molecules wrapper in generated/atoms/ would land somewhere the reader of the folder does not expect.',
    fragment: { molecules: { card: { gap: { type: 'dimension', value: '{primitive.spacing.8}' } } } },
  },
];

function Rule({ rule, index }) {
  const result = useMemo(() => validate(tokens, rule.fragment, 'atoms'), [rule]);
  const blocked = result.missingRoles.size > 0;
  return (
    <details className="ti-case" open={index < 2}>
      <summary>
        <span className="ti-case__icon">
          <Icon name={blocked ? 'lock' : 'close'} size={14} />
        </span>
        <strong>{rule.title}</strong>
        <span className="ti-case__section">{blocked ? 'blocked until Figma' : 'error'}</span>
        <Icon name="down" size={14} />
      </summary>
      <div className="ti-case__body">
        <Json>{JSON.stringify(rule.fragment, null, 2)}</Json>
        <div className="ti-case__right">
          <small>npm run check says</small>
          <div className="ti-case__output">
            {result.errors.map((e) => (
              <code key={e} className="is-error">✗ {e}</code>
            ))}
          </div>
          <p><strong>Why it is a rule:</strong> {rule.why}</p>
        </div>
      </div>
    </details>
  );
}

/** Every rule of the validator, each broken once, with the real error it produces. */
export function RulesGallery() {
  return (
    <div className="ti-cases sb-unstyled">
      {RULES.map((rule, i) => (
        <Rule key={rule.title} rule={rule} index={i} />
      ))}
    </div>
  );
}
