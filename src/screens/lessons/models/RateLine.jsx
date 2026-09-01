import { modelText } from './modelText.js';

export default function RateLine({ spec }) {
  const config = spec || {};

  return (
    <div className="bar-model">
      {config.titleKey ? <h3>{modelText(config.titleKey)}</h3> : null}
      <div className="rate-line-track">
        {(config.steps || []).map((step, index) => (
          <div className="feedback" key={`${step.key}-${index}`}>{modelText(step.key, step.vars || {})}</div>
        ))}
      </div>
    </div>
  );
}
