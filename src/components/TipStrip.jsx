import { t } from '../engine.js';

export default function TipStrip({ label, text, vars }) {
  return (
    <div className="tip-strip">
      <span className="tip-label">{t(label)}</span>
      <p>{t(text, vars)}</p>
    </div>
  );
}
