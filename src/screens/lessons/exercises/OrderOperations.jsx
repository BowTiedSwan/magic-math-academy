import { forwardRef, useImperativeHandle, useState } from 'react';
import { t } from '../../../engine.js';
import { pressedClass } from './exerciseUtils.js';

const OrderOperations = forwardRef(function OrderOperations({ item, disabled }, ref) {
  const [selected, setSelected] = useState([]);

  function toggle(operation) {
    setSelected((current) => current.indexOf(operation.id) > -1 ? current.filter((id) => id !== operation.id) : current.concat(operation.id));
  }

  useImperativeHandle(ref, () => ({
    check() {
      return selected.join('|') === (item.answerOrder || []).join('|');
    }
  }), [item, selected]);

  return (
    <div className="exercise-stack">
      <div className="exercise-control-row">
        {(item.operations || []).map((operation) => (
          <button
            className={`operation-chip${pressedClass(selected.indexOf(operation.id) > -1)}`}
            key={operation.id}
            type="button"
            aria-pressed={selected.indexOf(operation.id) > -1 ? 'true' : 'false'}
            disabled={disabled}
            onClick={() => toggle(operation)}
          >
            {t(operation.labelKey)}
          </button>
        ))}
      </div>
      <div className="hint-box">{`${t('content.ui.chosenOrder')} ${selected.join(' → ')}`}</div>
    </div>
  );
});

export default OrderOperations;
