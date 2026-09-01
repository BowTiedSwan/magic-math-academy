import { modelText } from './modelText.js';

function ChainLabel({ labelKey, markerKey }) {
  return (
    <strong className={`operation-chip${markerKey ? ' has-marker' : ''}`}>
      <span>{modelText(labelKey)}</span>
      {markerKey ? <span className="chain-marker">{modelText(markerKey)}</span> : null}
    </strong>
  );
}

export default function ChainModel({ spec }) {
  const config = spec || {};
  const backward = config.mode === 'backward';
  const steps = (config.steps || []).slice();
  if (backward) steps.reverse();

  return (
    <div className="chain-model">
      <ChainLabel labelKey={backward ? config.endLabelKey : config.startLabelKey} markerKey={backward ? config.endMarkerKey : config.startMarkerKey} />
      {steps.map((step, index) => (
        <span className="lesson-chain-step" key={`${step.forwardKey || step.opKey || step.inverseKey}-${index}`}>
          <span className="muted">{backward ? '←' : '→'}</span>
          <span className="operation-chip">{modelText(backward ? step.inverseKey : step.forwardKey || step.opKey)}</span>
        </span>
      ))}
      <span className="muted">{backward ? '←' : '→'}</span>
      <ChainLabel labelKey={backward ? config.startLabelKey : config.endLabelKey} markerKey={backward ? config.startMarkerKey : config.endMarkerKey} />
    </div>
  );
}
