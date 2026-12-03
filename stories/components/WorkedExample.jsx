import { useMemo, useState } from 'react';
import { validate } from '../../scripts/check.mjs';
import { classify, index } from '../../scripts/color.mjs';
import { apply, stale } from '../../scripts/merge.mjs';
import { wrap } from '../../scripts/lib.mjs';
import { clone, colorIndex, exampleFragment, exampleProposal, tabsSvg, tokens, tokensWithProposal } from '../data.js';
import { Button, CaseBadge, CheckOutput, Icon, Json, Swatch } from './shared.jsx';

/** What examples/README.md reads out of the four variant groups of tabs.svg. */
const VARIANTS = [
  { id: 'active=False, hover=No', background: null, text: '#0A0A0A', border: null, shadow: null },
  { id: 'active=False, hover=Yes', background: '#F2F2F2', text: '#0A0A0A', border: null, shadow: 'x 4 · y 4 · blur 8' },
  { id: 'active=True, hover=No', background: '#FAFAFA', text: '#0083C9', border: null, shadow: null },
  { id: 'active=True, hover=Yes', background: '#FAFAFA', text: '#0083C9', border: '1px #0083C9', shadow: null },
];

const COLOURS = [
  { hex: '#0A0A0A', use: 'text', role: 'semantic.text.strong' },
  { hex: '#F2F2F2', use: 'hover background', role: 'semantic.background.hover' },
  { hex: '#FAFAFA', use: 'active background', role: null },
  { hex: '#0083C9', use: 'active text and border', role: 'semantic.text.accent' },
  { hex: '#0000000a', use: 'hover shadow', role: 'semantic.shadow.subtle' },
];

const STAGES = ['Read the SVG', 'Classify colours', 'Write the fragment', 'Check', 'Unblock in Figma', 'Merge'];

function Cell({ value }) {
  if (!value) return <span className="tx-muted">—</span>;
  const hex = value.match(/#[0-9a-f]{6}/i)?.[0];
  return (
    <span className="ti-value">
      {hex && <Swatch color={hex} size={14} />}
      <code>{value}</code>
    </span>
  );
}

/** examples/tabs.svg → examples/tab.json, every step computed by the scripts. */
export function WorkedExample() {
  const [stage, setStage] = useState(0);
  const [unblocked, setUnblocked] = useState(false);

  const base = unblocked ? tokensWithProposal : tokens;
  const check = useMemo(() => validate(base, exampleFragment, 'atoms'), [base]);
  const colours = useMemo(() => {
    const built = unblocked ? index(tokensWithProposal) : colorIndex;
    return COLOURS.map((c) => ({ ...c, result: classify(c.hex, built, c.role) }));
  }, [unblocked]);
  const mergeResult = useMemo(() => {
    if (check.errors.length) return null;
    const target = clone(base);
    const patch = wrap(clone(exampleFragment), 'atoms');
    const outdated = stale(target, patch);
    return { ...apply(target, patch), stale: outdated };
  }, [base, check]);

  return (
    <div className="tx-walk sb-unstyled">
      <ol className="tx-walk__stages">
        {STAGES.map((label, i) => (
          <li key={label}>
            <button type="button" className={`${i === stage ? 'is-active' : ''} ${i < stage ? 'is-done' : ''}`} onClick={() => setStage(i)}>
              <span>{i < stage ? <Icon name="check" size={12} /> : i + 1}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>

      <div className="tx-walk__body" key={`${stage}-${unblocked}`}>
        {stage === 0 && (
          <>
            <p className="tx-walk__lead">
              Four variants, exported together. Figma names every group after its properties — <code>active=True, hover=Yes</code> — which is
              how the variant matrix is read. The dashed violet frame is Figma’s section wrapper and is ignored.
            </p>
            <div className="tx-walk__svg" dangerouslySetInnerHTML={{ __html: tabsSvg }} />
            <table className="tx-table">
              <thead>
                <tr><th>Variant</th><th>Background</th><th>Text</th><th>Border</th><th>Shadow</th></tr>
              </thead>
              <tbody>
                {VARIANTS.map((v) => (
                  <tr key={v.id}>
                    <td><code>{v.id}</code></td>
                    <td><Cell value={v.background} /></td>
                    <td><Cell value={v.text} /></td>
                    <td><Cell value={v.border} /></td>
                    <td><Cell value={v.shadow} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="tx-walk__note">
              The shadow’s <code>stdDeviation="4"</code> is half of Figma’s blur, so the blur is <strong>8</strong>. Its colour is the last row of
              the colour matrix: black at 4%, <code>#0000000a</code>.
            </p>
          </>
        )}

        {stage === 1 && (
          <>
            <p className="tx-walk__lead">
              Every colour goes through <code>npm run color</code>. Where the meaning is clear, the role it should have is passed with{' '}
              <code>--role</code>. Live result{unblocked ? ', after the roles were added' : ''}:
            </p>
            <div className="tx-walk__colours">
              {colours.map(({ hex, use, role, result }) => (
                <div key={hex} className="tx-walk__colour">
                  <Swatch color={hex} size={34} />
                  <div>
                    <strong>{hex}</strong> <small>{use}</small>
                    {role && <code className="tx-walk__role">--role={role}</code>}
                  </div>
                  <CaseBadge result={result} />
                </div>
              ))}
            </div>
          </>
        )}

        {stage === 2 && (
          <>
            <p className="tx-walk__lead">
              The base state (<code>active=False, hover=No</code>) goes to the root; every other variant only adds what differs from its nearest
              parent. <code>active.hover</code> differs from <code>active</code> by the border alone — so that is all it holds. 13 tokens, five of
              them with a <code>TODO</code> note.
            </p>
            <Json className="tx-walk__json">{JSON.stringify(exampleFragment, null, 2)}</Json>
          </>
        )}

        {stage === 3 && (
          <>
            <p className="tx-walk__lead">
              <code>npm run check -- generated/atoms/tab.json</code>, run right here against tokens.json
              {unblocked ? ' with the four roles added' : ''}:
            </p>
            <CheckOutput result={check} />
          </>
        )}

        {stage === 4 && (
          <>
            <p className="tx-walk__lead">
              The fragment is correct as written; Figma lacks the roles it points at. The classifier already printed what to add. A designer
              reviews the open questions, adds the roles in Figma and re-exports <code>tokens.json</code>:
            </p>
            <Json>{JSON.stringify(exampleProposal, null, 2)}</Json>
            <div className="tx-walk__toggle">
              <Button variant={unblocked ? 'secondary' : 'primary'} onClick={() => setUnblocked((u) => !u)}>
                {unblocked ? 'Undo: remove the roles again' : 'Add these to tokens.json, as a re-export would'}
              </Button>
              <span className={unblocked ? 'is-ok' : 'is-block'}>
                <Icon name={unblocked ? 'check' : 'lock'} size={14} />
                {unblocked ? `check: ${check.errors.length} errors — the same fragment now passes` : `check: ${check.errors.length} errors — merge refused`}
              </span>
            </div>
          </>
        )}

        {stage === 5 && (
          <>
            <p className="tx-walk__lead">
              <code>npm run merge -- generated/atoms/tab.json --dry</code>
            </p>
            {!mergeResult ? (
              <div className="tx-merge tx-merge--refused">
                <Icon name="lock" size={18} />
                <div>
                  <strong>Nothing was merged: {check.errors.length} error(s).</strong>
                  <p>Add these semantic roles in Figma, re-export tokens.json, then merge again:</p>
                  {[...check.missingRoles.keys()].map((role) => <code key={role}>+ {role}</code>)}
                  <Button variant="primary" onClick={() => { setUnblocked(true); }}>Add the roles and try again</Button>
                </div>
              </div>
            ) : (
              <MergeReport result={mergeResult} />
            )}
          </>
        )}
      </div>

      <div className="tx-walk__nav">
        <Button variant="ghost" disabled={stage === 0} onClick={() => setStage((s) => s - 1)}>Back</Button>
        <span className={`tx-walk__state ${unblocked ? 'is-ok' : 'is-block'}`}>
          tokens.json: {unblocked ? 'roles added' : 'as exported — 4 roles missing'}
        </span>
        <Button variant="primary" disabled={stage === STAGES.length - 1} onClick={() => setStage((s) => s + 1)}>Next</Button>
      </div>
    </div>
  );
}

/** Added / changed / stale, as `npm run merge` prints them. */
export function MergeReport({ result, pruned = false }) {
  const { added, changed, untouched } = result;
  return (
    <div className="tx-merge sb-unstyled">
      {added.length > 0 && (
        <section>
          <h5 className="is-ok">Added ({added.length})</h5>
          {added.map((p) => <code key={p}>+ {p}</code>)}
        </section>
      )}
      {changed.length > 0 && (
        <section>
          <h5 className="is-note">Changed ({changed.length})</h5>
          {changed.map(({ path, before, after }) => (
            <code key={path}>~ {path}  <em>{String(before)} → {String(after)}</em></code>
          ))}
        </section>
      )}
      {result.stale.length > 0 && (
        <section>
          <h5 className={pruned ? 'is-error' : ''}>{pruned ? 'Removed' : 'Stale — in tokens.json but not in the fragment; --prune removes them'} ({result.stale.length})</h5>
          {result.stale.map((p) => <code key={p}>{pruned ? '-' : '?'} {p}</code>)}
        </section>
      )}
      {untouched.length > 0 && <p className="tx-muted">Unchanged: {untouched.length}</p>}
      {added.length + changed.length + (pruned ? result.stale.length : 0) === 0 && <p>Nothing to merge.</p>}
      {changed.length + (pruned ? result.stale.length : 0) > 0 && (
        <p className="tx-merge__note">
          <Icon name="info" size={14} /> token-importer only adds variables. Delete the changed or removed variables in Figma before importing,
          or they keep their old values there.
        </p>
      )}
    </div>
  );
}
