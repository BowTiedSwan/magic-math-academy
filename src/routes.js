import { useEffect, useState } from 'react';

function normalize(hash) {
  const raw = (hash || '').replace(/^#/, '');
  return raw || 'intro';
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => normalize(window.location.hash));
  useEffect(function () {
    function onHash() { setRoute(normalize(window.location.hash)); }
    window.addEventListener('hashchange', onHash);
    return function () { window.removeEventListener('hashchange', onHash); };
  }, []);
  return route;
}

export function navigate(route) {
  window.location.hash = route;
}
