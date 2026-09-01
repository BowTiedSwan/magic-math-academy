import { t } from '../../../engine.js';
import BarModel from './BarModel.jsx';
import ChainModel from './ChainModel.jsx';
import GroupTable from './GroupTable.jsx';
import PatternTelescope from './PatternTelescope.jsx';
import RateLine from './RateLine.jsx';
import TwoBarComparison from './TwoBarComparison.jsx';

export default function ModelRenderer({ item, spec }) {
  const visual = spec || (item && item.model);

  if (visual && visual.type === 'two-bar') return <TwoBarComparison spec={visual} />;
  if (visual && visual.type === 'chain') return <ChainModel spec={visual} />;
  if (visual && visual.type === 'rate-line') return <RateLine spec={visual} />;
  if (visual && visual.type === 'group-table') return <GroupTable spec={visual} />;
  if (visual && visual.type === 'pattern') return <PatternTelescope pattern={visual.pattern} />;
  if (visual && visual.type === 'bar') return <BarModel spec={visual} />;
  if (item && item.type === 'pattern') return <PatternTelescope pattern={item.pattern} />;
  if (item && item.type === 'bar-builder') {
    return (
      <BarModel
        spec={{
          titleKey: item.promptKey,
          bars: [{
            labelKey: 'content.ui.model',
            segments: (item.bars || []).map((bar) => ({ labelKey: bar.labelKey, value: bar.value === undefined ? '?' : bar.value }))
          }]
        }}
      />
    );
  }

  return <div className="hint-box">{t('content.ui.structureHint')}</div>;
}
