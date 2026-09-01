import { useState } from 'react';
import GoalBanner from '../../components/GoalBanner.jsx';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import ScreenHeader from '../../components/ScreenHeader.jsx';
import { t } from '../../engine.js';
import { navigate } from '../../routes.js';
import { levels } from '../../data/levels.js';
import ExerciseSet from './ExerciseSet.jsx';
import BarModel from './models/BarModel.jsx';
import ChainModel from './models/ChainModel.jsx';
import GroupTable from './models/GroupTable.jsx';
import PatternTelescope from './models/PatternTelescope.jsx';
import RateLine from './models/RateLine.jsx';
import TwoBarComparison from './models/TwoBarComparison.jsx';
import WordCards from './models/WordCards.jsx';
import './lessons.css';

function slideVisual(slide) {
  if (slide.visual === 'word-cards') {
    return <WordCards keys={['content.op.plus', 'content.op.minus', 'content.op.times', 'content.op.divide', 'content.op.compare']} />;
  }
  if (slide.visual === 'bar') {
    return <BarModel spec={{ titleKey: 'content.visual.barTitle', bars: [{ labelKey: 'content.visual.whole', segments: [{ labelKey: 'content.visual.part', value: 263 }, { labelKey: 'content.visual.unknown', value: '?' }] }] }} />;
  }
  if (slide.visual === 'two-bar') {
    return <TwoBarComparison spec={{ topLabelKey: 'content.visual.longer', bottomLabelKey: 'content.visual.shorter', differenceLabelKey: 'content.visual.difference', topValue: 38, bottomValue: 30 }} />;
  }
  if (slide.visual === 'chain') {
    return <ChainModel spec={{ startLabelKey: 'content.visual.startUnknown', endLabelKey: 'content.visual.end14', mode: slide.mode || 'forward', steps: [{ forwardKey: 'content.chain.plus3', inverseKey: 'content.chain.minus3' }, { forwardKey: 'content.chain.times2', inverseKey: 'content.chain.divide2' }] }} />;
  }
  if (slide.visual === 'rate-line') {
    return <RateLine spec={{ titleKey: 'content.visual.rateTitle', steps: [{ key: 'content.visual.rateHalf' }, { key: 'content.visual.rateTwo' }, { key: 'content.visual.rateQuarter' }] }} />;
  }
  if (slide.visual === 'group-table') {
    return <GroupTable spec={{ rows: [{ labelKey: 'content.visual.group', valueKey: 'content.visual.groupValue' }, { labelKey: 'content.visual.heads', valueKey: 'content.visual.headsValue' }, { labelKey: 'content.visual.legs', valueKey: 'content.visual.legsValue' }] }} />;
  }
  if (slide.visual === 'pattern') {
    return <PatternTelescope pattern={['🦇', '🐈‍⬛', '🦇', '🐈‍⬛']} />;
  }
  return null;
}

export default function LessonScreen({ levelId }) {
  const level = levels.find((entry) => entry.id === levelId);
  const [slideIndex, setSlideIndex] = useState(0);
  const [practiceStarted, setPracticeStarted] = useState(false);

  if (!level) {
    return (
      <section className="screen lesson-screen">
        <ScreenHeader>
          <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('core.backToMap')}</button>
          <LanguageToggle />
        </ScreenHeader>
        <div className="feedback is-try-again anim-card-enter">{t('content.ui.unsupported')}</div>
      </section>
    );
  }

  const slides = level.slides || [];
  const slide = slides[slideIndex] || {};
  const titleKey = `content.${level.id}.title`;
  const subtitleKey = `content.${level.id}.subtitle`;
  const goalKey = `content.${level.id}.goal`;

  function nextSlide() {
    if (slideIndex === slides.length - 1) {
      setPracticeStarted(true);
      return;
    }
    setSlideIndex((current) => current + 1);
  }

  return (
    <section className="screen lesson-screen">
      <ScreenHeader>
        <button className="secondary-button" type="button" data-route="map" onClick={() => navigate('map')}>{t('core.backToMap')}</button>
        <LanguageToggle />
      </ScreenHeader>
      <div className="lesson-content">
        {practiceStarted ? (
          <ExerciseSet levelId={level.id} exercises={level.exercises || []} titleKey={titleKey} subtitleKey={subtitleKey} goalKey={goalKey} />
        ) : (
          <div className="lesson-slide anim-card-enter" key={slideIndex}>
            <GoalBanner textKey={goalKey} />
            <div className="lesson-dots" aria-hidden="true">
              {slides.map((_, dotIndex) => <span className="star-row" key={dotIndex}>{dotIndex === slideIndex ? '★' : '☆'}</span>)}
            </div>
            <p className="kicker">{t('content.ui.lessonKicker')}</p>
            <h2>{t(slide.titleKey)}</h2>
            <p className="subtitle">{t(slide.bodyKey)}</p>
            {slideVisual(slide)}
            <div className="exercise-action-row">
              <button className="secondary-button" type="button" disabled={slideIndex === 0} onClick={() => setSlideIndex((current) => Math.max(0, current - 1))}>{t('content.ui.previousSlide')}</button>
              <button className="magic-button" type="button" onClick={nextSlide}>{t(slideIndex === slides.length - 1 ? 'content.ui.startExercises' : 'content.ui.nextSlide')}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
