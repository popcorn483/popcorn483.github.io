/* Served as /bw-move.js on butlers-web.co.uk (the GitHub copy of that file is the redirect script; it never runs here).
   Shows a one-time banner to someone who used to have this site installed from the old github.io address, offering to
   install it from this address instead. Shown once per site; "Not now" or installing it makes it go away for good. */
(function () {
  'use strict';
  if (window.top !== window.self) return;
  var seg = location.pathname.split('/')[1] || '', WAS = '__bw_was_installed:' + seg, DONE = '__bw_install_done:' + seg, ls;
  try { ls = window.localStorage; if (!seg || ls.getItem(WAS) !== '1' || ls.getItem(DONE)) return; } catch (e) { return; }
  var deferred = null, bar = null;
  // Already running as an installed app from this address: nothing to offer.
  try { if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) { ls.setItem(DONE, 'installed'); return; } } catch (e) {}
  function done() { try { ls.setItem(DONE, new Date().toISOString()); } catch (e) {} if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }
  function show(how) {
    if (bar || !document.body) return;
    if (!document.querySelector('link[rel~="manifest"]')) return;            // not an installable page
    bar = document.createElement('div');
    bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'This app has moved');
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483000;background:#0f1530;color:#fff;border:1px solid #3b4a7a;border-radius:10px;padding:10px 12px;font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.45);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center';
    var msg = document.createElement('div'); msg.style.cssText = 'flex:1 1 220px;min-width:0';
    msg.textContent = how === 'ios'
      ? 'This app has moved to butlers-web.co.uk. To keep it full screen, tap Share, then "Add to Home Screen", and remove the old icon.'
      : how === 'menu'
      ? 'This app has moved to butlers-web.co.uk. To keep it full screen, open this page in your browser, choose "Install" or "Add to Home screen" from the menu, and remove the old icon.'
      : 'This app has moved to butlers-web.co.uk. Install the new version to keep it full screen, then remove the old icon.';
    bar.appendChild(msg);
    function btn(label, primary, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'font:inherit;font-weight:600;padding:8px 14px;border-radius:8px;cursor:pointer;border:1px solid ' + (primary ? '#f2c230;background:#f2c230;color:#0f1530' : '#6b78a8;background:transparent;color:#fff');
      b.addEventListener('click', fn); bar.appendChild(b); return b;
    }
    if (how === 'prompt') btn('Install', true, function () {
      if (!deferred) return done();
      var d = deferred; deferred = null;
      try { d.prompt(); (d.userChoice || Promise.resolve()).then(function (c) { if (c && c.outcome === 'accepted') done(); }); } catch (e) { done(); }
    });
    btn(how === 'prompt' ? 'Not now' : 'OK', false, done);
    document.body.appendChild(bar);
  }
  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; ready(function () { if (bar && bar.parentNode) { bar.parentNode.removeChild(bar); bar = null; } show('prompt'); }); });
  window.addEventListener('appinstalled', done);
  // iPhone and iPad have no install prompt: show the instructions instead, unless already opened from the Home Screen here.
  var ua = navigator.userAgent || '', ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios && navigator.standalone !== true) ready(function () { setTimeout(function () { show('ios'); }, 1500); });
  // Anywhere else the browser gives no install prompt (for example inside the old app's own window): written steps after a short wait.
  else ready(function () { setTimeout(function () { if (!bar && !deferred) show('menu'); }, 4000); });
})();
