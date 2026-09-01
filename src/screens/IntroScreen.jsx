import LanguageToggle from '../components/LanguageToggle.jsx';
import { t } from '../engine.js';
import { navigate } from '../routes.js';

export default function IntroScreen() {
  return (
    <section className="screen intro-screen">
      <div className="screen-actions">
        <span></span>
        <LanguageToggle />
      </div>
      <div className="card intro-card anim-card-enter">
        <img className="intro-mascot" src="assets/witch-mascot.jpg" alt="" aria-hidden="true" />
        <div className="intro-art" aria-hidden="true">
          <div className="witch-hat"></div>
          <div className="broom-art"></div>
        </div>
        <p className="kicker">{t('core.introKicker')}</p>
        <h1 className="magic-title">{t('core.appTitle')}</h1>
        <p className="subtitle">{t('core.appSubtitle')}</p>
        <button className="magic-button" type="button" data-route="map" onClick={() => navigate('map')}>
          {t('core.introStart')}
        </button>
      </div>
    </section>
  );
}
