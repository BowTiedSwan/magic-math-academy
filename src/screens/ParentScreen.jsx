import { useState } from 'react';
import LanguageToggle from '../components/LanguageToggle.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import StarRow from '../components/StarRow.jsx';
import TipStrip from '../components/TipStrip.jsx';
import { getLanguage, t, useMMA } from '../engine.js';
import { navigate } from '../routes.js';
import { play } from '../sounds.js';

function formatNumber(MMA, value) {
  return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
}

function formatMinutes(MMA, seconds) {
  return `${formatNumber(MMA, Math.round((Number(seconds) || 0) / 60))} ${t('core.minutesShort')}`;
}

function sumTime(timeByDay) {
  const days = timeByDay && typeof timeByDay === 'object' ? timeByDay : {};
  return Object.keys(days).reduce((sum, day) => sum + (Number(days[day]) || 0), 0);
}

function countCompleted(mastery) {
  return (mastery || []).filter((item) => item && item.completed).length;
}

function vocabCounts(MMA, vocabRaw) {
  const summary = MMA.vocab && typeof MMA.vocab.summarize === 'function' ? MMA.vocab.summarize(vocabRaw) : null;
  return summary && summary.counts ? summary.counts : { learned: 0, learning: 0, difficult: 0 };
}

function recentDays() {
  const days = [];
  const now = new Date();
  for (let index = 6; index >= 0; index -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - index);
    days.push(day.toISOString().slice(0, 10));
  }
  return days;
}

function StudentSummary({ MMA, user }) {
  const snapshot = MMA.state.snapshotFor(user.id);
  const counts = vocabCounts(MMA, snapshot.vocabRaw);
  const completed = countCompleted(snapshot.mastery);

  return (
    <div className="student-card">
      <img className="student-avatar" src={`assets/avatars/a${user.avatar}.jpg`} alt={user.name} width="64" height="64" />
      <strong>{user.name}</strong>
      <div className="student-metrics">
        <span>{`${t('core.complete')}: ${formatNumber(MMA, completed)}`}</span>
        <span>{t('core.totalStars', { stars: formatNumber(MMA, snapshot.totalStars || 0) })}</span>
        <span>{`${t('core.sessionTime')}: ${formatMinutes(MMA, sumTime(snapshot.timeByDay))}`}</span>
      </div>
      <div className="word-metrics">
        <span>{`${t('core.wordsLearned')}: ${formatNumber(MMA, counts.learned || 0)}`}</span>
        <span>{`${t('core.wordsLearning')}: ${formatNumber(MMA, counts.learning || 0)}`}</span>
        <span>{`${t('core.wordsDifficult')}: ${formatNumber(MMA, counts.difficult || 0)}`}</span>
      </div>
    </div>
  );
}

function TimeRows({ MMA, timeByDay }) {
  const lang = getLanguage() === 'bg' ? 'bg-BG' : 'en-US';
  const days = recentDays();
  const maxSeconds = days.reduce((max, day) => Math.max(max, Number(timeByDay && timeByDay[day]) || 0), 60);

  return (
    <div className="time-bars">
      {days.map((day) => {
        const seconds = Number(timeByDay && timeByDay[day]) || 0;
        const date = new Date(`${day}T00:00:00`);
        const width = `${Math.max(4, Math.round((seconds / maxSeconds) * 100))}%`;
        return (
          <div className="time-bar-row" key={day}>
            <span className="time-day">{date.toLocaleDateString(lang, { month: 'short', day: 'numeric' })}</span>
            <span className="time-bar-track"><span className="time-bar-fill" style={{ width }}></span></span>
            <span className="time-minutes">{formatMinutes(MMA, seconds)}</span>
          </div>
        );
      })}
    </div>
  );
}

function SessionHistory({ sessions }) {
  const lang = getLanguage() === 'bg' ? 'bg-BG' : 'en-US';
  const items = sessions.slice().reverse();

  return (
    <ul className="session-list">
      {items.length ? items.map((session, index) => {
        const date = new Date(session.date);
        const label = Number.isNaN(date.getTime()) ? session.date : date.toLocaleString(lang);
        return <li key={`${session.date}-${index}`}>{`${label} · ${t('core.routeLabel')}: ${session.route} · ${t('core.resultLabel')}: ${session.result}`}</li>;
      }) : <li>{t('core.noSessions')}</li>}
    </ul>
  );
}

export default function ParentScreen() {
  const MMA = useMMA();
  const [confirmReset, setConfirmReset] = useState(false);
  const mastery = MMA.state.getMastery();
  const state = MMA.state.get();
  const users = MMA.users ? MMA.users.list() : [];
  const activeId = MMA.users && MMA.users.activeId ? MMA.users.activeId() : null;
  const activeSnapshot = activeId ? MMA.state.snapshotFor(activeId) : { timeByDay: {} };

  function resetActiveUser() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    MMA.state.reset();
    play('unlock');
    setConfirmReset(false);
  }

  return (
    <section className="screen parent-screen">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>
          {t('core.backToMap')}
        </button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="parent-panel">
        <p className="kicker">{t('core.parentPanel')}</p>
        <h2>{t('core.parentPanelTitle')}</h2>
        {MMA.state.hasStorageWarning() ? <div className="storage-warning">{t('core.storageWarning')}</div> : null}
        <div className="parent-grid">
          <section>
            <h3>{t('core.mastery')}</h3>
            <table className="mastery-table">
              <thead>
                <tr>
                  <th>{t('core.mastery')}</th>
                  <th>{t('core.starsLabel')}</th>
                  <th>{t('core.needsPractice')}</th>
                </tr>
              </thead>
              <tbody>
                {mastery.map((item) => (
                  <tr key={item.levelId}>
                    <td>{item.title}</td>
                    <td><StarRow count={item.stars} /></td>
                    <td>{item.needsPractice ? t('core.needsPractice') : item.completed ? t('core.ready') : t('core.unlocked')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h3>{t('core.perStudent')}</h3>
            <div className="student-summary-grid">
              {users.length ? users.map((user) => <StudentSummary key={user.id} MMA={MMA} user={user} />) : <TipStrip label="core.newStudent" text="core.noStudents" />}
            </div>
          </section>
          <section>
            <h3>{t('core.sessionTime')}</h3>
            <TimeRows MMA={MMA} timeByDay={activeSnapshot.timeByDay || {}} />
          </section>
          <section>
            <h3>{t('core.sessionHistory')}</h3>
            <SessionHistory sessions={(state.parent && state.parent.sessions) || []} />
          </section>
          <div className="danger-zone">
            <button className="secondary-button" type="button" onClick={resetActiveUser}>
              {t('core.reset')}
            </button>
            <button className={`secondary-button${confirmReset ? '' : ' hidden'}`} type="button" onClick={() => setConfirmReset(false)}>
              {t('core.cancel')}
            </button>
            <span className="muted">{confirmReset ? t('core.resetConfirm') : ''}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
