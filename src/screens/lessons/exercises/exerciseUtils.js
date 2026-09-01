export function normalizeAnswer(value) {
  return String(value).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function numericMatches(value, answer, tolerance) {
  if (typeof answer === 'number') {
    var raw = String(value).trim();
    var cleaned = Number.isInteger(answer)
      ? raw.replace(/\s/g, '').replace(/,/g, '')
      : raw.replace(/\s/g, '').replace(',', '.');
    var parsed = Number(cleaned);
    if (isNaN(parsed)) {
      return false;
    }
    return Math.abs(parsed - answer) <= (tolerance || 0);
  }
  return normalizeAnswer(value).replace(/\s*,\s*/g, ',') === normalizeAnswer(answer).replace(/\s*,\s*/g, ',');
}

export function tokenText(token) {
  if (typeof token === 'string' && token.indexOf('.') > -1) {
    return globalThis.window && window.MMA && window.MMA.t ? window.MMA.t(token) : token;
  }
  return String(token);
}

export function pressedClass(active) {
  return active ? ' is-selected' : '';
}
