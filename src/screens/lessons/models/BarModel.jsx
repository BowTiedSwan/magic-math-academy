import { formatNumber, modelText } from './modelText.js';

function segmentStyle(segment, total) {
  const known = segment.value !== undefined && segment.value !== null && segment.value !== '?';
  const value = known ? Math.max(1, Number(segment.value) || 1) : 1;
  const basis = known && total ? `${Math.max(12, Math.round((value / total) * 100))}%` : '18%';
  return { flex: `${value} 1 ${basis}` };
}

function segmentLabel(segment, known) {
  if (segment.labelKey) return modelText(segment.labelKey);
  return known ? formatNumber(segment.value) : '?';
}

export default function BarModel({ spec, onSegmentClick, selectedSegmentId }) {
  const config = spec || {};

  return (
    <div className="bar-model">
      {config.titleKey ? <h3>{modelText(config.titleKey)}</h3> : null}
      {(config.bars || []).map((bar, barIndex) => {
        const segments = bar.segments || [];
        const total = segments.reduce((sum, segment) => {
          return sum + (segment.value !== undefined && segment.value !== null && segment.value !== '?' ? Math.max(1, Number(segment.value) || 1) : 0);
        }, 0);

        return (
          <div className="mma-model-bar" key={`${bar.labelKey || 'bar'}-${barIndex}`}>
            <div className="muted">{bar.labelKey ? modelText(bar.labelKey) : ''}</div>
            <div className="mma-model-strip">
              {segments.map((segment, segmentIndex) => {
                const known = segment.value !== undefined && segment.value !== null && segment.value !== '?';
                const segmentId = segment.id || `${barIndex}-${segmentIndex}`;
                const className = `mma-model-segment${known ? '' : ' mma-model-unknown'}${segment.className ? ` ${segment.className}` : ''}${selectedSegmentId === segmentId ? ' is-selected' : ''}`;
                const content = (
                  <>
                    <strong>{segmentLabel(segment, known)}</strong>
                    <span className="muted">{known ? formatNumber(segment.value) : '?'}</span>
                  </>
                );

                return onSegmentClick ? (
                  <button
                    className={className}
                    key={segmentId}
                    type="button"
                    aria-pressed={selectedSegmentId === segmentId ? 'true' : 'false'}
                    style={segmentStyle(segment, total)}
                    onClick={() => onSegmentClick(segmentId)}
                  >
                    {content}
                  </button>
                ) : (
                  <div className={className} key={segmentId} style={segmentStyle(segment, total)}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
