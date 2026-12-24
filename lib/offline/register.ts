/**
 * Turns the service worker on, as an inline script (the CSP build step hashes
 * it). Registration waits for `load`, so it never delays the first paint or
 * "Get help now". It asks for fresh /help and /offline copies when a page is
 * opened or brought back, when the network returns, and hourly. Never on /chat:
 * no request is made while someone is writing there.
 */
export const registerScript = `(function () {
  var sw = navigator.serviceWorker;
  if (!sw || location.pathname.indexOf('/chat') === 0) return;
  function ask() { if (sw.controller) sw.controller.postMessage('freshen') }
  addEventListener('load', function () {
    sw.register('/sw.js').catch(function () {});
    ask();
  });
  addEventListener('online', ask);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ask() });
  setInterval(ask, 3600000);
})()`
