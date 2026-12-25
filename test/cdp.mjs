// tiny Chrome driver: own headless Chrome with a throwaway profile
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os';
export async function open(port = 9333, size = [1280, 800], scale = 1) {
  const prof = mkdtempSync(tmpdir() + '/little-lives-');
  const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--no-first-run', '--disable-component-update', '--disable-background-networking', `--window-size=${size}`, 'about:blank'], { stdio: 'ignore' });
  // the profile goes when the script ends, also after an error
  process.on('exit', () => { try { ch.kill('SIGKILL'); rmSync(prof, { recursive: true, force: true, maxRetries: 8, retryDelay: 60 }); } catch { } });
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(s, () => process.exit(1));
  let t; for (let i = 0; i < 50 && !t; i++) { await new Promise(r => setTimeout(r, 200)); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const wait = new Map(), log = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') log.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300)); else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') log.push('LOG ' + d.params.entry.text + ' ' + (d.params.entry.url || '')); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) log.push(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); };
  ws.onclose = () => { for (const f of wait.values()) f({ error: { message: 'the connection to Chrome is gone' } }); wait.clear(); }; // otherwise a script waits for ever
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, d => d.error ? rej(new Error(method + ' ' + d.error.message)) : res(d.result)); ws.send(JSON.stringify({ id: i, method, params })); });
  for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await send(m);
  // a test must not touch the computer of the person who runs it: no downloads, no real clipboard
  await send('Browser.setDownloadBehavior', { behavior: 'deny' }); await send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.copied = t; }, readText: async () => window.copied || '' } })` });
  await send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: scale, mobile: false });
  const ev = async s => { const r = await send('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, replMode: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  return { send, ev, log, sleep, go: async u => { await send('Page.navigate', { url: u }); await sleep(800); for (let i = 0; i < 100; i++) { if (await ev(`!!document.querySelector('#busy')?.hidden`).catch(() => false)) break; await sleep(200); } },
    shot: async (f, q = 88) => { const r = await send('Page.captureScreenshot', f.endsWith('.jpg') ? { format: 'jpeg', quality: q } : {}); writeFileSync(f, Buffer.from(r.data, 'base64')); }, close: () => { ws.close(); ch.kill(); } };
}
