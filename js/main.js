import { initSettings, isWeatherShown, onWeatherShownChange } from './settings.js';
import { initClock } from './clock.js';
import { initCalendar } from './calendar.js';
import { initCountdown } from './countdown.js';
import { initInsane } from './insane.js';
import { initWeather } from './weather.js';
import { startLocation } from './location.js';
import { isFirstVisit, openAbout } from './about.js';
import { initWhatsNew } from './whatsnew.js';
import { watchForUpdates } from './updates.js';
import { playSplash } from './splash.js';
import { initApp } from './app.js';
import { initFit } from './fit.js';
import { initZen } from './zen.js';
import { initWarp } from './warp.js';
import { initMoved, openMoved } from './moved.js';
import { initSupport } from './support.js';

const firstVisit = isFirstVisit();

// Settings first — it writes the theme custom properties, so everything that
// follows renders in the right accent and scale on the first frame.
initSettings();
initFit();
initClock();
initCalendar();
initZen();
initWarp();
initCountdown();
initInsane();
initWeather();
initWhatsNew(firstVisit);
watchForUpdates();
initApp();
const moved = initMoved();
initSupport();

// The theme is painted, so the mark can draw in its colours.
const splashDone = playSplash();

// On a first visit the intro follows the splash, and explains the location prompt, so the
// browser asks once it is closed rather than on top of it. On the old address the
// "We've moved" note takes the intro's place, every visit (js/moved.js).
let introDone = Promise.resolve();
if (moved) introDone = splashDone.then(openMoved);
else if (firstVisit) introDone = splashDone.then(openAbout);

// Last: the clock (and the remembered place's weather, if any) has already painted by the
// time the browser gets to ask, so the prompt never holds the screen hostage. With the
// weather hidden there is nothing to locate for, so the asking waits until it returns.
introDone.then(() => {
  if (isWeatherShown()) startLocation();
});
onWeatherShownChange((shown) => {
  if (shown) startLocation();
});
