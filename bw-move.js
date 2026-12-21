/* Moves visitors from popcorn483.github.io to butlers-web.co.uk, taking what this browser has saved with them.
   Include as the first script on every page:  <script src="/bw-move.js"></script>
   What it does: the first time, it packs this site's saved data (localStorage), passes it to the new address in
   pieces, waits for the new address to confirm, then sends the visitor to the same page there. After that it
   simply redirects. Before any of that it checks the new address is answering; if it is not (for example it
   has used up its daily allowance), the visitor simply stays on this GitHub copy, which keeps working as a fallback.
   If this is an installed copy of the old address, the new address is told so it can offer a one-time "install the new
   version" banner. Sign-ins are not moved (people sign in again). Past-paper files and the rugby app are left alone. */
(function () {
  'use strict';
  var NEW = window.__BW_NEW || 'https://butlers-web.co.uk';
  var SKIP = /^\/(ergs-papers[^/]*|ergs-live|ergs|ergsapp)(\/|$)/i;        // not moved by this script
  var TEST = !!window.__BW_NEW;                                              // set only by the test pages
  if (!TEST && !/\.github\.io$/i.test(location.hostname)) return;             // only ever acts on the GitHub copy
  if (SKIP.test(location.pathname) || window.top !== window.self) return;
  var UP = '__bw_up';
  function start() {
    var CHUNK = window.__BW_CHUNK || 60000, DONE = '__bw_moved', ST = '__bw_ho';
    var here = location.pathname + location.search, hash = location.hash || '';
    var plainHash = /^#bw(next|done)=/.test(hash) ? '' : hash;
    function go(u) { try { document.documentElement.style.visibility = 'hidden'; } catch (e) {} location.replace(u); }
    var PWA = false; try { PWA = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) {}
    function finish() {
      var to = here + (sessionStorage.getItem(ST + '_hash') || plainHash);
      // Opened from an installed copy of the old address: tell the new address, so it can offer to install the new version.
      if (PWA) return go(NEW + '/_handover.html#installed=1&to=' + encodeURIComponent(to));
      go(NEW + to);
    }
    var ls; try { ls = window.localStorage; ls.getItem(DONE); } catch (e) { return go(NEW + here + plainHash); }
    if (ls.getItem(DONE)) return finish();
    if (/^#bwdone=/.test(hash)) { try { ls.setItem(DONE, new Date().toISOString()); sessionStorage.removeItem(ST); } catch (e) {} return finish(); }

    function b64u(bytes) { var s = '', i; for (i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function pack() {
      var o = {}, i, k;
      for (i = 0; i < ls.length; i++) { k = ls.key(i); if (k && k.indexOf('__bw') !== 0 && k.indexOf('firebase:') !== 0) o[k] = ls.getItem(k); }
      var raw = new TextEncoder().encode(JSON.stringify(o));
      if (!Object.keys(o).length) return Promise.resolve({ z: 0, d: '' });
      if (typeof CompressionStream === 'undefined') return Promise.resolve({ z: 0, d: b64u(raw) });
      var cs = new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));
      return new Response(cs).arrayBuffer().then(function (b) { return { z: 1, d: b64u(new Uint8Array(b)) }; });
    }
    function send(st, i) {
      var n = Math.max(1, Math.ceil(st.d.length / CHUNK));
      go(NEW + '/_handover.html#id=' + st.id + '&z=' + st.z + '&i=' + i + '&n=' + n + '&back=' + encodeURIComponent(location.origin + here) + '&d=' + st.d.substr(i * CHUNK, CHUNK));
    }
    var st = null; try { st = JSON.parse(sessionStorage.getItem(ST) || 'null'); } catch (e) {}
    var m = /^#bwnext=(\d+)/.exec(hash);
    if (st && m) return send(st, +m[1]);
    pack().then(function (p) {
      st = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), z: p.z, d: p.d };
      try { sessionStorage.setItem(ST, JSON.stringify(st)); sessionStorage.setItem(ST + '_hash', plainHash); } catch (e) { return go(NEW + here + plainHash); }   // too big to stage: just redirect
      send(st, 0);
    }).catch(function () { go(NEW + here + plainHash); });
  }
  var root = document.documentElement, shown = false;
  function show() { if (!shown) { shown = true; try { root.style.visibility = ''; } catch (e) {} } }
  try { if (sessionStorage.getItem(UP) === '1') return start(); } catch (e) {}
  // Is the new address up? Hide this page for at most 4 seconds while we find out, so there is no flash before the move.
  try { root.style.visibility = 'hidden'; } catch (e) {}
  var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); show(); }, window.__BW_WAIT || 4000);
  fetch(NEW + '/_up.json', { cache: 'no-store', mode: 'cors', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      clearTimeout(timer);
      if (j && j.ok === true && !shown) { try { sessionStorage.setItem(UP, '1'); } catch (e) {} start(); }
      else show();                                   // new address not answering properly: stay here
    })
    .catch(function () { clearTimeout(timer); show(); });
})();
