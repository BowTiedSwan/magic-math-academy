import { tokenText } from './modelText.js';

export default function PatternTelescope({ pattern }) {
  return (
    <div className="bar-model">
      <div className="word-card-row">
        {(pattern || []).map((item, index) => (
          <span className="operation-chip" key={`${tokenText(item)}-${index}`}>{`${index + 1}: ${tokenText(item)}`}</span>
        ))}
      </div>
    </div>
  );
}
