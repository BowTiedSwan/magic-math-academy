import { useState } from 'react';
import GoalBanner from '../components/GoalBanner.jsx';
import LanguageToggle from '../components/LanguageToggle.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import StarRow from '../components/StarRow.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TipStrip from '../components/TipStrip.jsx';
import { t, useMMA } from '../engine.js';
import { navigate } from '../routes.js';

function formatNumber(MMA, value) {
  return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
}

function countCompleted(mastery) {
  return (mastery || []).filter((item) => item && item.completed).length;
}

function StudentCard({ MMA, user }) {
  const snapshot = MMA.state.snapshotFor(user.id);
  const percent = Math.round((countCompleted(snapshot.mastery) / 8) * 100);

  function handleClick() {
    MMA.users.setActive(user.id);
    navigate('intro');
  }

  return (
    <button className="student-card" type="button" data-route="intro" onClick={handleClick}>
      <img className="student-avatar" src={`assets/avatars/a${user.avatar}.jpg`} alt={user.name} width="64" height="64" />
      <strong>{user.name}</strong>
      <StarRow count={snapshot.totalStars || 0} />
      <span className="muted">{t('core.totalStars', { stars: formatNumber(MMA, snapshot.totalStars || 0) })}</span>
      <span className="student-progress">{t('core.percentDone', { percent })}</span>
    </button>
  );
}

export default function AccountsScreen() {
  const MMA = useMMA();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(1);
  const users = MMA.users ? MMA.users.list() : [];
  const canStart = name.trim().length > 0;

  function createStudent() {
    if (!canStart) return;
    MMA.users.create(name, selectedAvatar);
    navigate('intro');
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && canStart) {
      createStudent();
    }
  }

  return (
    <section className="screen account-screen">
      <ScreenHeader>
        <span></span>
        <div className="screen-actions">
          <LanguageToggle />
        </div>
      </ScreenHeader>
      <div className="card account-card anim-card-enter">
        <p className="kicker">{t('core.appTitle')}</p>
        <h1 className="magic-title">{t('core.accountsTitle')}</h1>
        <GoalBanner textKey="core.chooseStudent" />
        {MMA.users && MMA.users.legacyExists() ? <TipStrip label="core.starsLabel" text="core.legacyNote" /> : null}
        <div className="student-grid">
          {users.length ? users.map((user) => <StudentCard key={user.id} MMA={MMA} user={user} />) : <TipStrip label="core.newStudent" text="core.noStudents" />}
        </div>
        <TaskCard kicker="core.newStudent">
          <label className="field-stack">
            <span className="muted">{t('core.namePlaceholder')}</span>
            <input
              type="text"
              maxLength="20"
              autoComplete="off"
              placeholder={t('core.namePlaceholder')}
              aria-label={t('core.namePlaceholder')}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={handleKeyDown}
            />
          </label>
          <div className="field-stack">
            <span className="muted">{t('core.pickAvatar')}</span>
            <div className="avatar-grid" role="radiogroup" aria-label={t('core.pickAvatar')}>
              {Array.from({ length: 10 }, (_, index) => index + 1).map((avatar) => {
                const selected = avatar === selectedAvatar;
                return (
                  <button
                    key={avatar}
                    className={`avatar-option${selected ? ' is-selected' : ''}`}
                    type="button"
                    role="radio"
                    aria-checked={selected ? 'true' : 'false'}
                    data-avatar={avatar}
                    onClick={() => setSelectedAvatar(avatar)}
                  >
                    <img className="avatar-choice" src={`assets/avatars/a${avatar}.jpg`} alt={`${t('core.pickAvatar')} ${avatar}`} width="64" height="64" />
                  </button>
                );
              })}
            </div>
          </div>
          <button className="magic-button" type="button" data-route="intro" disabled={!canStart} onClick={createStudent}>
            {t('core.startPlaying')}
          </button>
        </TaskCard>
      </div>
    </section>
  );
}
