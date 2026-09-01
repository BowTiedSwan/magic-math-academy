import { formatNumber, modelText } from './modelText.js';

function ComparisonRow({ labelKey, value, width, isExtra }) {
  return (
    <div className={`mma-compare-fill${isExtra ? ' is-extra' : ''}`} style={{ width: `${width}%` }}>
      <strong>{modelText(labelKey)}</strong>
      {value !== undefined ? <span>{formatNumber(value)}</span> : <span>?</span>}
    </div>
  );
}

export default function TwoBarComparison({ spec }) {
  const config = spec || {};
  const top = Number(config.topValue) || 0;
  const bottom = Number(config.bottomValue) || 0;
  const max = Math.max(top, bottom, 1);
  const topWidth = Math.max(36, Math.round((top / max) * 100));
  const bottomWidth = Math.max(36, Math.round((bottom / max) * 100));
  const diff = Math.abs(top - bottom);

  return (
    <div className="two-bar-model">
      <ComparisonRow labelKey={config.topLabelKey} value={config.topValue} width={topWidth} />
      <ComparisonRow labelKey={config.bottomLabelKey} value={config.bottomValue} width={bottomWidth} />
      {config.differenceLabelKey ? <ComparisonRow labelKey={config.differenceLabelKey} value={diff || undefined} width={Math.max(20, Math.round((diff / max) * 100))} isExtra /> : null}
    </div>
  );
}
