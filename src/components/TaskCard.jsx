import { t } from '../engine.js';

export default function TaskCard({ kicker = 'games.shared.task', children }) {
  return (
    <div className="task-card exercise-card">
      <p className="kicker">{t(kicker)}</p>
      {children}
    </div>
  );
}
