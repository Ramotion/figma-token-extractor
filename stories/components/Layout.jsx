import { useState } from 'react';
import { DocLink, Icon } from './shared.jsx';

/** Numbered steps joined by a line; each step slides in after the previous one. */
export function Steps({ children }) {
  return <ol className="ti-steps">{children}</ol>;
}

export function Step({ title, children }) {
  return (
    <li className="ti-step">
      <strong className="ti-step__title">{title}</strong>
      <div className="ti-step__body">{children}</div>
    </li>
  );
}

export function Cards({ children }) {
  return <div className="ti-cards sb-unstyled">{children}</div>;
}

export function NavCard({ id, icon, title, children }) {
  return (
    <DocLink id={id}>
      <span className="ti-card">
        <span className="ti-card__icon">
          <Icon name={icon} size={18} />
        </span>
        <strong>{title}</strong>
        <span className="ti-card__text">{children}</span>
        <span className="ti-card__go">
          Open <Icon name="arrow" size={14} />
        </span>
      </span>
    </DocLink>
  );
}

export function Term({ name, children }) {
  return (
    <div className="ti-term">
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * An export settings panel drawn as switches, so the exact settings can be checked off one by one.
 * `items` is [label, on] pairs; a click ticks a row off as verified.
 */
export function Settings({ title, items }) {
  const [done, setDone] = useState(() => new Set());
  return (
    <div className="tx-settings sb-unstyled">
      <header>
        <strong>{title}</strong>
        <small>
          {done.size}/{items.length} checked
        </small>
      </header>
      {items.map(([label, on]) => (
        <button
          type="button"
          key={label}
          className={`tx-settings__row ${done.has(label) ? 'is-done' : ''}`}
          onClick={() =>
            setDone((d) => {
              const next = new Set(d);
              if (next.has(label)) next.delete(label);
              else next.add(label);
              return next;
            })
          }
        >
          <span className={`tx-switch ${on ? 'is-on' : ''}`} aria-label={on ? 'on' : 'off'} />
          <span>{label}</span>
          <em>{on ? 'on' : 'off'}</em>
          <span className="tx-settings__tick">{done.has(label) && <Icon name="check" size={14} />}</span>
        </button>
      ))}
    </div>
  );
}
