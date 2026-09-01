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

import { useEffect, useMemo, useRef, useState } from 'react';

function buildForwardOps() {
  return [
    ...Array.from({ length: 4 }, () => ({ kind: 'sub', value: 20, labelKey: 'games.potion.chip.minus20' })),
    ...Array.from({ length: 2 }, () => ({ kind: 'div', value: 2, labelKey: 'games.potion.chip.divide2' })),
    ...Array.from({ length: 3 }, () => ({ kind: 'add', value: 3, labelKey: 'games.potion.chip.plus3' }))
  ];
}

function buildUndoOps() {
  return [
    ...Array.from({ length: 3 }, () => ({ kind: 'sub', value: 3, labelKey: 'games.potion.chip.minus3', explainKey: 'games.potion.explain.minus3' })),
    ...Array.from({ length: 2 }, () => ({ kind: 'mul', value: 2, labelKey: 'games.potion.chip.times2', explainKey: 'games.potion.explain.times2' })),
    ...Array.from({ length: 4 }, () => ({ kind: 'add', value: 20, labelKey: 'games.potion.chip.plus20', explainKey: 'games.potion.explain.plus20' }))
  ];
}

function applyOp(value, op) {
  if (op.kind === 'add') return value + op.value;
  if (op.kind === 'sub') return value - op.value;
  if (op.kind === 'mul') return value * op.value;
  return value / op.value;
}

function parseNumber(value) {
  return Number(String(value || '').replace(/\s/g, '').replace(',', '.'));
}

function makeChainSteps() {
  const forward = buildForwardOps();
  const undo = buildUndoOps();
  return forward.map((op, index) => ({
    forwardKey: op.labelKey,
    inverseKey: undo[undo.length - 1 - index] ? undo[undo.length - 1 - index].labelKey : op.labelKey
  }));
}

function ChainModel({ mode }) {
  const steps = makeChainSteps();
  const backward = mode === 'undo';
  const displaySteps = backward ? steps.slice().reverse() : steps;
  const nodes = [
    { type: 'node', key: 'start', labelKey: backward ? 'games.potion.knownEnd' : 'games.potion.mysteryStart', markerKey: backward ? 'games.potion.endMarker' : 'games.potion.startMarker' },
    ...displaySteps.flatMap((step, index) => [
      { type: 'arrow', key: `arrow-${index}`, label: backward ? '←' : '→' },
      { type: 'op', key: `op-${index}`, labelKey: backward ? step.inverseKey : step.forwardKey }
    ]),
    { type: 'arrow', key: 'end-arrow', label: backward ? '←' : '→' },
    { type: 'node', key: 'end', labelKey: backward ? 'games.potion.mysteryStart' : 'games.potion.knownEnd', markerKey: backward ? 'games.potion.startMarker' : 'games.potion.endMarker' }
  ];

  return (
    <div className="chain-model">
      {nodes.map((node) => {
        if (node.type === 'arrow') return <span key={node.key} className="game-chain-arrow">{node.label}</span>;
        return (
          <strong key={node.key} className={`operation-chip game-chain-node${node.markerKey ? ' has-marker' : ''}`}>
            <span>{t(node.labelKey)}</span>
            {node.markerKey ? <span className="chain-marker">{t(node.markerKey)}</span> : null}
          </strong>
        );
      })}
    </div>
  );
}

export default function PotionGame() {
  const MMA = useMMA();
  const timersRef = useRef([]);
  const [mode, setMode] = useState('undo');
  const [current, setCurrent] = useState(18);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState({ state: null, text: 'games.potion.undoGoal' });
  const [machineAnim, setMachineAnim] = useState('');
  const activeOps = useMemo(() => (mode === 'forward' ? buildForwardOps() : buildUndoOps()), [mode]);

  function formatNumber(value) {
    return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
  }

  function stopTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  function animateMachine(name) {
    setMachineAnim('');
    window.requestAnimationFrame(() => setMachineAnim(` anim-${name}`));
  }

  function reset(nextMode = mode) {
    stopTimers();
    setCurrent(nextMode === 'forward' ? 116 : 18);
    setIndex(0);
    setAnswer('');
    setCompleted(false);
    setFeedback({ state: null, text: nextMode === 'forward' ? 'games.potion.forwardGoal' : 'games.potion.undoGoal' });
    animateMachine('cauldron-glow');
  }

  useEffect(() => () => stopTimers(), []);

  function finishIfReady(nextIndex, nextCurrent) {
    if (mode === 'forward' && nextIndex >= activeOps.length) {
      setCompleted(true);
      setFeedback({ state: 'correct', text: 'games.potion.forwardDone' });
    }
    if (mode === 'undo' && nextIndex >= activeOps.length) {
      setAnswer(String(nextCurrent));
      setFeedback({ state: 'correct', text: 'games.potion.wellDone' });
    }
  }

  function tapChip(op, opIndex) {
    if (opIndex !== index || completed) return;
    const nextCurrent = applyOp(current, op);
    const nextIndex = index + 1;
    setCurrent(nextCurrent);
    setIndex(nextIndex);
    play('click');
    animateMachine('cauldron-glow');
    finishIfReady(nextIndex, nextCurrent);
  }

  function showMe() {
    stopTimers();
    const startValue = mode === 'forward' ? 116 : 18;
    let running = startValue;
    setCurrent(startValue);
    setIndex(0);
    setAnswer('');
    setCompleted(false);
    setFeedback({ state: null, text: 'games.potion.walkStart' });
    activeOps.forEach((op, stepIndex) => {
      const timeout = window.setTimeout(() => {
        const before = running;
        running = applyOp(running, op);
        setCurrent(running);
        setIndex(stepIndex + 1);
        setFeedback({
          state: null,
          text: 'games.potion.walkStep',
          vars: { before: formatNumber(before), op: t(op.labelKey), after: formatNumber(running) },
          suffix: op.explainKey ? t(op.explainKey) : ''
        });
        play('click');
        animateMachine('cauldron-glow');
        if (stepIndex + 1 >= activeOps.length) finishIfReady(stepIndex + 1, running);
      }, 480 * (stepIndex + 1));
      timersRef.current.push(timeout);
    });
  }

  function switchMode() {
    const nextMode = mode === 'forward' ? 'undo' : 'forward';
    setMode(nextMode);
    reset(nextMode);
  }

  function checkAnswer() {
    if (parseNumber(answer) === 116) {
      setFeedback({ state: 'correct', text: 'games.potion.wellDone' });
      MMA.state.completeGame('potion', { stars: 3, completed: true });
      play('star');
      animateMachine('float-star');
      return;
    }
    setFeedback({ state: 'try-again', text: 'games.shared.tryAgain' });
    play('wrong');
  }

  const feedbackText = t(feedback.text, feedback.vars || {}) + (feedback.suffix ? ` ${feedback.suffix}` : '');

  return (
    <section className="screen potion-game">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('games.shared.back')}</button>
        <button className="secondary-button" type="button" onClick={switchMode}>{mode === 'forward' ? t('games.potion.undo') : t('games.potion.forward')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="card game-card anim-card-enter">
        <div className="game-title-block">
          <p className="kicker">{t('games.potion.kicker')}</p>
          <div className="game-mode-title">
            <h2>{t('games.potion.title')}</h2>
            <span className="operation-chip">{mode === 'forward' ? t('games.potion.forward') : t('games.potion.undo')}</span>
          </div>
          <p className="subtitle">{t('games.potion.intro')}</p>
        </div>
        <GoalBanner textKey={mode === 'undo' ? 'games.potion.mission' : 'games.potion.forwardMission'} />
        <div className="game-workspace-grid">
          <div className="workspace">
            <ChainModel mode={mode} />
            <p className="arrow-caption">{t('games.potion.arrowCaption')}</p>
            <WorkspaceCaption textKey="games.potion.mapCaption" />
          </div>
          <div className="workspace">
            <div className={`potion-machine${machineAnim}`}>
              <p className="kicker">{mode === 'forward' ? t('games.potion.forward') : t('games.potion.undo')}</p>
              <h3>{t('games.potion.currentAge', { age: formatNumber(current) })}</h3>
              <div className="hud-row">
                <strong className="hud-value">{formatNumber(current)}</strong>
                <span className="star-row" aria-hidden="true">○ ○ ○</span>
              </div>
            </div>
            <WorkspaceCaption textKey="games.potion.machineCaption" />
          </div>
        </div>
        <TaskCard>
          <p className="task-question">{t('games.potion.revealQuestion')}</p>
          <ol className="task-steps">
            <li>{t(mode === 'undo' ? 'games.potion.taskStep1' : 'games.potion.forwardTaskStep1')}</li>
            <li>{t('games.potion.taskStep2')}</li>
          </ol>
          <div className={`chain-model potion-chip-row${mode === 'undo' ? ' is-undo' : ''}`}>
            {activeOps.map((op, opIndex) => (
              <button key={`${op.labelKey}-${opIndex}`} className={`operation-chip${opIndex < index ? ' is-complete' : ''}`} type="button" disabled={opIndex !== index || completed} onClick={() => tapChip(op, opIndex)}>
                {t(op.labelKey)}
              </button>
            ))}
          </div>
          <label className="field-stack">
            <span className="muted">{t('games.potion.revealLabel')}</span>
            <input type="text" inputMode="decimal" aria-label={t('games.potion.revealLabel')} value={answer} onChange={(event) => setAnswer(event.target.value)} />
          </label>
          <button className="magic-button" type="button" onClick={checkAnswer}>{t('boss.check')}</button>
          <Feedback state={feedback.state}>{feedbackText}</Feedback>
        </TaskCard>
        <div className="screen-actions">
          <button className="secondary-button" type="button" onClick={showMe}>{t('games.shared.showMe')}</button>
          <button className="secondary-button" type="button" onClick={() => reset()}>{t('games.shared.reset')}</button>
        </div>
        <TipStrip label="games.shared.example" text="games.potion.cleanPreset" />
        <SceneImage src="assets/cauldron.jpg" />
        {mode === 'forward' ? <TipStrip label="games.shared.tip" text="games.potion.forwardGoal" /> : null}
      </div>
    </section>
  );
}
