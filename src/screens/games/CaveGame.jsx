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

const ANIMALS = [
  { id: 'raven-1', type: 'ravens', labelKey: 'games.cave.raven', mark: '🐦‍⬛' },
  { id: 'raven-2', type: 'ravens', labelKey: 'games.cave.raven', mark: '🐦‍⬛' },
  { id: 'cat-1', type: 'cats', labelKey: 'games.cave.cat', mark: '🐈' },
  { id: 'cat-2', type: 'cats', labelKey: 'games.cave.cat', mark: '🐈' },
  { id: 'cat-3', type: 'cats', labelKey: 'games.cave.cat', mark: '🐈' }
];

function GroupModel() {
  return (
    <div className="bar-model game-bar-stack anim-badge-pop">
      <h3>{t('games.cave.groupUnit')}</h3>
      <div className="game-bar-row">
        <span className="muted">{t('games.cave.heads')}</span>
        <div className="game-bar-strip">
          <span className="game-bar-segment" style={{ flex: 2 }}>{t('games.cave.ravens')} 2</span>
          <span className="game-bar-segment" style={{ flex: 3 }}>{t('games.cave.cats')} 3</span>
        </div>
      </div>
      <div className="game-bar-row">
        <span className="muted">{t('games.cave.legs')}</span>
        <div className="game-bar-strip">
          <span className="game-bar-segment" style={{ flex: 4 }}>{t('games.cave.ravens')} 4</span>
          <span className="game-bar-segment" style={{ flex: 12 }}>{t('games.cave.cats')} 12</span>
        </div>
      </div>
      <div className="task-steps">
        <p className="task-question">{t('games.cave.groupTask')}</p>
        <TipStrip label="games.shared.example" text="games.cave.groupFormula" />
        <TipStrip label="games.shared.tip" text="games.cave.headCheck" />
        <TipStrip label="games.shared.tip" text="games.cave.legCheck" />
        <p className="subtitle">{t('games.cave.bothAgree')}</p>
        <p className="hud-value">{t('games.cave.answer')}</p>
      </div>
    </div>
  );
}

export default function CaveGame() {
  const MMA = useMMA();
  const [used, setUsed] = useState({});
  const [counts, setCounts] = useState({ ravens: 0, cats: 0 });
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState({ state: null, text: 'games.cave.tally' });

  function formatNumber(value) {
    return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
  }

  const heads = counts.ravens + counts.cats;
  const legs = counts.ravens * 2 + counts.cats * 4;
  const ready = counts.ravens === 2 && counts.cats === 3;

  function addAnimal(animal) {
    if (used[animal.id]) return;
    const nextCounts = { ...counts, [animal.type]: counts[animal.type] + 1 };
    setUsed({ ...used, [animal.id]: true });
    setCounts(nextCounts);
    play('click');
    if (nextCounts.ravens === 2 && nextCounts.cats === 3) {
      setFeedback({ state: 'correct', text: 'games.cave.phase1Done' });
    }
  }

  function revealGroups() {
    if (!ready) {
      setFeedback({ state: 'try-again', text: 'games.shared.tryAgain' });
      play('wrong');
      return;
    }
    setRevealed(true);
    setFeedback({ state: 'correct', text: 'games.cave.bothAgree' });
    play('unlock');
  }

  function collectStar() {
    if (!revealed) {
      setFeedback({ state: 'try-again', text: 'games.shared.tryAgain' });
      play('wrong');
      return;
    }
    MMA.state.completeGame('cave', { stars: 3, completed: true });
    setFeedback({ state: 'correct', text: 'games.cave.completed' });
    play('star');
  }

  const rows = [
    { key: 'games.cave.ravens', heads: counts.ravens, legs: counts.ravens * 2 },
    { key: 'games.cave.cats', heads: counts.cats, legs: counts.cats * 4 },
    { key: 'games.cave.total', heads, legs }
  ];

  return (
    <section className="screen cave-game">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('games.shared.back')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="card game-card anim-card-enter">
        <div className="game-title-block">
          <p className="kicker">{t('games.cave.kicker')}</p>
          <h2>{t('games.cave.title')}</h2>
          <p className="subtitle">{t('games.cave.intro')}</p>
        </div>
        <GoalBanner textKey="games.cave.mission" />
        <div className="workspace">
          <table className="cave-table">
            <caption>{t('games.cave.tableTitle')}</caption>
            <thead>
              <tr>
                <th>{t('games.cave.tableTitle')}</th>
                <th>{t('games.cave.heads')}</th>
                <th>{t('games.cave.legs')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>{t(row.key)}</td>
                  <td>{formatNumber(row.heads)}</td>
                  <td>{formatNumber(row.legs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <WorkspaceCaption textKey="games.cave.tableCaption" />
        </div>
        <TaskCard>
          <p className="task-question">{t('games.cave.taskLine')}</p>
          <div className="chain-model game-chip-row">
            {ANIMALS.map((animal) => (
              <button key={animal.id} className="operation-chip" type="button" disabled={!!used[animal.id]} aria-label={t(animal.labelKey)} onClick={() => addAnimal(animal)}>
                {animal.mark} {t(animal.labelKey)}
              </button>
            ))}
          </div>
          <div className="screen-actions">
            <button className="magic-button" type="button" disabled={!ready} onClick={revealGroups}>{t('games.cave.reveal')}</button>
            <button className="magic-button" type="button" onClick={collectStar}>{t('games.shared.complete')}</button>
          </div>
          {revealed ? <GroupModel /> : null}
          <Feedback state={feedback.state}>{t(feedback.text)}</Feedback>
        </TaskCard>
        <TipStrip label="games.shared.tip" text="games.cave.guardrail" />
        <SceneImage src="assets/cave.jpg" />
      </div>
    </section>
  );
}
