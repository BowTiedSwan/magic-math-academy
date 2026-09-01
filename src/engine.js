// Bridge: boots the verified vanilla engine (unchanged) and exposes it to React.
import { useSyncExternalStore, useCallback } from 'react';
import '../legacy/engine/mma-core.js';
import '../legacy/engine/i18n.js';
import '../legacy/engine/state.js';
import '../legacy/engine/i18n-content.js';
import '../legacy/engine/i18n-games.js';
import '../legacy/ui/i18n-vocab.js';
import '../legacy/engine/vocab-data.js';
import './meta.js';
import '../legacy/engine/vocab-legacy.js';

export const MMA = window.MMA;

let version = 0;
const listeners = new Set();

export function getVersion() {
  return version;
}

export function onStateChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function emitStateChange() {
  version += 1;
  listeners.forEach(function (cb) { cb(); });
}

if (!MMA.state.__mmaWrapped) {
MMA.state.__mmaWrapped = true;
['completeLevel', 'completeGame', 'completeBossProblem', 'save', 'reset', 'setLanguage'].forEach(function (name) {
  const original = MMA.state[name];
  if (typeof original === 'function') {
    MMA.state[name] = function (...args) {
      const result = original.apply(this, args);
      emitStateChange();
      return result;
    };
  }
});
}

if (MMA.users && !MMA.users.__mmaWrapped) {
  MMA.users.__mmaWrapped = true;
  ['setActive', 'create', 'remove', 'rename'].forEach(function (name) {
    const original = MMA.users[name];
    if (typeof original === 'function') {
      MMA.users[name] = function (...args) {
        const result = original.apply(this, args);
        emitStateChange();
        return result;
      };
    }
  });
}

export function useMMA() {
  const subscribe = useCallback(function (cb) {
    const offState = onStateChange(cb);
    const offLang = MMA.onLanguageChange(cb);
    const offUsers = MMA.users ? MMA.users.onUsersChange(cb) : function () {};
    return function () { offState(); offLang(); offUsers(); };
  }, []);
  useSyncExternalStore(subscribe, getVersion, getVersion);
  return MMA;
}

export function t(key, vars) {
  return MMA.t(key, vars);
}

export function getLanguage() {
  return MMA.getLanguage();
}

export function setLanguage(lang) {
  MMA.setLanguage(lang);
}

export function activeUser() {
  return MMA.users && MMA.users.activeId() ? MMA.users.list().find(function (u) { return u.id === MMA.users.activeId(); }) || null : null;
}
