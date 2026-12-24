// Les vols de référence, refaits dans chaque navigateur du Wi-Fi. Lancer : node atelier/essai-moteurs.mjs, puis ouvrir l'adresse affichée. Ctrl+C pour finir.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { networkInterfaces } from 'node:os'; import { fileURLToPath } from 'node:url'; import { extname, normalize, sep } from 'node:path';
const PORT = 8767, RACINE = fileURLToPath(new URL('..', import.meta.url)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const moteur = ua => (/Firefox\/[\d.]+/.exec(ua) || /(?:HuaweiBrowser|SamsungBrowser|Edg|Chrome)\/[\d.]+/.exec(ua) || /Version\/[\d.]+(?=.*Safari)/.exec(ua)?.map(s => s.replace('Version', 'Safari')) || ['inconnu'])[0] + (/Android/.test(ua) ? ' (Android)' : /iPhone|iPad/.test(ua) ? ' (iOS)' : '');
const propre = t => String(t).replace(/[^\p{L}\p{N} .,:’+%/()-]/gu, '').slice(0, 1500); // ce texte vient du réseau : rien ne doit agir sur le terminal
createServer(async (q, r) => {
  const chemin = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).split(sep).filter(Boolean);
  if (q.method === 'POST' && chemin[0] === 'resultat') { let s = ''; for await (const b of q) { s += b; if (s.length > 1e5) return q.destroy(); } let d; try { d = JSON.parse(s); } catch { return r.writeHead(400).end(); } console.log(`${moteur(q.headers['user-agent'] || '')} : ${propre(d.texte)}, ${Math.round(+d.ms) || 0} ms`); return r.writeHead(204).end(); }
  if (q.method !== 'GET' || !['public', 'atelier'].includes(chemin[0]) || chemin.some(c => c.startsWith('.')) || !TYPES[extname(chemin.at(-1))]) return r.writeHead(404).end();
  try { const b = await readFile(RACINE + chemin.join(sep)); r.writeHead(200, { 'Content-Type': TYPES[extname(chemin.at(-1))] + '; charset=utf-8', 'Cache-Control': 'no-store' }).end(b); } catch { r.writeHead(404).end(); }
}).listen(PORT, () => { for (const h of ['localhost', ...Object.values(networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address)]) console.log(`http://${h}:${PORT}/atelier/essai-moteurs.html`); });
