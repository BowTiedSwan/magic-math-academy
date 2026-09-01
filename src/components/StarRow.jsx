import { t } from '../engine.js';

export default function StarRow({ count = 0 }) {
  const safeCount = Math.max(0, Math.min(3, Number(count) || 0));

  return (
    <div className="star-row" aria-label={`${t('core.starsLabel')} ${safeCount}`}>
      {[1, 2, 3].map((star) => (
        <span key={star} className={star <= safeCount ? undefined : 'star-empty'}>
          ★
        </span>
      ))}
    </div>
  );
}
