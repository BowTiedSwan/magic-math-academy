import { createElement, useEffect, useRef, useState } from 'react';
import Feedback from '../../components/Feedback.jsx';
import GoalBanner from '../../components/GoalBanner.jsx';
import StarRow from '../../components/StarRow.jsx';
import TipStrip from '../../components/TipStrip.jsx';
import WorkspaceCaption from '../../components/WorkspaceCaption.jsx';
import { MMA, t } from '../../engine.js';
import { navigate } from '../../routes.js';
import { play } from '../../sounds.js';
import BarBuilder from './exercises/BarBuilder.jsx';
import MatchPairs from './exercises/MatchPairs.jsx';
import NumericExercise from './exercises/NumericExercise.jsx';
import OrderOperations from './exercises/OrderOperations.jsx';
import PatternExercise from './exercises/PatternExercise.jsx';
import TranslateMCQ from './exercises/TranslateMCQ.jsx';
import ModelRenderer from './models/ModelRenderer.jsx';

const exerciseComponents = {
  'translate-mcq': TranslateMCQ,
  numeric: NumericExercise,
  'bar-builder': BarBuilder,
  'order-operations': OrderOperations,
  'match-pairs': MatchPairs,
  pattern: PatternExercise
};

function starsFor(result) {
  const wrong = Math.max(0, result.attempts - result.correctFirstTry);
  return result.total > 0 && result.correctFirstTry >= result.total ? 3 : wrong <= 2 ? 2 : 1;
}

function initialResult(total) {
  return { total, correct: 0, correctFirstTry: 0, attempts: 0, hintsUsed: 0 };
}

export default function ExerciseSet({ levelId, exercises, titleKey, subtitleKey, goalKey }) {
  const items = exercises || [];
  const [index, setIndex] = useState(0);
  const [itemAttempts, setItemAttempts] = useState(0);
  const [shownHints, setShownHints] = useState(0);
  const [modelShown, setModelShown] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showMeAdded, setShowMeAdded] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(null);
  const [cardAnimation, setCardAnimation] = useState('anim-card-enter');
  const [feedbackAnimation, setFeedbackAnimation] = useState('');
  const [resultSnapshot, setResultSnapshot] = useState(() => initialResult(items.length));
  const [completedStars, setCompletedStars] = useState(null);
  const resultRef = useRef(initialResult(items.length));
  const checkerRef = useRef(null);
  const completedRef = useRef(false);
  const item = items[index];
  const ExerciseComponent = item ? exerciseComponents[item.type] : null;
  const answeredCorrectly = feedback && feedback.state === 'correct';
  const walkthroughSteps = item ? (item.hints || []).concat('content.ui.walkthroughFinish') : [];

  useEffect(() => {
    if (checkerRef.current && typeof checkerRef.current.focus === 'function') {
      checkerRef.current.focus();
    }
  }, [index]);

  function restartAnimation(name, setter) {
    setter('');
    window.requestAnimationFrame(() => setter(name));
  }

  function addHint() {
    if (!item) return;
    const hints = item.hints || [];
    if (shownHints < hints.length) {
      setShownHints((current) => current + 1);
      resultRef.current = { ...resultRef.current, hintsUsed: resultRef.current.hintsUsed + 1 };
      setResultSnapshot(resultRef.current);
    }
  }

  function resetItem(nextIndex) {
    setIndex(nextIndex);
    setItemAttempts(0);
    setShownHints(0);
    setModelShown(false);
    setFeedback(null);
    setShowMeAdded(false);
    setWalkthroughStep(null);
    setFeedbackAnimation('');
    restartAnimation('anim-card-enter', setCardAnimation);
  }

  function finishSet() {
    if (completedRef.current) return;
    completedRef.current = true;
    const stars = starsFor(resultRef.current);
    MMA.state.completeLevel(levelId, resultRef.current);
    play('star');
    setCompletedStars(stars);
    restartAnimation('anim-card-enter', setCardAnimation);
  }

  function continueToNext() {
    const nextIndex = index + 1;
    if (nextIndex >= items.length) {
      finishSet();
      return;
    }
    resetItem(nextIndex);
  }

  function checkAnswer() {
    if (!item || !checkerRef.current || answeredCorrectly) return;
    const ok = checkerRef.current.check();
    const nextAttempts = itemAttempts + 1;
    setItemAttempts(nextAttempts);
    resultRef.current = { ...resultRef.current, attempts: resultRef.current.attempts + 1 };

    if (ok) {
      resultRef.current = {
        ...resultRef.current,
        correct: resultRef.current.correct + 1,
        correctFirstTry: nextAttempts === 1 ? resultRef.current.correctFirstTry + 1 : resultRef.current.correctFirstTry
      };
      setResultSnapshot(resultRef.current);
      setFeedback({ state: 'correct', textKey: 'content.ui.correctFeedback' });
      play('correct');
      restartAnimation('anim-correct-spark', setFeedbackAnimation);
      return;
    }

    setResultSnapshot(resultRef.current);
    setFeedback({ state: 'try-again', textKey: nextAttempts === 1 ? 'content.ui.wrongFirst' : 'content.ui.wrongAgain' });
    setModelShown(true);
    play('wrong');
    restartAnimation('anim-gentle-shake', setCardAnimation);
    if (nextAttempts === 2) {
      addHint();
    } else if (nextAttempts >= 3 && !showMeAdded) {
      setShowMeAdded(true);
    }
  }

  function beginWalkthrough() {
    setWalkthroughStep(0);
  }

  function nextWalkthroughStep() {
    if (walkthroughStep === null) return;
    setWalkthroughStep((current) => current + 1);
  }

  if (completedStars !== null) {
    return (
      <div className={`exercise-card ${cardAnimation}`}>
        <p className="kicker">{t('content.ui.setCompleteKicker')}</p>
        <h2>{t('content.ui.setCompleteTitle')}</h2>
        <p className="subtitle">{t('content.ui.setCompleteBody', { correct: resultSnapshot.correct, total: resultSnapshot.total })}</p>
        <StarRow count={completedStars} />
        <p className="muted">{t('content.ui.starsEarned', { stars: completedStars })}</p>
        <button className="magic-button" type="button" data-route="map" onClick={() => navigate('map')}>
          {t('core.backToMap')}
        </button>
      </div>
    );
  }

  if (!item || !ExerciseComponent) {
    return <Feedback state="try-again">{t('content.ui.unsupported')}</Feedback>;
  }

  const walkthroughComplete = walkthroughStep !== null && walkthroughStep >= walkthroughSteps.length;

  return (
    <div className={`exercise-card ${cardAnimation}`}>
      {titleKey ? <div className="title-block"><h2>{t(titleKey)}</h2>{subtitleKey ? <p className="subtitle">{t(subtitleKey)}</p> : null}</div> : null}
      {goalKey ? <GoalBanner textKey={goalKey} /> : null}
      {modelShown ? <div className="workspace"><ModelRenderer item={item} /><WorkspaceCaption textKey="content.ui.workspaceCaption" /></div> : null}
      <div className="task-card">
        <p className="kicker">{t('content.ui.exerciseProgress', { current: index + 1, total: items.length })}</p>
        <p className="task-question">{t(item.promptKey)}</p>
        {createElement(ExerciseComponent, { key: item.id, ref: checkerRef, item, disabled: answeredCorrectly })}
        <TipStrip label="games.shared.tip" text="content.ui.hintsAlways" />
        {shownHints > 0 ? (
          <div className="tip-strip">
            <span className="tip-label">{t('games.shared.tip')}</span>
            <div className="exercise-stack">
              {(item.hints || []).slice(0, shownHints).map((hintKey, hintIndex) => (
                <p className="muted" key={hintKey}>{`${t('content.ui.hintNumber', { number: hintIndex + 1 })} ${t(hintKey)}`}</p>
              ))}
            </div>
          </div>
        ) : null}
        {feedback ? <Feedback state={feedback.state}><span className={feedbackAnimation}>{t(feedback.textKey)}</span></Feedback> : null}
        {showMeAdded && walkthroughStep === null ? (
          <button className="magic-button" type="button" onClick={beginWalkthrough}>{t('content.ui.showMeButton')}</button>
        ) : null}
        {walkthroughStep !== null ? (
          <div className="walkthrough-box">
            <ModelRenderer item={item} />
            {!walkthroughComplete ? <p className="subtitle">{t(walkthroughSteps[walkthroughStep])}</p> : null}
            {!walkthroughComplete ? (
              <button className="secondary-button" type="button" onClick={nextWalkthroughStep}>{t('content.ui.nextStep')}</button>
            ) : (
              <button className="magic-button" type="button" onClick={continueToNext}>{t('content.ui.continueButton')}</button>
            )}
          </div>
        ) : null}
        <div className="exercise-action-row">
          <button className="secondary-button" type="button" disabled={answeredCorrectly} onClick={addHint}>{t('content.ui.hintButton')}</button>
          <button className="magic-button" type="button" disabled={answeredCorrectly} onClick={checkAnswer}>{t('content.ui.checkButton')}</button>
          {answeredCorrectly ? <button className="magic-button" type="button" onClick={continueToNext}>{t('content.ui.continueButton')}</button> : null}
        </div>
      </div>
    </div>
  );
}
