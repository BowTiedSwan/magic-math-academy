import { modelText } from './modelText.js';

export default function WordCards({ pairs, keys }) {
  const entries = pairs || (keys || []).map((key) => ({ key }));

  return (
    <div className="word-card-row">
      {entries.map((entry, index) => (
        <span className="operation-chip" key={entry.leftKey || entry.rightKey || entry.key || index}>
          {modelText(entry.leftKey || entry.rightKey || entry.key)}
        </span>
      ))}
    </div>
  );
}
