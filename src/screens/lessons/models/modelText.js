import { MMA, t } from '../../../engine.js';

export function modelText(key, vars) {
  return t(key, vars);
}

export function tokenText(token) {
  return typeof token === 'string' && token.indexOf('.') > -1 ? t(token) : String(token);
}

export function formatNumber(value) {
  return MMA.formatNumber ? MMA.formatNumber(value) : String(value);
}
