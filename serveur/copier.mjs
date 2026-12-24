// Copie la simulation du jeu dans convex/regles/ : le serveur refait les vols avec exactement le même code. Lancé avant chaque essai et chaque mise en ligne.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { REGLES as n } from '../public/jeu/rejeu.js';
const ici = f => fileURLToPath(new URL(f, import.meta.url)), REGLES = ici('convex/regles/'), FICHIERS = ['calcul', 'outils', 'gabarit', 'ailes', 'monde', 'vol', 'rejeu'];
const essai = spawnSync(process.execPath, ['--test', '--test-name-pattern=règles et empreinte à jour', ici('../atelier/essai-regles.test.mjs')], { encoding: 'utf8' });
if (essai.status) { console.error('La simulation a changé sans ses vols de référence : lance d’abord node atelier/regles.mjs'); process.exit(1); }

const dossier = `${REGLES}r${n}/`; rmSync(dossier, { recursive: true, force: true }); mkdirSync(dossier, { recursive: true });
for (const f of FICHIERS) cpSync(ici(`../public/jeu/${f}.js`), `${dossier}${f}.js`);
const { TR, CL, sols, montagne } = JSON.parse(readFileSync(ici('../public/img/index.json'))); writeFileSync(`${dossier}relief.js`, `export default ${JSON.stringify({ TR, CL, sols, montagne })};\n`);
cpSync(ici('../public/jeu/dates.js'), ici('convex/dates.js'));

// les règles d'avant restent telles qu'elles sont dans git ; les plus anciennes partent
for (const d of readdirSync(REGLES)) if (/^r\d+$/.test(d) && ![n, n - 1].includes(+d.slice(1))) rmSync(REGLES + d, { recursive: true });
const gardees = [n - 1, n].filter(k => existsSync(`${REGLES}r${k}`));
writeFileSync(REGLES + 'index.js', `// Écrit par copier.mjs : ne pas modifier.
${gardees.map(k => `import { rejouer as rejouer${k} } from './r${k}/rejeu.js'; import { COUPLES as couples${k} } from './r${k}/ailes.js'; import relief${k} from './r${k}/relief.js';`).join('\n')}
export const ACTUELLE = ${n}, VERSIONS = {
${gardees.map(k => `  ${k}: { rejouer: vol => rejouer${k}(relief${k}, vol), COUPLES: couples${k} },`).join('\n')}
};
`);
console.log(`Règles ${gardees.join(' et ')} copiées`);
