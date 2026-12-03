import SystemInput from '../../vendor/design-system/src/components/atoms/Input/Input';
import { useMemo, useState } from 'react';
import { SNAP, classify } from '../../scripts/color.mjs';
import { all, colorIndex } from '../data.js';
import { CaseBadge, Icon, Json, Swatch } from './shared.jsx';

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const SAMPLES = [
  { label: 'A', hex: '#FAFAFA', role: '' },
  { label: 'A2', hex: '#F2F2F2', role: 'semantic.background.hover' },
  { label: 'C', hex: '#F7F7F7', role: '' },
  { label: 'B', hex: '#0A0A0A', role: 'semantic.text.strong' },
  { label: 'C, blocked', hex: '#0B0B0B', role: '' },
  { label: 'D', hex: '#0000000a', role: 'semantic.shadow.subtle' },
  { label: 'E', hex: '#FF00AA', role: '' },
  { label: '0', hex: '#9747FF', role: '' },
];

const ROLES = [...all.keys()].filter((path) => path.startsWith('semantic.'));

const ADVICE = {
  0: 'Figma’s section frame, not part of the component. Ignore it.',
  A: 'Exact palette match with a semantic role. Reference the role — pick by meaning if there are several. No note.',
  A2: 'Exact match, but the role expected by meaning points at another colour. Reference the role that matches by colour, plus a TODO about the mismatch.',
  C: 'A hair off a palette colour (lost in a round-trip). Reference its role, plus a TODO carrying the original hex.',
  B: 'Exact palette match, but no semantic role covers it. Reference the role it should have; the merge waits until Figma has it.',
  D: 'Translucent — the palette holds no colours with alpha. Needs a new primitive and a role.',
  E: `Not in the system: no palette colour within ΔE ${SNAP}. Needs a new primitive and a role.`,
};

const resolveHex = (path, depth = 0) => {
  const token = all.get(path);
  if (!token || depth > 10) return undefined;
  const match = /^\{(.+)\}$/.exec(token.value);
  return match ? resolveHex(match[1], depth + 1) : token.value;
};

/** The questions classify() asks, in its order, and how the current colour answered each. */
function decisionPath(result, hex) {
  const exact = result.ranked[0] && result.ranked[0].delta < 1e-6;
  const steps = [
    { q: 'Is it Figma’s section frame (#9747FF)?', yes: result.case === '0', out: '0' },
    { q: 'Is it translucent?', yes: result.case === 'D', out: 'D' },
    { q: `Is a palette colour within ΔE ${SNAP}?`, yes: result.case !== 'E', out: 'E', outOnNo: true },
    { q: 'Does a semantic role point at that palette colour?', yes: !(result.blocked && ['B', 'C'].includes(result.case)), out: exact ? 'B' : 'C', outOnNo: true },
    { q: 'Is it an exact match?', yes: exact, out: 'C', outOnNo: true },
    { q: 'Does the expected role point at another colour?', yes: result.case === 'A2', out: 'A2' },
  ];
  const path = [];
  for (const step of steps) {
    path.push(step);
    const exits = step.outOnNo ? !step.yes : step.yes;
    if (exits) return { path, end: step.out, total: steps.length };
  }
  return { path, end: 'A', total: steps.length };
}

/** Classifies a colour with scripts/color.mjs against tokens.json, and shows why. */
export function ColourClassifier() {
  const [hex, setHex] = useState('#F2F2F2');
  const [role, setRole] = useState('semantic.background.hover');

  const valid = HEX.test(hex.trim());
  const result = useMemo(() => (valid ? classify(hex.trim(), colorIndex, role.trim() || null) : null), [hex, role, valid]);
  const decision = result && decisionPath(result, hex);

  return (
    <div className="tx-classifier sb-unstyled">
      <div className="tx-classifier__inputs">
        <label className="ti-explorer__label">
          Colour from the SVG
          <div className="tx-classifier__hex">
            {valid && <Swatch color={hex.trim()} size={26} />}
            <SystemInput className="tx-system-input" value={hex} onChange={(e) => setHex(e.target.value)} spellCheck={false} />
          </div>
        </label>
        <label className="ti-explorer__label">
          Role expected by meaning <em>(optional, --role)</em>
          <SystemInput className="tx-system-input" value={role} onChange={(e) => setRole(e.target.value)} list="tx-roles" spellCheck={false} placeholder="semantic.text.primary" />
          <datalist id="tx-roles">
            {ROLES.map((r) => <option key={r} value={r} />)}
          </datalist>
        </label>
      </div>

      <div className="ti-samples">
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            className={s.hex === hex && s.role === role ? 'is-active' : ''}
            onClick={() => {
              setHex(s.hex);
              setRole(s.role);
            }}
          >
            case {s.label}
          </button>
        ))}
      </div>

      {!valid && (
        <div className="ti-probe ti-probe--error">
          <Icon name="close" size={20} />
          <div>
            <strong>Not a hex colour</strong>
            <small>Use #rgb, #rgba, #rrggbb or #rrggbbaa — the forms an SVG export contains.</small>
          </div>
        </div>
      )}

      {result && (
        <div className="tx-classifier__result" key={`${hex}|${role}`}>
          <div className="tx-tree">
            {decision.path.map((step, i) => {
              const last = i === decision.path.length - 1;
              return (
                <div key={step.q} className="tx-tree__step" style={{ animationDelay: `${i * 90}ms` }}>
                  <span className="tx-tree__q">{step.q}</span>
                  <span className={`tx-tree__a ${step.yes ? 'is-yes' : 'is-no'}`}>{step.yes ? 'yes' : 'no'}</span>
                  {last && decision.end !== 'A' && <span className="tx-tree__exit">→ case {decision.end}</span>}
                </div>
              );
            })}
            {decision.end === 'A' && (
              <div className="tx-tree__step" style={{ animationDelay: `${decision.path.length * 90}ms` }}>
                <span className="tx-tree__q">Everything checks out</span>
                <span className="tx-tree__exit">→ case A</span>
              </div>
            )}
          </div>

          <div className="tx-verdict">
            <CaseBadge result={result} />
            <p>{ADVICE[result.case]}</p>

            {result.case !== '0' && result.case !== 'D' && (
              <div className="tx-nearest">
                <small>Nearest palette colours (OKLab ΔE)</small>
                {result.ranked.slice(0, 3).map(({ path, value, delta }) => (
                  <div key={path} className="tx-nearest__row">
                    <Swatch color={value} size={16} />
                    <code>{path.replace('primitive.color.', '')}</code>
                    <div className="tx-nearest__bar">
                      <i style={{ width: `${Math.min(delta / (SNAP * 4), 1) * 100}%` }} className={delta < SNAP ? 'is-near' : ''} />
                      <b style={{ left: '25%' }} title={`SNAP = ${SNAP}`} />
                    </div>
                    <code>{delta.toFixed(4)}</code>
                  </div>
                ))}
                <small className="tx-muted">The marker is the threshold, ΔE {SNAP}: closer than that counts as the same colour.</small>
              </div>
            )}

            {result.case === 'A2' && (
              <p className="tx-verdict__a2">
                <code>{result.expectedRole}</code> points at <code>{result.pointsAt}</code>{' '}
                <Swatch color={resolveHex(result.expectedRole) ?? '#fff'} size={12} /> — not at this colour.
              </p>
            )}

            {result.roles.length > 0 && (
              <div className="tx-roles">
                <small>{result.case === 'A' && result.roles.length === 1 ? 'Reference' : 'Roles to choose from — pick by meaning'}</small>
                {result.roles.map((r) => <code key={r}>{`{${r}}`}</code>)}
              </div>
            )}

            {result.blocked && (
              <div className="tx-proposal">
                <small>Add in Figma, then re-export tokens.json</small>
                <Json>{JSON.stringify(result.proposal, null, 2)}</Json>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
