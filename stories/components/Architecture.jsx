import SystemInput from '../../vendor/design-system/src/components/atoms/Input/Input';
import { useMemo, useState } from 'react';
import { validate } from '../../scripts/check.mjs';
import { LAYERS, kindOf, propertyOf, refOf } from '../../scripts/lib.mjs';
import { all, resolve, stats, tokens } from '../data.js';
import { CollectionChip, Icon, Swatch } from './shared.jsx';

const counts = stats();

/** The three kinds of collection, with live counts from tokens.json. Click a component to see what it references. */
export function Architecture() {
  const components = LAYERS.flatMap((layer) => Object.keys(tokens[layer] ?? {}).map((name) => ({ layer, name })));
  const [selected, setSelected] = useState(components[0]);

  const refs = useMemo(() => {
    const semantic = new Set();
    const primitive = new Set();
    for (const [path, token] of all) {
      if (!path.startsWith(`${selected.layer}.${selected.name}.`)) continue;
      const ref = refOf(token.value);
      if (!ref) continue;
      if (ref.startsWith('semantic.')) semantic.add(ref);
      else if (ref.startsWith('primitive.')) primitive.add(ref.split('.').slice(0, 2).join('.'));
    }
    return { semantic, primitive };
  }, [selected]);

  const semanticGroups = [...(counts.semantic ?? new Map())];
  const primitiveGroups = [...(counts.primitive ?? new Map())];

  return (
    <div className="tx-arch sb-unstyled">
      <div className="tx-arch__layer tx-arch__layer--components">
        <header>
          <CollectionChip name="atoms">atoms · molecules · organisms</CollectionChip>
          <span>the tokens of one component each — written by the extractor</span>
        </header>
        <div className="tx-arch__items">
          {components.map((c) => (
            <button
              key={`${c.layer}.${c.name}`}
              type="button"
              className={`tx-arch__component ti-accent--${c.layer === 'atoms' ? 'turquoise' : c.layer === 'molecules' ? 'orange' : 'rose'} ${selected.name === c.name && selected.layer === c.layer ? 'is-active' : ''}`}
              onClick={() => setSelected(c)}
            >
              <small>{c.layer}</small>
              {c.name}
              <span>{counts[c.layer]?.get(c.name) ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="tx-arch__arrows">
        <span><Icon name="down" size={14} /> colours → semantic only</span>
        <span><Icon name="down" size={14} /> sizes, spacing, radius, borders, effects → primitive scales</span>
      </div>

      <div className="tx-arch__row">
        <div className="tx-arch__layer tx-arch__layer--semantic">
          <header>
            <CollectionChip name="semantic" />
            <span>colours with a meaning — designed in Figma</span>
          </header>
          <div className="tx-arch__groups">
            {semanticGroups.map(([group, count]) => {
              const used = [...refs.semantic].filter((r) => r.split('.')[1] === group);
              return (
                <div key={group} className={`tx-arch__group ${used.length ? 'is-used' : ''}`}>
                  <strong>{group}</strong> <span>{count}</span>
                  {used.map((r) => (
                    <code key={r}>
                      <Swatch color={resolve(r) ?? 'transparent'} size={10} /> {r.split('.')[2]}
                    </code>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        <div className="tx-arch__layer tx-arch__layer--primitive">
          <header>
            <CollectionChip name="primitive" />
            <span>raw values: the palette and every scale</span>
          </header>
          <div className="tx-arch__groups">
            {primitiveGroups.map(([group, count]) => (
              <div key={group} className={`tx-arch__group ${refs.primitive.has(`primitive.${group}`) ? 'is-used' : ''}`}>
                <strong>{group}</strong> <span>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="tx-arch__caption">
        Highlighted: what <strong>{selected.layer}.{selected.name}</strong> references. Counts are live from <code>tokens.json</code>.
      </p>
    </div>
  );
}

const SCALE_SAMPLE = { spacing: 8, radius: 4, 'border-weight': 1, size: 16, effect: 4, opacity: 50, 'typography.line-height': 20 };

/**
 * Builds a one-token fragment for the typed path and runs the real validator on it, so the
 * reader sees exactly what `npm run check` would say about the name.
 */
function checkPath(path) {
  const segments = path.split('.').map((s) => s.trim()).filter(Boolean);
  if (segments.length < 3) return { segments, errors: ['a component token is <layer>.<component>.<…folders>.<property>'] };
  const property = segments.at(-1);
  const known = propertyOf(property);
  const scale = known?.scale;
  const value =
    known?.type === 'color'
      ? '{semantic.text.primary}'
      : scale && all.has(`primitive.${scale}.${SCALE_SAMPLE[scale]}`)
        ? `{primitive.${scale}.${SCALE_SAMPLE[scale]}}`
        : `{primitive.spacing.8}`;
  const token = { type: known?.type ?? 'dimension', value };
  const fragment = {};
  let node = fragment;
  segments.slice(0, -1).forEach((s) => {
    node[s] = {};
    node = node[s];
  });
  node[property] = token;
  const { errors } = validate(tokens, fragment, 'atoms');
  return { segments, errors, known, value };
}

const SAMPLES = [
  'atoms.tag.secondary.active.hover.background',
  'atoms.button.icon.xs.size',
  'atoms.button.icon-xs.size',
  'atoms.tag.hover.secondary.background',
  'atoms.input.focus.border-thickness',
  'atoms.tab.label.font-size',
  'molecules.card.logo.size',
];

const KIND_LABEL = { part: 'part', variant: 'variant', size: 'size', state: 'state' };

/** Type a token path; each folder is labelled with its kind and the validator judges the name. */
export function PathExplorer() {
  const [path, setPath] = useState(SAMPLES[0]);
  const { segments, errors, known, value } = useMemo(() => checkPath(path), [path]);
  const [layer, component, ...rest] = segments;
  const folders = rest.slice(0, -1);
  const property = rest.at(-1);

  return (
    <div className="ti-explorer sb-unstyled">
      <label className="ti-explorer__label">
        Component token path
        <SystemInput className="tx-system-input" value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} />
      </label>
      <div className="ti-samples">
        {SAMPLES.map((s) => (
          <button key={s} type="button" className={s === path ? 'is-active' : ''} onClick={() => setPath(s)}>
            {s.split('.').slice(1).join('.')}
          </button>
        ))}
      </div>

      {segments.length >= 3 && (
        <div className="tx-path" key={path}>
          <span className="tx-path__seg tx-path__seg--layer"><small>layer</small>{layer}</span>
          <span className="tx-path__seg tx-path__seg--component"><small>component</small>{component}</span>
          {folders.map((f, i) => (
            <span key={`${f}-${i}`} className={`tx-path__seg tx-path__seg--${kindOf(f)}`} style={{ animationDelay: `${(i + 2) * 60}ms` }}>
              <small>{KIND_LABEL[kindOf(f)]}</small>
              {f}
            </span>
          ))}
          <span className={`tx-path__seg tx-path__seg--property ${known ? '' : 'is-unknown'}`} style={{ animationDelay: `${(folders.length + 2) * 60}ms` }}>
            <small>{known ? `${known.type}${known.scale ? ` · ${known.scale}` : ''}` : 'property?'}</small>
            {property}
          </span>
        </div>
      )}

      <div className="tx-order">
        {['part', 'variant', 'size', 'state'].map((k, i) => (
          <span key={k} className={`tx-order__step tx-path__seg--${k}`}>
            {i > 0 && <Icon name="arrow" size={12} />} {k}
          </span>
        ))}
        <small>preferred order; parts may also occur inside variants or states</small>
      </div>

      <div className={`tx-pathcheck ${errors.length ? 'is-error' : 'is-ok'}`} key={`r${path}`}>
        {errors.length === 0 ? (
          <>
            <Icon name="check" /> A valid name. With <code>{value}</code> as its value, check has nothing to say.
          </>
        ) : (
          errors.map((e) => (
            <code key={e}>
              ✗ {e}
            </code>
          ))
        )}
      </div>
    </div>
  );
}
