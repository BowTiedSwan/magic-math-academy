import { forwardRef, useImperativeHandle, useState } from 'react';
import { t } from '../../../engine.js';
import PatternTelescope from '../models/PatternTelescope.jsx';
import { normalizeAnswer, tokenText } from './exerciseUtils.js';

const PatternExercise = forwardRef(function PatternExercise({ item, disabled }, ref) {
  const [answers, setAnswers] = useState(() => (item.positions || []).map(() => ''));

  function setAnswer(index, value) {
    setAnswers((current) => current.map((entry, entryIndex) => entryIndex === index ? value : entry));
  }

  useImperativeHandle(ref, () => ({
    check() {
      return (item.positions || []).every((_, index) => normalizeAnswer(answers[index]) === normalizeAnswer(tokenText(item.answers[index])));
    }
  }), [answers, item]);

  return (
    <div className="exercise-stack">
      <PatternTelescope pattern={item.pattern} />
      <div className="exercise-control-row">
        {(item.positions || []).map((position, index) => (
          <label className="field-stack lesson-position-field" key={position}>
            <span className="muted">{t('content.ui.positionLabel', { position })}</span>
            <input
              type="text"
              autoComplete="off"
              aria-label={t('content.ui.positionAnswer', { position })}
              disabled={disabled}
              value={answers[index] || ''}
              onChange={(event) => setAnswer(index, event.target.value)}
            />
          </label>
        ))}
      </div>
    </div>
  );
});

export default PatternExercise;
