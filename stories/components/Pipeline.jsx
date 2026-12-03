import { useEffect, useState } from 'react';
import { Button, Icon } from './shared.jsx';

const NODES = [
  { id: 'figma', icon: 'figma', title: 'Figma', note: 'component, all variants' },
  { id: 'svg', icon: 'file', title: 'SVG export', note: 'input/<layer>/' },
  { id: 'model', icon: 'robot', title: '/tokens', note: 'Claude Opus' },
  { id: 'fragment', icon: 'file', title: 'Fragment', note: 'generated/<layer>/' },
  { id: 'check', icon: 'terminal', title: 'check', note: 'every rule' },
  { id: 'merge', icon: 'merge', title: 'merge', note: 'refuses on any error' },
  { id: 'tokens', icon: 'layers', title: 'tokens.json', note: 'source of truth' },
  { id: 'importer', icon: 'spark', title: 'token-importer', note: 'into Figma Variables' },
];

const STEPS = [
  {
    nodes: ['figma'],
    title: 'A designer finishes a component in Figma',
    detail: 'Every variant sits in one component set: active and inactive, hover and pressed, every size.',
  },
  {
    nodes: ['figma', 'svg'],
    title: 'The component is exported as SVG',
    detail: 'Into input/atoms/, input/molecules/ or input/organisms/. The folder decides the layer the tokens land in.',
  },
  {
    nodes: ['svg', 'model'],
    title: 'The model reads it under strict rules',
    detail: '/tokens runs on Opus. It reads the rules, classifies every colour with the classifier — never by eye — and diffs the variants so each folder holds only what differs.',
  },
  {
    nodes: ['model', 'fragment'],
    title: 'It writes a small fragment, never tokens.json',
    detail: 'One file per component, easy to review as a diff. The model is not allowed to touch tokens.json, primitive or semantic.',
  },
  {
    nodes: ['fragment', 'check'],
    title: 'The validator checks every rule',
    detail: 'Wrong scale, a hex literal, a primitive colour, folders out of order — each one is an error. A colour no semantic role covers is an error too.',
  },
  {
    nodes: ['check', 'figma'],
    blocked: true,
    title: 'Missing roles go back to Figma',
    detail: 'The report gives the exact JSON for each missing role. A designer adds it in Figma and re-exports tokens.json. The fragment itself does not change.',
  },
  {
    nodes: ['check', 'merge', 'tokens'],
    title: 'A clean fragment is merged',
    detail: 'merge validates again, then writes: added, changed and stale tokens are listed. --dry previews, --prune removes stale tokens.',
  },
  {
    nodes: ['tokens', 'importer'],
    title: 'The plugin loads it into Figma',
    detail: 'token-importer creates the missing variables. It only adds, so changed tokens are deleted in Figma first.',
  },
];

/** The whole pipeline, one step at a time, including the loop back when a role is missing. */
export function Pipeline() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 3600);
    return () => clearTimeout(timer);
  }, [playing, step]);

  const current = STEPS[step];

  return (
    <div className="ti-flow sb-unstyled">
      <div className="tx-pipe">
        {NODES.map((node, i) => {
          const active = current.nodes.includes(node.id);
          const flowing = active && current.nodes.includes(NODES[i + 1]?.id);
          return (
            <div key={node.id} className="tx-pipe__cell">
              <div className={`tx-pipe__node ${active ? 'is-active' : ''} ${active && current.blocked ? 'is-blocked' : ''}`}>
                <span className="ti-flow__icon">
                  <Icon name={node.icon} size={18} />
                </span>
                <strong>{node.title}</strong>
                <small>{node.note}</small>
              </div>
              {i < NODES.length - 1 && (
                <span className={`tx-pipe__arrow ${flowing ? 'is-flowing' : ''}`}>
                  <Icon name="arrow" size={14} />
                </span>
              )}
            </div>
          );
        })}
        {current.blocked && (
          <div className="tx-pipe__loop" key={step}>
            <Icon name="lock" size={14} /> blocked → add the role in Figma → re-export tokens.json → check again
          </div>
        )}
      </div>

      <div className="ti-flow__caption" key={`c${step}`}>
        <span className={`ti-flow__number ${current.blocked ? 'is-blocked' : ''}`}>{step + 1}</span>
        <div>
          <strong>{current.title}</strong>
          <p>{current.detail}</p>
        </div>
      </div>

      <div className="ti-flow__controls">
        <div className="ti-flow__dots">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Step ${i + 1}: ${s.title}`}
              className={`ti-flow__dot ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}
              onClick={() => {
                setStep(i);
                setPlaying(false);
              }}
            />
          ))}
        </div>
        <Button variant="secondary" onClick={() => setPlaying((p) => !p)}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </div>
    </div>
  );
}
