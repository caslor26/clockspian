// "Enjoying Clockspian?" — a quiet way to support Lorén Labs, for people who keep the clock
// around. Settings always has a "Support Lorén Labs" line; this is the one time it speaks up
// by itself.
//
// After four hours with the clock in view (a hidden tab doesn't count), a pill appears
// beside the gear, where "What's new" sits: never a dialog, which would hide the time on a
// screen nobody is watching. At most once a session, and never while something else is
// asking for attention: the intro, What's new, the moved note, or the open panel.
//
// Clicking through puts it away for good. Closing it rests it for 30 days, so a clock that
// is open all day doesn't ask every day. Both links go to Lorén Labs' own support page,
// which says what the money is for and holds Ko-fi's panel, the same page Binder uses.

const AFTER_MS = 4 * 60 * 60 * 1000;
const REST_MS = 30 * 24 * 60 * 60 * 1000;
const TICK_MS = 60 * 1000;
const STORE_KEY = 'clockspian.support';
const SESSION_KEY = 'clockspian.supportShown';

function readState() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function writeState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Without storage it may ask again another day. Not the end of the world.
  }
}

function shownThisSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markShownThisSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Then this page load is the session.
  }
}

function resting(state) {
  return state.done || (state.restUntil && Date.now() < state.restUntil);
}

// Something else has the floor: a dialog, the What's new or moved pill, or the panel.
function busy() {
  return document.querySelector('dialog[open]')
    || document.querySelector('#news.shown, #moved.shown')
    || document.body.classList.contains('panel-open');
}

export function initSupport() {
  const note = document.getElementById('supportNote');
  const link = document.getElementById('supportNoteLink');
  const close = document.getElementById('supportNoteClose');
  if (!note) return;

  const hide = () => note.classList.remove('shown');
  link.addEventListener('click', () => {
    writeState({ done: true });
    hide();
  });
  close.addEventListener('click', () => {
    writeState({ restUntil: Date.now() + REST_MS });
    hide();
  });

  if (resting(readState()) || shownThisSession()) return;

  // Time in view, counted in ticks while the page is visible.
  let seen = 0;
  let last = document.visibilityState === 'visible' ? Date.now() : null;
  const timer = setInterval(() => {
    const now = Date.now();
    if (last !== null) seen += now - last;
    last = document.visibilityState === 'visible' ? now : null;
    if (seen < AFTER_MS || busy()) return;
    // Another tab may have asked, or been answered, in the meantime.
    clearInterval(timer);
    if (resting(readState())) return;
    markShownThisSession();
    note.classList.add('shown');
  }, TICK_MS);

  document.addEventListener('visibilitychange', () => {
    const now = Date.now();
    if (document.visibilityState === 'visible') {
      last = now;
    } else if (last !== null) {
      seen += now - last;
      last = null;
    }
  });
}
