import { t } from '../engine.js';

export default function GoalBanner({ textKey, vars }) {
  return (
    <div className="goal-banner">
      <p className="kicker">{t('games.shared.mission')}</p>
      <p className="goal-text">{t(textKey, vars)}</p>
    </div>
  );
}
