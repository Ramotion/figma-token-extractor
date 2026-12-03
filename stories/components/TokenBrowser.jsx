import SystemInput from '../../vendor/design-system/src/components/atoms/Input/Input';
import { useMemo, useState } from 'react';
import { refOf } from '../../scripts/lib.mjs';
import { all, resolve } from '../data.js';
import { CollectionChip, Icon, Swatch } from './shared.jsx';

const COLLECTIONS = ['primitive', 'semantic', 'atoms', 'molecules', 'organisms'].filter((c) =>
  [...all.keys()].some((p) => p.startsWith(`${c}.`)),
);
const PAGE = 120;

/** Every token of tokens.json, searchable, with references followed down to their value. */
export function TokenBrowser() {
  const [collection, setCollection] = useState('semantic');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...all].filter(([path, token]) => {
      if (!path.startsWith(`${collection}.`)) return false;
      if (!q) return true;
      return path.toLowerCase().includes(q) || String(token.value).toLowerCase().includes(q);
    });
  }, [collection, query]);

  return (
    <div className="ti-panel sb-unstyled">
      <div className="ti-panel__tabs" role="tablist">
        {COLLECTIONS.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={c === collection}
            className={`ti-panel__tab ${c === collection ? 'is-active' : ''}`}
            onClick={() => {
              setCollection(c);
              setLimit(PAGE);
            }}
          >
            <CollectionChip name={c} />
            <span className="ti-panel__count">{[...all.keys()].filter((p) => p.startsWith(`${c}.`)).length}</span>
          </button>
        ))}
      </div>
      <div className="tx-search">
        <Icon name="search" />
        <SystemInput className="tx-system-input" aria-label="Filter tokens" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by path or value: hover, sky.600, #fafafa…" />
        <span>{rows.length} tokens</span>
      </div>
      <div className="ti-panel__head tx-browser__grid">
        <span>Path</span>
        <span>Type</span>
        <span>Value</span>
      </div>
      <div className="ti-panel__rows tx-browser__rows">
        {rows.slice(0, limit).map(([path, token]) => {
          const ref = refOf(token.value);
          const final = resolve(path);
          const isColor = token.type === 'color' && typeof final === 'string';
          return (
            <div key={path} className="ti-panel__row tx-browser__grid" title={token.description || undefined}>
              <span className="ti-panel__name">
                <span className="ti-panel__group">{path.split('.').slice(1, -1).map((p) => `${p} / `).join('')}</span>
                {path.split('.').at(-1)}
                {/^TODO:/.test(token.description ?? '') && <span className="tx-todo">TODO</span>}
              </span>
              <span className={`ti-type ti-type--${token.type === 'dimension' ? 'float' : token.type}`}>{token.type}</span>
              <span className="ti-value">
                {isColor && <Swatch color={final} size={14} />}
                {ref ? (
                  <span className="ti-alias">
                    → {ref}
                    {final === undefined && <em className="tx-missing"> missing</em>}
                  </span>
                ) : (
                  <code>{String(token.value)}</code>
                )}
                {ref && final !== undefined && !isColor && <code className="tx-muted">= {String(final)}</code>}
              </span>
            </div>
          );
        })}
        {rows.length > limit && (
          <button type="button" className="tx-more" onClick={() => setLimit((l) => l + PAGE)}>
            Show {Math.min(PAGE, rows.length - limit)} more of {rows.length - limit}
          </button>
        )}
      </div>
    </div>
  );
}
