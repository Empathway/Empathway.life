/**
 * The shared frame's behaviour, as one small inline script so that it runs before
 * the first paint and needs no client components. The CSP build step hashes it.
 *  - Reduce movement (DESIGN.md 10.4): <html data-motion="reduce|full">. The
 *    device setting is followed, and followed again if it changes, unless the
 *    visitor chose otherwise here. Nothing is stored unless they choose.
 *  - Header (11.2): <html data-header="away"> while scrolling down.
 *  - Phone menu: fallbacks for browsers without `command` or `closedby`, and
 *    focus back to the Menu button.
 * Delegated listeners only: it never needs an element to exist when it runs.
 */
export const MOTION_KEY = 'reduce-motion'

export const shellScript = `(function () {
  var d = document, root = d.documentElement, key = '${MOTION_KEY}';
  var system = matchMedia('(prefers-reduced-motion: reduce)');
  var choice = null;
  try { choice = localStorage.getItem(key) } catch (e) {}
  function apply() {
    var reduce = choice === 'on' || (choice !== 'off' && system.matches);
    root.setAttribute('data-motion', reduce ? 'reduce' : 'full');
  }
  apply();
  if (system.addEventListener) system.addEventListener('change', apply);
  addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) { choice = e.newValue; apply() }
  });

  function menu() { return d.getElementById('site-menu') }
  var opener = null;
  d.addEventListener('click', function (e) {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest('[data-motion-switch]')) {
      var next = root.getAttribute('data-motion') !== 'reduce';
      choice = next === system.matches ? null : next ? 'on' : 'off';
      try { choice ? localStorage.setItem(key, choice) : localStorage.removeItem(key) } catch (e) {}
      apply();
      return;
    }
    var dialog = menu();
    if (!dialog) return;
    var button = e.target.closest('[commandfor="site-menu"]');
    if (button) {
      var close = button.getAttribute('command') === 'close';
      if (!close) opener = button;
      if (!('commandForElement' in HTMLButtonElement.prototype)) close ? dialog.close() : dialog.showModal();
    } else if (e.target === dialog && !('closedBy' in HTMLDialogElement.prototype)) {
      dialog.close();
    }
  }, true);
  d.addEventListener('close', function (e) {
    if (e.target === menu() && opener) setTimeout(function () { opener.focus() });
  }, true);
  addEventListener('pagehide', function () { var dialog = menu(); if (dialog && dialog.open) dialog.close() });

  var last = 0;
  addEventListener('scroll', function () {
    var y = Math.max(0, scrollY);
    if (y < 96) root.removeAttribute('data-header');
    else if (y > last + 4) root.setAttribute('data-header', 'away');
    else if (y < last - 4) root.removeAttribute('data-header');
    else return;
    last = y;
  }, { passive: true });
})()`
