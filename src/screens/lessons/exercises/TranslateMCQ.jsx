import { forwardRef, useImperativeHandle, useState } from 'react';
import { t } from '../../../engine.js';
import { pressedClass } from './exerciseUtils.js';

const TranslateMCQ = forwardRef(function TranslateMCQ({ item, disabled }, ref) {
  const [selected, setSelected] = useState(null);

  useImperativeHandle(ref, () => ({
    check() {
      return selected === item.answer;
    }
  }), [item, selected]);

  return (
    <div className="exercise-control-row">
      {(item.choices || []).map((choice) => (
        <button
          className={`operation-chip${pressedClass(selected === choice.op)}`}
          key={choice.op}
          type="button"
          aria-pressed={selected === choice.op ? 'true' : 'false'}
          disabled={disabled}
          onClick={() => setSelected(choice.op)}
        >
          {t(choice.key)}
        </button>
      ))}
    </div>
  );
});

export default TranslateMCQ;
