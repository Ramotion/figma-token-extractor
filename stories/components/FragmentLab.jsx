import SystemCheckbox from '../../vendor/design-system/src/components/atoms/Checkbox/Checkbox';
import { useMemo, useState } from 'react';
import { validate } from '../../scripts/check.mjs';
import { apply, prune, stale } from '../../scripts/merge.mjs';
import { LAYERS, wrap } from '../../scripts/lib.mjs';
import { clone, exampleFragment, tokens, tokensWithProposal } from '../data.js';
import { Button, CheckOutput, Icon } from './shared.jsx';
import { MergeReport } from './WorkedExample.jsx';

const pretty = (value) => JSON.stringify(value, null, 2);

const PRESETS = [
  {
    id: 'tab',
    label: 'Worked example',
    description: 'examples/tab.json — blocked by four missing roles.',
    fragment: exampleFragment,
    layer: 'atoms',
  },
  {
    id: 'tab-unblocked',
    label: 'Example, roles added',
    description: 'The same fragment once Figma has the roles: it merges, and lists stale tokens.',
    fragment: exampleFragment,
    layer: 'atoms',
    withProposal: true,
  },
  {
    id: 'badge',
    label: 'A clean new component',
    description: 'atoms.badge, every rule followed — merges straight away.',
    layer: 'atoms',
    fragment: {
      badge: {
        background: { type: 'color', value: '{semantic.background.brand}' },
        'text-color': { type: 'color', value: '{semantic.text_inverse.primary}' },
        'padding-x': { type: 'dimension', value: '{primitive.spacing.8}' },
        'padding-y': { type: 'dimension', value: '{primitive.spacing.4}' },
        radius: { type: 'dimension', value: '{primitive.radius.full}' },
        secondary: { background: { type: 'color', value: '{semantic.background.secondary}' } },
      },
    },
  },
  {
    id: 'broken',
    label: 'Broken fragment',
    description: 'Several rules broken at once — check lists every one.',
    layer: 'atoms',
    fragment: {
      chip: {
        background: { type: 'color', value: '#2f77ea' },
        'padding-x': { type: 'dimension', value: 12 },
        radius: { type: 'dimension', value: '{primitive.spacing.8}' },
        'font-size': { type: 'dimension', value: 14 },
        hover: { secondary: { background: { type: 'color', value: '{primitive.color.blue.600}' } } },
      },
    },
  },
];

/** Edit a fragment, run check and a dry merge against tokens.json — the scripts, in the browser. */
export function FragmentLab() {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [source, setSource] = useState(pretty(PRESETS[0].fragment));
  const [layer, setLayer] = useState('atoms');
  const [pruning, setPruning] = useState(false);
  const [withProposal, setWithProposal] = useState(false);

  const base = withProposal ? tokensWithProposal : tokens;

  const outcome = useMemo(() => {
    let fragment;
    try {
      fragment = JSON.parse(source);
    } catch (error) {
      return { parseError: error.message };
    }
    const check = validate(base, fragment, layer);
    if (check.errors.length) return { check };
    const target = clone(base);
    const patch = wrap(clone(fragment), layer);
    const outdated = stale(target, patch);
    const merged = apply(target, patch);
    if (pruning) prune(target, outdated);
    return { check, merge: { ...merged, stale: outdated } };
  }, [source, layer, base, pruning]);

  const choose = (next) => {
    setPreset(next);
    setSource(pretty(next.fragment));
    setLayer(next.layer);
    setWithProposal(Boolean(next.withProposal));
  };

  return (
    <div className="ti-play sb-unstyled">
      <div className="ti-play__presets">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className={`ti-play__preset ${p.id === preset.id ? 'is-active' : ''}`} onClick={() => choose(p)}>
            <strong>{p.label}</strong>
            <small>{p.description}</small>
          </button>
        ))}
      </div>

      <div className="tx-lab">
        <section className="ti-play__editor">
          <header>
            <span>
              <Icon name="file" /> generated/
              <select value={layer} onChange={(e) => setLayer(e.target.value)} aria-label="Layer">
                {LAYERS.map((l) => <option key={l}>{l}</option>)}
              </select>
              /{Object.keys(outcome.parseError ? {} : JSON.parse(source))[0] ?? 'component'}.json
            </span>
          </header>
          <textarea value={source} onChange={(e) => setSource(e.target.value)} spellCheck={false} aria-label="Fragment JSON" />
          {outcome.parseError && (
            <div className="ti-play__parse-error">
              <Icon name="close" size={14} /> {outcome.parseError}
            </div>
          )}
          <footer>
            <SystemCheckbox className="ti-play__keep" checked={withProposal} onChange={(e) => setWithProposal(e.target.checked)}>tokens.json has the worked example’s 4 roles</SystemCheckbox>
            <SystemCheckbox className="ti-play__keep" checked={pruning} onChange={(e) => setPruning(e.target.checked)}>--prune</SystemCheckbox>
          </footer>
        </section>

        <section className="tx-lab__out">
          {outcome.check && (
            <>
              <h4>npm run check -- generated/{layer}/…</h4>
              <CheckOutput result={outcome.check} />
              <h4>npm run merge -- … --dry{pruning ? ' --prune' : ''}</h4>
              {outcome.merge ? (
                <MergeReport result={outcome.merge} pruned={pruning} />
              ) : (
                <div className="tx-merge tx-merge--refused">
                  <Icon name="lock" size={18} />
                  <div>
                    <strong>Refused: {outcome.check.errors.length} error(s), nothing was merged.</strong>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
      <p className="tx-muted tx-lab__note">
        Nothing is written: like <code>--dry</code>, the merge runs on a copy of tokens.json.
      </p>
    </div>
  );
}
