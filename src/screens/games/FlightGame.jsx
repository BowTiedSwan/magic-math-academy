import Feedback from '../../components/Feedback.jsx';
import GoalBanner from '../../components/GoalBanner.jsx';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import SceneImage from '../../components/SceneImage.jsx';
import ScreenHeader from '../../components/ScreenHeader.jsx';
import TaskCard from '../../components/TaskCard.jsx';
import TipStrip from '../../components/TipStrip.jsx';
import WorkspaceCaption from '../../components/WorkspaceCaption.jsx';
import { t, useMMA } from '../../engine.js';
import { navigate } from '../../routes.js';
import { play } from '../../sounds.js';
import './games.css';

import { useState } from 'react';

const REQUIRED = [
  { speed: 50, time: { key: 'half', value: 0.5 }, distance: 25, textKey: 'games.flight.leg1' },
  { speed: 90, time: { key: 'twoHours', value: 2 }, distance: 180, textKey: 'games.flight.leg2' },
  { speed: 140, time: { key: 'quarter', value: 0.25 }, distance: 35, textKey: 'games.flight.leg3' }
];
const SPEEDS = [50, 90, 140];
const TIMES = [
  { key: 'quarter', value: 0.25 },
  { key: 'half', value: 0.5 },
  { key: 'oneHour', value: 1 },
  { key: 'twoHours', value: 2 }
];

function timeLabel(key) {
  return t(`games.flight.${key}`);
}

export default function FlightGame() {
  const MMA = useMMA();
  const [mode, setMode] = useState('distance');
  const [selectedSpeed, setSelectedSpeed] = useState(50);
  const [selectedTime, setSelectedTime] = useState(TIMES[1]);
  const [total, setTotal] = useState(0);
  const [completedLegs, setCompletedLegs] = useState(0);
  const [reverseStep, setReverseStep] = useState(0);
  const [feedback, setFeedback] = useState({ state: null, text: 'games.flight.legsGoal' });
  const [broomAnim, setBroomAnim] = useState('');

  function formatNumber(value) {
    return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
  }

  function animateBroom() {
    setBroomAnim('');
    window.requestAnimationFrame(() => setBroomAnim(' anim-broom-fly'));
  }

  function switchMode() {
    const nextMode = mode === 'distance' ? 'reverse' : 'distance';
    setMode(nextMode);
    setTotal(0);
    setCompletedLegs(0);
    setReverseStep(0);
    setFeedback({ state: null, text: nextMode === 'distance' ? 'games.flight.legsGoal' : 'games.flight.reverseIntro' });
  }

  function flyLeg(leg, index) {
    if (index !== completedLegs) return;
    if (selectedSpeed !== leg.speed || selectedTime.key !== leg.time.key) {
      setFeedback({ state: 'try-again', text: 'games.shared.tryAgain' });
      play('wrong');
      return;
    }
    const nextTotal = total + leg.distance;
    const nextLegs = completedLegs + 1;
    setTotal(nextTotal);
    setCompletedLegs(nextLegs);
    setFeedback({ state: 'correct', text: 'games.flight.legResult', vars: { speed: leg.speed, time: timeLabel(leg.time.key), distance: leg.distance } });
    animateBroom();
    play('correct');
    if (nextLegs === REQUIRED.length) {
      setFeedback({ state: 'correct', text: 'games.flight.reached' });
      MMA.state.completeGame('flight', { stars: 3, completed: true });
      play('star');
    }
  }

  function nextReverseStep() {
    const nextStep = reverseStep + 1;
    setReverseStep(nextStep);
    if (nextStep >= 3) {
      setFeedback({ state: 'correct', text: 'games.flight.reverseDone' });
      MMA.state.completeGame('flight', { stars: 3, completed: true });
      play('star');
      return;
    }
    play('correct');
  }

  const percent = Math.min(90, Math.max(0, Math.round((total / 240) * 90)));

  return (
    <section className="screen flight-game">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('games.shared.back')}</button>
        <button className="secondary-button" type="button" onClick={switchMode}>{mode === 'distance' ? t('games.flight.reverseMode') : t('games.flight.distanceMode')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="card game-card anim-card-enter">
        <div className="game-title-block">
          <p className="kicker">{t('games.flight.kicker')}</p>
          <h2>{t('games.flight.title')}</h2>
          <p className="subtitle">{t('games.flight.intro')}</p>
        </div>
        <GoalBanner textKey={mode === 'distance' ? 'games.flight.mission' : 'games.flight.reverseMission'} />
        <div className="workspace">
          <div className="flight-track">
            <div className={`broom${broomAnim}`} aria-hidden="true" style={{ transform: `translateX(${percent}%)` }}></div>
            <strong className="hud-value">{t('games.flight.counter', { km: formatNumber(total) })}</strong>
          </div>
          <WorkspaceCaption textKey="games.flight.trackCaption" />
        </div>
        <TaskCard>
          {mode === 'distance' ? (
            <>
              <p className="task-question">{t('games.flight.taskLine')}</p>
              <div className="chain-model game-chip-row">
                <strong>{t('games.flight.speed')}</strong>
                {SPEEDS.map((speed) => (
                  <button key={speed} className="operation-chip" type="button" aria-pressed={speed === selectedSpeed ? 'true' : 'false'} onClick={() => { setSelectedSpeed(speed); play('click'); }}>{speed}</button>
                ))}
              </div>
              <div className="chain-model game-chip-row">
                <strong>{t('games.flight.time')}</strong>
                {TIMES.map((time) => (
                  <button key={time.key} className="operation-chip" type="button" aria-pressed={time.key === selectedTime.key ? 'true' : 'false'} onClick={() => { setSelectedTime(time); play('click'); }}>{timeLabel(time.key)}</button>
                ))}
              </div>
              <div className="flight-leg-list">
                {REQUIRED.map((leg, index) => (
                  <div key={leg.textKey} className="tip-strip">
                    <span className="tip-label">{t('games.flight.legLabel', { number: String(index + 1) })}</span>
                    <p>{t(leg.textKey)}</p>
                    <button className={index === completedLegs ? 'magic-button' : 'secondary-button'} type="button" disabled={index !== completedLegs} onClick={() => flyLeg(leg, index)}>{t('games.flight.flyLeg')}</button>
                  </div>
                ))}
                <p className="subtitle">{t('games.flight.total', { total: formatNumber(total) })}</p>
              </div>
            </>
          ) : (
            <div className="task-steps">
              <p className="task-question">{t('games.flight.reverseTaskLine')}</p>
              {['reverseStep1', 'reverseStep2', 'reverseDone'].map((key, index) => (
                <div key={key} className="tip-strip">
                  <span className="tip-label">{t('games.shared.tip')} {index + 1}</span>
                  <p>{reverseStep > index ? t(`games.flight.${key}`) : t('games.shared.hint')}</p>
                </div>
              ))}
              <button className="magic-button" type="button" onClick={nextReverseStep}>{t('games.shared.next')}</button>
            </div>
          )}
          <Feedback state={feedback.state}>{t(feedback.text, feedback.vars || {})}</Feedback>
        </TaskCard>
        <TipStrip label="games.shared.tip" text="games.flight.timeTip" />
        <SceneImage src="assets/broom-flight.jpg" />
      </div>
    </section>
  );
}
