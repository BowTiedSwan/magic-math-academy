let ctx = null;
let allowed = false;

function ensure() {
  if (!allowed) return null;
  if (ctx) return ctx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  try { ctx = new Ctor(); return ctx; } catch (e) { return null; }
}

export function unlockAudio() {
  allowed = true;
  ensure();
}

const soundMap = {
  click: [420, 0.045],
  correct: [660, 0.08],
  wrong: [180, 0.09],
  star: [820, 0.07],
  unlock: [540, 0.11]
};

export function play(soundName) {
  const sound = soundMap[soundName] || soundMap.click;
  const audio = ensure();
  if (!audio) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = sound[0];
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + sound[1]);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(audio.currentTime);
    oscillator.stop(audio.currentTime + sound[1] + 0.02);
  } catch (e) { return; }
}
