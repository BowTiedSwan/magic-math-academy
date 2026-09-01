import { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import { MMA, t } from '../../../engine.js';
import { pressedClass } from './exerciseUtils.js';

const MatchPairs = forwardRef(function MatchPairs({ item, disabled }, ref) {
  const [activeLeft, setActiveLeft] = useState(null);
  const [matches, setMatches] = useState({});
  const rightPairs = useMemo(() => {
    const pairs = (item.pairs || []).slice();
    return MMA.shuffle ? MMA.shuffle(pairs) : pairs.reverse();
  }, [item]);
  const matchCount = Object.keys(matches).length;

  function chooseRight(pair) {
    if (!activeLeft) return;
    setMatches((current) => ({ ...current, [activeLeft]: pair.rightKey }));
  }

  useImperativeHandle(ref, () => ({
    check() {
      return (item.pairs || []).every((pair) => matches[pair.leftKey] === pair.rightKey);
    }
  }), [item, matches]);

  return (
    <div className="exercise-stack">
      <div className="match-column" role="group" aria-label={t('content.ui.matchPrompt')}>
        {(item.pairs || []).map((pair) => (
          <button
            className={`operation-chip match-left${pressedClass(activeLeft === pair.leftKey)}${matches[pair.leftKey] === pair.rightKey ? ' is-complete' : ''}`}
            key={pair.leftKey}
            type="button"
            aria-pressed={activeLeft === pair.leftKey ? 'true' : 'false'}
            disabled={disabled}
            onClick={() => setActiveLeft(pair.leftKey)}
          >
            {t(pair.leftKey)}
          </button>
        ))}
      </div>
      <div className="exercise-control-row">
        {rightPairs.map((pair) => {
          const complete = Object.keys(matches).some((leftKey) => matches[leftKey] === pair.rightKey);
          return (
            <button
              className={`operation-chip${complete ? ' is-complete' : ''}`}
              key={pair.rightKey}
              type="button"
              disabled={disabled}
              onClick={() => chooseRight(pair)}
            >
              {t(pair.rightKey)}
            </button>
          );
        })}
      </div>
      <div className="hint-box">{activeLeft ? t('content.ui.matchedCount', { count: matchCount, total: item.pairs.length }) : t('content.ui.matchPrompt')}</div>
    </div>
  );
});

export default MatchPairs;
