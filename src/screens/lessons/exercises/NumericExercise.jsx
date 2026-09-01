import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { t } from '../../../engine.js';
import { numericMatches } from './exerciseUtils.js';

const NumericExercise = forwardRef(function NumericExercise({ item, disabled }, ref) {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    check() {
      return numericMatches(value, item.answer, item.tolerance);
    },
    focus() {
      if (inputRef.current) inputRef.current.focus();
    }
  }), [item, value]);

  return (
    <div className="exercise-control-row">
      <label className="field-stack lesson-answer-field">
        <span className="muted">{t('content.ui.answerLabel')}</span>
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label={t('content.ui.answerLabel')}
          disabled={disabled}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      {item.unitKey ? <strong>{t(item.unitKey)}</strong> : null}
    </div>
  );
});

export default NumericExercise;
