/**
 * Decides, before the page is first painted, whether to show the intro: once per
 * visit, only on arriving at the top, never with reduced motion (DESIGN.md 12.1).
 * The one thing kept is "seen", in sessionStorage, which ends with the visit. If
 * it cannot be kept there is no intro, rather than one on every load.
 *
 * Any tap, key, wheel, swipe or scroll ends it at once. The script marks <html>:
 * data-intro="on|skip" while the page covers, data-arrived while pieces settle.
 */
export const INTRO_KEY = 'intro-seen'
export const INTRO_MS = 3200

export const introScript = `(function () {
  var d = document, root = d.documentElement, key = '${INTRO_KEY}';
  if (root.getAttribute('data-motion') !== 'full' || location.hash || scrollY > 0) return;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch (e) { return }

  var events = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'], over = false, lift, end;
  var options = { capture: true, passive: true };
  function arrive() {
    root.setAttribute('data-arrived', '');
    setTimeout(function () { root.removeAttribute('data-arrived') }, 1700);
  }
  function finish(skipped) {
    if (over) return;
    over = true;
    events.forEach(function (name) { removeEventListener(name, skip, options) });
    watch.disconnect();
    clearTimeout(lift);
    clearTimeout(end);
    if (!skipped) return root.removeAttribute('data-intro');
    arrive();
    // Still there, unseen, for a moment: a tap that skips must not also press what is under it.
    root.setAttribute('data-intro', 'skip');
    setTimeout(function () { root.removeAttribute('data-intro') }, 450);
  }
  function skip() { finish(true) }

  root.setAttribute('data-intro', 'on');
  // Kept: the underline on the heading waits for the pieces to settle (styles/home.css).
  root.setAttribute('data-introduced', '');
  events.forEach(function (name) { addEventListener(name, skip, options) });
  var watch = new MutationObserver(function () {
    if (root.getAttribute('data-motion') === 'reduce') { over = false; finish(false) }
  });
  watch.observe(root, { attributeFilter: ['data-motion'] });
  lift = setTimeout(arrive, 2300);
  end = setTimeout(function () { finish(false) }, ${INTRO_MS});
})()`
