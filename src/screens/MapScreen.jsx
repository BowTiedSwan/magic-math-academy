import LanguageToggle from '../components/LanguageToggle.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import StarRow from '../components/StarRow.jsx';
import { LEVEL_META, GAME_META } from '../meta.js';
import { activeUser, t, useMMA } from '../engine.js';
import { navigate } from '../routes.js';

const GAME_ICONS = { potion: '🧪', flight: '🧹', cave: '🏛️' };

function formatNumber(MMA, value) {
  return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
}

function nodeStatus(progress, unlocked) {
  if (!unlocked) return t('core.locked');
  return progress.completed ? t('core.complete') : t('core.unlocked');
}

function UserChip({ user }) {
  if (!user) return null;

  return (
    <button className="user-chip" type="button" data-route="accounts" aria-label={t('core.switchStudent')} onClick={() => navigate('accounts')}>
      <img className="user-chip-avatar" src={`assets/avatars/a${user.avatar}.jpg`} alt={user.name} width="36" height="36" />
      <span>{user.name}</span>
    </button>
  );
}

function LevelNode({ MMA, level }) {
  const progress = MMA.state.getLevel(level.id);
  const unlocked = MMA.state.isUnlocked(level.id);
  const className = `level-node${unlocked ? '' : ' is-locked'}${progress.completed ? ' is-complete' : ''}`;

  function handleClick() {
    if (unlocked) navigate(`level/${level.id}`);
  }

  return (
    <button className={className} type="button" data-route={unlocked ? `level/${level.id}` : undefined} aria-disabled={unlocked ? 'false' : 'true'} onClick={handleClick}>
      <span className="node-icon">{level.icon || '*'}</span>
      <span className="node-title">{t(level.titleKey || 'core.levelTitleFallback', { number: String((level.order || 0) + 1) })}</span>
      <span className="node-subtitle">{t(level.subtitleKey || 'core.levelSubtitleFallback')}</span>
      <StarRow count={progress.stars || 0} />
      <span className="node-subtitle">{nodeStatus(progress, unlocked)}</span>
    </button>
  );
}

function GameNode({ MMA, game }) {
  const saved = MMA.state.get().games && MMA.state.get().games[game.id];
  const progress = saved || { bestStars: 0, completed: false };
  const className = `level-node game-node${progress.completed ? ' is-complete' : ''}`;

  return (
    <button className={className} type="button" data-route={game.route} onClick={() => navigate(game.route)}>
      <span className="node-icon">{GAME_ICONS[game.id] || '*'}</span>
      <span className="node-title">{t(game.titleKey)}</span>
      <StarRow count={progress.bestStars || 0} />
    </button>
  );
}

function VocabNode() {
  return (
    <button className="level-node game-node vocab-node" type="button" data-route="vocab" onClick={() => navigate('vocab')}>
      <span className="node-icon">🗂</span>
      <span className="node-title">{t('core.vocabButtonTitle')}</span>
      <span className="node-subtitle">{t('core.practiceGames')}</span>
    </button>
  );
}

function BossNode({ MMA }) {
  const unlocked = MMA.state.isUnlocked('boss');
  const boss = MMA.state.get().boss || { bestStars: 0, completed: false };
  const className = `boss-tower${unlocked ? '' : ' is-locked'}${boss.completed ? ' is-complete' : ''}`;

  function handleClick() {
    if (unlocked) navigate('game/boss');
  }

  return (
    <button className={className} type="button" data-route={unlocked ? 'game/boss' : undefined} aria-disabled={unlocked ? 'false' : 'true'} onClick={handleClick}>
      <span className="node-icon">▲</span>
      <span className="node-title">{t('core.bossTower')}</span>
      <span className="node-subtitle">{t('core.bossSubtitle')}</span>
      <StarRow count={boss.bestStars || 0} />
    </button>
  );
}

export default function MapScreen() {
  const MMA = useMMA();
  const user = activeUser();
  const levels = LEVEL_META.slice().sort((left, right) => (left.order || 0) - (right.order || 0));
  const totalStars = levels.reduce((sum, level) => sum + (MMA.state.getLevel(level.id).stars || 0), 0);
  const completed = levels.filter((level) => MMA.state.getLevel(level.id).completed).length;
  const percent = Math.round((completed / 8) * 100);

  return (
    <section className="screen map-screen">
      <ScreenHeader>
        <div>
          <p className="kicker">{t('core.appTitle')}</p>
          <h2>{t('core.mapTitle')}</h2>
          <p className="subtitle">{t('core.mapSubtitle')}</p>
        </div>
        <div className="screen-actions">
          <UserChip user={user} />
          <LanguageToggle />
          <button className="secondary-button" type="button" data-route="parent" onClick={() => navigate('parent')}>
            {t('core.parentPanel')}
          </button>
        </div>
      </ScreenHeader>
      <div className="progress-hud">
        <div className="hud-stat">
          <span className="hud-label">{t('core.starsLabel')}</span>
          <strong className="hud-value">{t('core.totalStars', { stars: formatNumber(MMA, totalStars) })}</strong>
        </div>
        <div className="hud-stat">
          <span className="hud-label">{t('core.completionLabel')}</span>
          <strong className="hud-value">{t('core.percentDone', { percent })}</strong>
        </div>
      </div>
      <div className="level-map">
        {levels.map((level) => <LevelNode key={level.id} MMA={MMA} level={level} />)}
        {GAME_META.map((game) => <GameNode key={game.id} MMA={MMA} game={game} />)}
        <VocabNode />
        <BossNode MMA={MMA} />
      </div>
    </section>
  );
}
