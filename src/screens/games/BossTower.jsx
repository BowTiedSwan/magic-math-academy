import Feedback from '../../components/Feedback.jsx';
import GoalBanner from '../../components/GoalBanner.jsx';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import ScreenHeader from '../../components/ScreenHeader.jsx';
import TaskCard from '../../components/TaskCard.jsx';
import TipStrip from '../../components/TipStrip.jsx';
import WorkspaceCaption from '../../components/WorkspaceCaption.jsx';
import { t, useMMA } from '../../engine.js';
import { navigate } from '../../routes.js';
import { play } from '../../sounds.js';
import './games.css';

import { useMemo, useState } from 'react';
import { BOSS_PROBLEMS } from '../../data/boss.js';

function normalizeNumber(value) {
  return Number(String(value || '').replace(/\s/g, '').replace(/,/g, ''));
}

function normalizeText(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, '').replace(/[.,!?]/g, '');
}

function answerMatches(field, value) {
  if (field.aliases) {
    const normalized = normalizeText(value);
    return field.aliases.some((alias) => normalizeText(alias) === normalized);
  }
  return normalizeNumber(value) === field.answer;
}

function enterRoomLabel(index) {
  return t('boss.start').replace('1', String(index + 1));
}

function ChainModel({ spec }) {
  const backward = spec.mode === 'backward';
  const steps = backward ? spec.steps.slice().reverse() : spec.steps;
  const nodes = [
    { type: 'node', key: 'start', labelKey: backward ? spec.endLabelKey : spec.startLabelKey },
    ...steps.flatMap((step, index) => [
      { type: 'arrow', key: `arrow-${index}`, label: backward ? '←' : '→' },
      { type: 'op', key: `op-${index}`, labelKey: backward ? step.inverseKey : step.forwardKey }
    ]),
    { type: 'arrow', key: 'end-arrow', label: backward ? '←' : '→' },
    { type: 'node', key: 'end', labelKey: backward ? spec.startLabelKey : spec.endLabelKey }
  ];
  return (
    <div className="chain-model">
      {nodes.map((node) => node.type === 'arrow' ? <span key={node.key} className="game-chain-arrow">{node.label}</span> : <strong key={node.key} className="operation-chip">{t(node.labelKey)}</strong>)}
    </div>
  );
}

function BarModel({ problem }) {
  const total = problem.fields.reduce((sum, field) => sum + (Number(field.answer) || 1), 0);
  return (
    <div className="bar-model game-bar-stack">
      <h3>{t(`boss.${problem.id}.model`)}</h3>
      <div className="game-bar-row">
        <span className="muted">{t(`boss.${problem.id}.title`)}</span>
        <div className="game-bar-strip">
          {problem.fields.map((field) => (
            <span key={field.key} className="game-bar-segment" style={{ flex: Math.max(1, Math.round(((Number(field.answer) || 1) / total) * 12)) }}>
              {t(field.key)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function PatternModel({ spec }) {
  const labels = { bat: '🦇', cat: '🐈‍⬛' };
  return (
    <div className="bar-model boss-pattern-row">
      {spec.pattern.map((item, index) => <span key={`${item}-${index}`} className="operation-chip">{index + 1}: {labels[item]}</span>)}
    </div>
  );
}

function BossModel({ problem }) {
  if (problem.model.type === 'chain') return <ChainModel spec={problem.model} />;
  if (problem.model.type === 'bar') return <BarModel problem={problem} />;
  if (problem.model.type === 'pattern') return <PatternModel spec={problem.model} />;
  return <div className="bar-model"><p className="subtitle">{t(`boss.${problem.id}.model`)}</p></div>;
}

export default function BossTower() {
  const MMA = useMMA();
  const [roomIndex, setRoomIndex] = useState(null);
  const [answers, setAnswers] = useState({});
  const [hintCount, setHintCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState({ state: null, text: 'boss.inputHint' });
  const [celebrating, setCelebrating] = useState(false);
  const badges = MMA.state.get().boss.badges || {};
  const earnedCount = useMemo(() => BOSS_PROBLEMS.filter((problem) => badges[problem.id]).length, [badges]);
  const firstUncompleted = Math.max(0, BOSS_PROBLEMS.findIndex((problem) => !badges[problem.id]));
  const openIndex = firstUncompleted === -1 ? 0 : firstUncompleted;

  function formatNumber(value) {
    return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
  }

  function openRoom(index) {
    setRoomIndex(index);
    setAnswers({});
    setHintCount(0);
    setAttempts(0);
    setFeedback({ state: null, text: 'boss.inputHint' });
  }

  function checkAnswers(problem) {
    const filled = problem.fields.every((field) => String(answers[field.key] || '').trim().length > 0);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (!filled) {
      setFeedback({ state: 'try-again', text: 'boss.needAll' });
      play('wrong');
      return;
    }
    const correct = problem.fields.every((field) => answerMatches(field, answers[field.key]));
    if (!correct) {
      setHintCount(Math.min(3, hintCount + 1));
      setFeedback({ state: 'try-again', text: 'boss.tryAgain' });
      play('wrong');
      return;
    }
    const alreadyEarned = !!badges[problem.id];
    MMA.state.completeBossProblem(problem.id, { correctFirstTry: nextAttempts === 1 && hintCount === 0, hintsUsed: hintCount, attempts: nextAttempts });
    setFeedback({ state: 'correct', text: alreadyEarned ? 'boss.alreadyEarned' : 'boss.correct' });
    play('unlock');
    if (earnedCount + (alreadyEarned ? 0 : 1) >= BOSS_PROBLEMS.length) {
      window.setTimeout(() => setCelebrating(true), 300);
    }
  }

  function nextRoom() {
    if (roomIndex === null) return;
    if (roomIndex + 1 >= BOSS_PROBLEMS.length) {
      if (earnedCount >= BOSS_PROBLEMS.length) setCelebrating(true);
      return;
    }
    openRoom(roomIndex + 1);
  }

  if (celebrating) {
    return (
      <section className="screen boss-game">
        <div className="card intro-card anim-float-star">
          <p className="kicker">{t('boss.progressTitle')}</p>
          <h2>{t('boss.openTitle')}</h2>
          <p className="subtitle">{t('boss.allDone')}</p>
          <div className="float-star-cascade" aria-hidden="true"><span className="star-row">★</span><span className="star-row">★</span><span className="star-row">★</span></div>
          <button className="magic-button" type="button" data-route="map" onClick={() => { MMA.state.completeGame('boss', { stars: 3, completed: true }); navigate('map'); }}>{t('games.shared.back')}</button>
        </div>
      </section>
    );
  }

  if (roomIndex === null) {
    return (
      <section className="screen boss-game">
        <ScreenHeader>
          <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('games.shared.back')}</button>
          <LanguageToggle />
        </ScreenHeader>
        <div className="card boss-tower game-card anim-card-enter">
          <div className="game-title-block">
            <p className="kicker">{t('boss.openKicker')}</p>
            <h2>{t('boss.openTitle')}</h2>
            <p className="subtitle">{t('boss.openIntro')}</p>
          </div>
          <GoalBanner textKey="boss.openGoal" />
          <div className="progress-hud">
            <strong>{t('boss.progressTitle')}</strong>
            <span>{formatNumber(earnedCount)}/10</span>
          </div>
          <div className="workspace">
            <div className="level-map boss-room-map">
              {BOSS_PROBLEMS.map((problem, index) => {
                const earned = !!badges[problem.id];
                const isNext = index === openIndex;
                return (
                  <button key={problem.id} className={`hint-box boss-map-room${earned ? ' is-complete' : ''}`} type="button" onClick={() => openRoom(index)}>
                    <strong>{index + 1}</strong>
                    <p className="boss-room-title">{t(`boss.${problem.id}.title`)}</p>
                    <p className="muted">{earned ? t('boss.badgeEarned', { badge: t(`boss.${problem.id}.badge`) }) : isNext ? enterRoomLabel(index) : t('core.unlocked')}</p>
                  </button>
                );
              })}
            </div>
            <WorkspaceCaption textKey="boss.towerCaption" />
          </div>
          <TaskCard>
            <p className="task-question">{t('boss.openTask')}</p>
            <button className="magic-button" type="button" onClick={() => openRoom(openIndex)}>{enterRoomLabel(openIndex)}</button>
          </TaskCard>
        </div>
      </section>
    );
  }

  const problem = BOSS_PROBLEMS[roomIndex];
  const visibleHints = Array.from({ length: hintCount }, (_, index) => index + 1);

  return (
    <section className="screen boss-game">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('games.shared.back')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="card game-card anim-card-enter">
        <p className="kicker">{t('boss.problem', { number: String(roomIndex + 1) })}</p>
        <h2>{t(`boss.${problem.id}.title`)}</h2>
        <div className="progress-hud">
          {BOSS_PROBLEMS.map((mapProblem, index) => (
            <button key={mapProblem.id} className={badges[mapProblem.id] ? 'magic-button' : 'secondary-button'} type="button" aria-label={t('boss.problem', { number: String(index + 1) })} aria-current={index === roomIndex ? 'step' : undefined} onClick={() => openRoom(index)}>
              {badges[mapProblem.id] ? '★' : String(index + 1)}
            </button>
          ))}
        </div>
        <GoalBanner textKey={`boss.${problem.id}.story`} />
        <div className="workspace">
          <BossModel problem={problem} />
          <WorkspaceCaption textKey="boss.modelCaption" />
        </div>
        <TaskCard>
          <p className="task-question">{t('boss.roomTask')}</p>
          <div className="boss-field-grid">
            {problem.fields.map((field) => (
              <label key={field.key} className="field-stack">
                <span className="muted">{t(field.key)}</span>
                <input type="text" inputMode={field.aliases ? 'text' : 'decimal'} aria-label={t(field.key)} value={answers[field.key] || ''} onChange={(event) => setAnswers({ ...answers, [field.key]: event.target.value })} />
              </label>
            ))}
          </div>
          <div className="screen-actions">
            <button className="secondary-button" type="button" onClick={() => { setHintCount(Math.min(3, hintCount + 1)); play('click'); }}>{t('games.shared.hint')}</button>
            <button className="magic-button" type="button" onClick={() => checkAnswers(problem)}>{t('boss.check')}</button>
            <button className="secondary-button" type="button" onClick={nextRoom}>{t('boss.nextRoom')}</button>
          </div>
          <Feedback state={feedback.state}>{t(feedback.text)}</Feedback>
        </TaskCard>
        <div className="task-steps hint-box">
          {visibleHints.length ? visibleHints.map((number) => (
            <div key={number} className="tip-strip">
              <span className="tip-label">{t('boss.hintLabel', { number: String(number) })}</span>
              <p>{t(`boss.${problem.id}.hint${number}`)}</p>
            </div>
          )) : <TipStrip label="games.shared.tip" text="boss.inputHint" />}
        </div>
      </div>
    </section>
  );
}
