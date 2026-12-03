import SystemButton from '../../vendor/design-system/src/components/atoms/Button/Button';
/** Small building blocks shared by every page of the docs. */

/** Splits JSON text into highlighted spans. References like "{a.b}" get their own colour. */
export function highlightJson(source) {
  const pattern = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}[\],])/g;
  const out = [];
  let last = 0;
  let key = 0;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > last) out.push(source.slice(last, match.index));
    const [text, string, colon, number, literal] = match;
    if (string && colon) {
      out.push(<span key={key++} className="ti-j-key">{string}</span>, colon);
    } else if (string) {
      const className = /^"\{[^}]+\}"$/.test(string) ? 'ti-j-ref' : /^"TODO: /.test(string) ? 'ti-j-todo' : 'ti-j-str';
      out.push(<span key={key++} className={className}>{string}</span>);
    } else if (number) {
      out.push(<span key={key++} className="ti-j-num">{number}</span>);
    } else if (literal) {
      out.push(<span key={key++} className="ti-j-lit">{literal}</span>);
    } else {
      out.push(<span key={key++} className="ti-j-punct">{text}</span>);
    }
    last = match.index + text.length;
  }
  if (last < source.length) out.push(source.slice(last));
  return out;
}

/** A dark code block. JSON is highlighted; `plain` shows any other text as it is. */
export function Json({ children, className = '', plain = false }) {
  return <pre className={`ti-code sb-unstyled ${className}`}>{plain ? children : highlightJson(children)}</pre>;
}

/** A colour chip on a checkerboard, so transparency is visible. */
export function Swatch({ color, size = 18 }) {
  return (
    <span className="ti-swatch" style={{ width: size, height: size }}>
      <span style={{ background: color }} />
    </span>
  );
}

const ICONS = {
  check: 'M4 10.5l4 4 8-9',
  close: 'M5 5l10 10M15 5L5 15',
  arrow: 'M3 10h13m-5-5l5 5-5 5',
  down: 'M10 3v13m-5-5l5 5 5-5',
  info: 'M10 9v5m0-8v.5M10 18a8 8 0 100-16 8 8 0 000 16z',
  lock: 'M6 9V6a4 4 0 118 0v3M5 9h10v8H5z',
  file: 'M5 2h7l4 4v12H5zM12 2v4h4',
  spark: 'M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  layers: 'M10 2l8 4-8 4-8-4zM2 10l8 4 8-4M2 14l8 4 8-4',
  palette: 'M10 2a8 8 0 100 16c1 0 1.5-.8 1.5-1.6 0-1.2-1-1.4-1-2.4 0-.9.7-1.5 1.6-1.5H14a4 4 0 004-4c0-3.6-3.6-6.5-8-6.5zM6 9h.01M9 6h.01M13 6h.01',
  merge: 'M6 3v6a4 4 0 004 4h4m-3-3l3 3-3 3M6 3a2 2 0 100 .01',
  search: 'M9 15A6 6 0 109 3a6 6 0 000 12zm4.5-1.5L17 17',
  figma: 'M7 2h3v6H7a3 3 0 010-6zm3 0h3a3 3 0 010 6h-3zM7 8h3v6H7a3 3 0 010-6zm6 0a3 3 0 110 6 3 3 0 010-6zm-6 6h3v3a3 3 0 11-3-3z',
  terminal: 'M3 4h14v12H3zM6 8l2.5 2L6 12m4 0h4',
  robot: 'M6 7h8a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2zM10 3v4M8 12h.01M12 12h.01',
};

/** Line icons drawn inline, so the docs need no icon package. */
export function Icon({ name, size = 16 }) {
  return (
    <svg className="ti-icon" width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d={ICONS[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Button({ variant = 'primary', disabled, onClick, children }) {
  const systemVariant = { primary: 'primary-black', 'ghost-dark': 'ghost' }[variant] ?? variant;
  return <SystemButton variant={systemVariant} disabled={disabled} onClick={onClick}>{children}</SystemButton>;
}

const CASE_TONE = { 0: 'muted', A: 'ok', A2: 'note', C: 'note', B: 'block', D: 'block', E: 'block' };

/** "case B · blocks" — the outcome of the colour classifier as a badge. */
export function CaseBadge({ result }) {
  const tone = result.blocked ? 'block' : CASE_TONE[result.case];
  return (
    <span className={`ti-case-badge ti-case-badge--${tone}`}>
      case {result.case}
      {result.blocked && (
        <>
          <Icon name="lock" size={12} /> blocks merge
        </>
      )}
    </span>
  );
}

const LAYER_ACCENT = { primitive: 'blue', semantic: 'violet', atoms: 'turquoise', molecules: 'orange', organisms: 'rose' };

export function CollectionChip({ name, children }) {
  return <span className={`ti-chip ti-accent--${LAYER_ACCENT[name] ?? 'sky'}`}>{children ?? name}</span>;
}

const CALLOUT_TITLE = { info: 'Good to know', tip: 'Tip', warning: 'Watch out' };

export function Callout({ kind = 'info', title, children }) {
  return (
    <aside className={`ti-callout ti-callout--${kind}`}>
      <span className="ti-callout__icon">
        <Icon name={kind === 'tip' ? 'spark' : 'info'} />
      </span>
      <div>
        <strong className="ti-callout__title">{title ?? CALLOUT_TITLE[kind]}</strong>
        <div className="ti-callout__body">{children}</div>
      </div>
    </aside>
  );
}

/** Links between docs pages. Docs render in an iframe, so the link targets the top window. */
export function DocLink({ id, children }) {
  return (
    <a className="ti-link" href={`./?path=/docs/${id}`} target="_top">
      {children}
    </a>
  );
}

/** A list of check results: errors, missing roles, open questions — as `npm run check` prints them. */
export function CheckOutput({ result }) {
  const { errors, questions, missingRoles } = result;
  return (
    <div className="ti-output sb-unstyled">
      {errors.length === 0 && (
        <div className="ti-output__clean">
          <Icon name="check" /> Clean — no errors{questions.length ? `, ${questions.length} open question(s)` : ''}.
        </div>
      )}
      {errors.length > 0 && (
        <section>
          <h5 className="is-error">Errors ({errors.length})</h5>
          {errors.map((line) => (
            <code key={line} className="is-error">✗ {line}</code>
          ))}
        </section>
      )}
      {missingRoles.size > 0 && (
        <section>
          <h5 className="is-block">Missing semantic roles — add them in Figma ({missingRoles.size})</h5>
          {[...missingRoles].map(([role, users]) => (
            <code key={role} className="is-block">+ {role}  (used by {users.join(', ')})</code>
          ))}
        </section>
      )}
      {questions.length > 0 && (
        <section>
          <h5>Open questions ({questions.length})</h5>
          {questions.map((line) => (
            <code key={line}>? {line}</code>
          ))}
        </section>
      )}
    </div>
  );
}
