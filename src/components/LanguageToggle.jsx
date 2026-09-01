import { getLanguage, setLanguage, t } from '../engine.js';

export default function LanguageToggle() {
  function handleClick() {
    setLanguage(getLanguage() === 'en' ? 'bg' : 'en');
  }

  return (
    <button className="lang-toggle" type="button" aria-label={t('core.toggleLanguage')} onClick={handleClick}>
      {t('core.toggleLanguage')}
    </button>
  );
}
