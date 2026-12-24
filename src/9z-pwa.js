/* ============================================================
   Installable website version. Does nothing in the single offline file
   ============================================================ */
if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && isSecureContext) (() => {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(e => console.warn('Offline play is not available:', e.message));
  const st = document.createElement('style'), b = document.createElement('button'); let ask = null;
  st.textContent = '#install{position:fixed;left:max(16px,env(safe-area-inset-left));top:max(16px,env(safe-area-inset-top));height:40px;padding:0 16px;border-radius:20px;background:#fff9eee6;color:#20363a;font-weight:700;box-shadow:0 4px 16px #0003}#install:hover{background:#fff9ee}body:not([data-mode=title]) #install{display:none}';
  b.id = 'install'; b.type = 'button'; b.textContent = 'Install as an app'; b.hidden = true; document.head.append(st); document.body.append(b);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; });
  addEventListener('appinstalled', () => { ask = null; b.hidden = true; });
  b.onclick = async () => { if (!ask) return; const a = ask; ask = null; b.hidden = true; await a.prompt(); };
})();
