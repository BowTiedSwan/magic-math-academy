import { useEffect, useRef, useState } from 'react';
import Feedback from '../../components/Feedback.jsx';
import GoalBanner from '../../components/GoalBanner.jsx';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import ScreenHeader from '../../components/ScreenHeader.jsx';
import TaskCard from '../../components/TaskCard.jsx';
import TipStrip from '../../components/TipStrip.jsx';
import { activeUser, t, useMMA } from '../../engine.js';
import { navigate } from '../../routes.js';
import { play } from '../../sounds.js';
import './vocab-extra.css';

const HOURS = [16, 17, 18, 19];

function formatNumber(MMA, value) {
  return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
}

function categoryLabel(cat) {
  const key = `vocab.category${cat.charAt(0).toUpperCase()}${cat.slice(1)}`;
  return t(key);
}

function vocabRaw(MMA) {
  const state = MMA.state && typeof MMA.state.get === 'function' ? MMA.state.get() : null;
  return state && state.vocab ? state.vocab : null;
}

function queueIds(MMA, raw, filter, freePractice) {
  if (!MMA.vocab || typeof MMA.vocab.queueFor !== 'function') return [];
  return MMA.vocab.queueFor(raw, filter, freePractice).map((card) => card.id);
}

function notificationStatus(raw) {
  try {
    if (!window.Notification) return 'vocab.remindersUnsupported';
    if (window.Notification.permission === 'denied') return 'vocab.remindersBlocked';
    return raw.settings.notify && window.Notification.permission === 'granted' ? 'vocab.remindersOn' : 'vocab.remindersOff';
  } catch (error) {
    return 'vocab.remindersUnsupported';
  }
}

function ProgressRow({ MMA, raw }) {
  const today = MMA.vocab.today();
  const log = raw.dailyLog[today] || { reviewed: 0, correct: 0 };
  const boxes = [1, 2, 3, 4, 5].map((box) => Object.keys(raw.cards || {}).filter((id) => raw.cards[id] && raw.cards[id].box === box).length);

  return (
    <div className="vocab-progress progress-hud">
      <div className="hud-stat">
        <span className="hud-label">{t('vocab.dueToday')}</span>
        <strong className="hud-value">{formatNumber(MMA, MMA.vocab.dueCount())}</strong>
      </div>
      <div className="hud-stat">
        <span className="hud-label">{t('vocab.doneToday')}</span>
        <strong className="hud-value">{`${formatNumber(MMA, log.reviewed || 0)}/${formatNumber(MMA, log.correct || 0)}`}</strong>
      </div>
      <div className="hud-stat vocab-box-stat">
        <span className="hud-label">{t('vocab.boxMeter')}</span>
        <div className="vocab-boxes">
          {boxes.map((count, index) => (
            <span className="vocab-box" key={index + 1} title={t('vocab.boxLabel', { box: index + 1 })}>
              <strong>{formatNumber(MMA, index + 1)}</strong>
              <span>{formatNumber(MMA, count)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryFilters({ MMA, activeFilter, onPick }) {
  const categories = MMA.vocab && MMA.vocab.data && Array.isArray(MMA.vocab.data.categories) ? MMA.vocab.data.categories : ['all'];

  return (
    <div className="vocab-filter-wrap">
      <p className="kicker">{t('vocab.filterLabel')}</p>
      <div className="vocab-filters">
        {categories.map((cat) => (
          <button
            className={`vocab-filter-chip${activeFilter === cat ? ' is-active' : ''}`}
            type="button"
            aria-pressed={activeFilter === cat ? 'true' : 'false'}
            key={cat}
            onClick={() => onPick(cat)}
          >
            {categoryLabel(cat)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Flashcard({ card }) {
  const [showTermEnglish, setShowTermEnglish] = useState(false);
  const [showDefinitionEnglish, setShowDefinitionEnglish] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    setShowTermEnglish(false);
    setShowDefinitionEnglish(false);
    setShowExplanation(false);
  }, [card.id]);

  return (
    <div className="workspace">
      <article className="vocab-card" aria-label={t('vocab.cardLabel')}>
        <div className="vocab-term-row">
          <strong className="vocab-term">{card.term}</strong>
          <button className="vocab-en-chip" type="button" aria-pressed={showTermEnglish ? 'true' : 'false'} onClick={() => setShowTermEnglish((value) => !value)}>
            {t('vocab.enChip')}
          </button>
        </div>
        {showTermEnglish ? <p className="vocab-english">{card.en}</p> : null}
        <button className="secondary-button vocab-reveal" type="button" onClick={() => setShowExplanation((value) => !value)}>
          {t(showExplanation ? 'vocab.hideExplanation' : 'vocab.showExplanation')}
        </button>
        {showExplanation ? (
          <div className="vocab-explanation">
            <div className="vocab-term-row">
              <p>{card.def}</p>
              <button className="vocab-en-chip" type="button" aria-pressed={showDefinitionEnglish ? 'true' : 'false'} onClick={() => setShowDefinitionEnglish((value) => !value)}>
                {t('vocab.enChip')}
              </button>
            </div>
            {showDefinitionEnglish ? <p className="vocab-english">{card.enDef}</p> : null}
          </div>
        ) : null}
      </article>
    </div>
  );
}

function DoneCard({ activeFilter, onPracticeMore }) {
  return (
    <div className="workspace">
      <article className="vocab-card">
        <h3>{t(activeFilter === 'all' ? 'vocab.allDoneTitle' : 'vocab.emptyFilter')}</h3>
        <p className="subtitle">{t('vocab.allDoneBody')}</p>
        <button className="magic-button" type="button" data-vocab-practice-more="true" onClick={onPracticeMore}>
          {t('vocab.practiceMore')}
        </button>
      </article>
    </div>
  );
}

function SelfAssessment({ feedback, disabled, onAnswer }) {
  return (
    <TaskCard kicker="vocab.yourTask">
      <p className="task-question">{t('vocab.yourTask')}</p>
      <div className="vocab-answer-row">
        <button className="magic-button" type="button" data-vocab-answer="know" disabled={disabled} onClick={() => onAnswer('know')}>
          {t('vocab.know')}
        </button>
        <button className="secondary-button" type="button" data-vocab-answer="practice" disabled={disabled} onClick={() => onAnswer('practice')}>
          {t('vocab.practice')}
        </button>
        <button className="secondary-button vocab-tricky" type="button" data-vocab-answer="tricky" disabled={disabled} onClick={() => onAnswer('tricky')}>
          {t('vocab.tricky')}
        </button>
      </div>
      {feedback ? <Feedback state={feedback.state}>{t(feedback.textKey)}</Feedback> : null}
    </TaskCard>
  );
}

function NotificationsPanel({ MMA, raw }) {
  const [statusKey, setStatusKey] = useState(() => notificationStatus(raw));

  useEffect(() => {
    setStatusKey(notificationStatus(raw));
  }, [raw]);

  function updateHour(event) {
    const state = MMA.state.get();
    state.vocab.settings.notifyHour = Math.min(23, Math.max(0, Math.round(Number(event.target.value) || 17)));
    MMA.state.save();
  }

  function enableReminders() {
    const state = MMA.state.get();
    if (!window.Notification || typeof window.Notification.requestPermission !== 'function') {
      state.vocab.settings.notify = false;
      MMA.state.save();
      setStatusKey('vocab.remindersUnsupported');
      return;
    }
    try {
      const request = window.Notification.requestPermission();
      if (request && typeof request.then === 'function') {
        request.then((permission) => {
          const nextState = MMA.state.get();
          nextState.vocab.settings.notify = permission === 'granted';
          MMA.state.save();
          setStatusKey(notificationStatus(nextState.vocab));
        });
      }
    } catch (error) {
      state.vocab.settings.notify = false;
      MMA.state.save();
      setStatusKey('vocab.remindersUnsupported');
    }
  }

  return (
    <div className="vocab-notify">
      <p className="kicker">{t('vocab.notificationsTitle')}</p>
      <p className="task-question">{t('vocab.notificationsBody')}</p>
      <label className="field-stack">
        <span className="muted">{t('vocab.reminderHour')}</span>
        <select aria-label={t('vocab.reminderHour')} value={raw.settings.notifyHour} onChange={updateHour}>
          {HOURS.map((hour) => <option value={hour} key={hour}>{`${hour}:00`}</option>)}
        </select>
      </label>
      <div className="screen-actions">
        <button className="magic-button" type="button" onClick={enableReminders}>{t('vocab.enableReminders')}</button>
        <p className="muted" role="status">{t(statusKey)}</p>
      </div>
    </div>
  );
}

export default function VocabScreen() {
  const MMA = useMMA();
  const user = activeUser();
  const [activeFilter, setActiveFilter] = useState('all');
  const [freePractice, setFreePractice] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [sessionTick, setSessionTick] = useState(0);
  const sessionIdsRef = useRef(null);

  useEffect(() => {
    if (MMA.vocab && typeof MMA.vocab.dailyCheck === 'function') {
      MMA.vocab.dailyCheck(true);
      const timer = window.setInterval(() => MMA.vocab.dailyCheck(false), 30 * 60 * 1000);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [MMA]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => {
      sessionIdsRef.current = (sessionIdsRef.current || []).filter((id) => id !== feedback.cardId);
      setFeedback(null);
      setSessionTick((value) => value + 1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  if (!user || !MMA.state || !MMA.vocab) {
    return (
      <section className="screen vocab-screen">
        <ScreenHeader>
          <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('vocab.back')}</button>
          <LanguageToggle />
        </ScreenHeader>
        <div className="card vocab-shell">
          <p className="subtitle">{t('vocab.noState')}</p>
        </div>
      </section>
    );
  }

  const raw = vocabRaw(MMA);
  if (!sessionIdsRef.current) {
    sessionIdsRef.current = queueIds(MMA, raw, activeFilter, freePractice);
  }
  const cards = MMA.vocab.allCards();
  const currentCard = sessionIdsRef.current.map((id) => cards.find((card) => card.id === id)).filter(Boolean)[0];
  const dueCount = MMA.vocab.dueCount();

  function startSession(nextFilter, nextFreePractice) {
    const nextRaw = vocabRaw(MMA);
    sessionIdsRef.current = queueIds(MMA, nextRaw, nextFilter, nextFreePractice);
    setActiveFilter(nextFilter);
    setFreePractice(nextFreePractice);
    setFeedback(null);
    setSessionTick((value) => value + 1);
  }

  function answer(outcome) {
    if (!currentCard || feedback) return;
    MMA.vocab.review(currentCard.id, outcome);
    play(outcome === 'know' ? 'correct' : 'wrong');
    setFeedback({
      cardId: currentCard.id,
      state: outcome === 'know' ? 'correct' : 'try-again',
      textKey: outcome === 'know' ? 'vocab.feedbackKnow' : outcome === 'tricky' ? 'vocab.feedbackTricky' : 'vocab.feedbackPractice'
    });
  }

  return (
    <section className="screen vocab-screen" data-session-tick={sessionTick}>
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('vocab.back')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="card vocab-shell anim-card-enter">
        <p className="kicker">{t(freePractice ? 'vocab.freePractice' : 'vocab.kicker')}</p>
        <h2>{t('vocab.title')}</h2>
        <p className="subtitle">{t('vocab.intro')}</p>
        <GoalBanner textKey={dueCount > 0 ? 'vocab.goalDue' : 'vocab.goalDone'} vars={{ count: dueCount }} />
        <ProgressRow MMA={MMA} raw={raw} />
        <CategoryFilters MMA={MMA} activeFilter={activeFilter} onPick={(cat) => startSession(cat, false)} />
        {currentCard ? <Flashcard card={currentCard} /> : <DoneCard activeFilter={activeFilter} onPracticeMore={() => startSession(activeFilter, true)} />}
        {currentCard ? <SelfAssessment feedback={feedback} disabled={!!feedback} onAnswer={answer} /> : null}
        <NotificationsPanel MMA={MMA} raw={raw} />
        <TipStrip label="vocab.tipLabel" text="vocab.boxesTip" />
      </div>
    </section>
  );
}
