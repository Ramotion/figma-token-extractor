import { useState } from 'react';
import { validate } from '../../scripts/check.mjs';
import { exampleFragment, tabsSvg, tokens } from '../data.js';
import { Button, Icon, highlightJson } from './shared.jsx';

const result = validate(tokens, exampleFragment, 'atoms');

/** An abridged but real excerpt of examples/tab.json. */
const FRAGMENT_LINES = [
  '"tab": {',
  '  "radius": {',
  '    "type": "dimension",',
  '    "value": "{primitive.radius.4}"',
  '  },',
  '  "text-color": {',
  '    "type": "color",',
  '    "value": "{semantic.text.strong}",',
  '    "description": "TODO: case B - …"',
  '  },',
  '  "hover": { … }, "active": { … }',
  '}',
];

/** The opening animation: a Figma export becomes a fragment, and the check decides its fate. */
export function Hero() {
  const [run, setRun] = useState(0);
  const passing = result.count - result.missingRoles.size;

  return (
    <div className="ti-hero sb-unstyled" key={run}>
      <div className="ti-hero__glow" aria-hidden />
      <div className="tx-hero__stage">
        <div className="ti-hero__card tx-hero__svg">
          <div className="ti-hero__card-head">
            <Icon name="figma" /> examples/tabs.svg
          </div>
          <div className="tx-hero__svg-body" dangerouslySetInnerHTML={{ __html: tabsSvg }} />
          <div className="tx-hero__scan" aria-hidden />
        </div>

        <div className="tx-hero__link" style={{ animationDelay: '1s' }}>
          <span className="ti-hero__pipe-label">
            <Icon name="robot" size={12} /> /tokens
          </span>
          <div className="ti-hero__track">
            {[0, 1, 2].map((i) => (
              <span key={i} className="ti-hero__dot" style={{ animationDelay: `${1.2 + i * 0.4}s` }} />
            ))}
          </div>
        </div>

        <div className="ti-hero__card tx-hero__fragment">
          <div className="ti-hero__card-head">
            <Icon name="file" /> generated/atoms/tab.json
          </div>
          <pre className="ti-hero__json">
            {FRAGMENT_LINES.map((line, i) => (
              <span key={i} className="ti-hero__line" style={{ animationDelay: `${1.6 + i * 0.08}s` }}>
                {highlightJson(line)}
              </span>
            ))}
          </pre>
        </div>

        <div className="tx-hero__link" style={{ animationDelay: '2.6s' }}>
          <span className="ti-hero__pipe-label">check</span>
          <div className="ti-hero__track">
            {[0, 1, 2].map((i) => (
              <span key={i} className="ti-hero__dot" style={{ animationDelay: `${2.8 + i * 0.4}s` }} />
            ))}
          </div>
        </div>

        <div className="ti-hero__card ti-hero__card--vars tx-hero__verdict" style={{ animationDelay: '3s' }}>
          <div className="ti-hero__card-head">
            <Icon name="terminal" /> check
          </div>
          <div className="tx-hero__verdict-body">
            <div className="tx-hero__count tx-hero__count--ok" style={{ animationDelay: '3.4s' }}>
              <Icon name="check" /> {passing} tokens follow every rule
            </div>
            {[...result.missingRoles.keys()].map((role, i) => (
              <div key={role} className="tx-hero__count tx-hero__count--block" style={{ animationDelay: `${3.7 + i * 0.25}s` }}>
                <Icon name="lock" size={14} /> {role.replace('semantic.', '')}
              </div>
            ))}
            <div className="tx-hero__refused" style={{ animationDelay: '4.9s' }}>
              Merge refused until Figma has these 4 roles
            </div>
          </div>
        </div>
      </div>

      <div className="ti-hero__replay">
        <Button variant="ghost-dark" onClick={() => setRun((n) => n + 1)}>
          Replay animation
        </Button>
      </div>
    </div>
  );
}
