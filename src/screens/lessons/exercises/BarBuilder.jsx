import { forwardRef, useImperativeHandle, useState } from 'react';
import BarModel from '../models/BarModel.jsx';

const BarBuilder = forwardRef(function BarBuilder({ item, disabled }, ref) {
  const [selected, setSelected] = useState(null);
  const spec = {
    titleKey: item.promptKey,
    bars: [{
      labelKey: 'content.ui.model',
      segments: (item.bars || []).map((bar) => ({ id: bar.id, labelKey: bar.labelKey, value: bar.value === undefined ? '?' : bar.value }))
    }]
  };

  useImperativeHandle(ref, () => ({
    check() {
      return String(selected) === String(item.answer && item.answer.barId);
    }
  }), [item, selected]);

  return (
    <div className={disabled ? 'lesson-disabled-model' : undefined}>
      <BarModel spec={spec} selectedSegmentId={selected} onSegmentClick={disabled ? undefined : setSelected} />
    </div>
  );
});

export default BarBuilder;
