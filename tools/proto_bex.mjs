#!/usr/bin/env node
// Fabrique dist/proto-bex.html : 4 BEX (recto + verso) pour valider le rendu des opérations posées en cursive.
// À ouvrir avec un serveur lancé à la racine du projet (les modules sont lus dans public/).
import { writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROTO } from '../prive/proto.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// dist/proto/ : copie du site + la page du prototype (on sert ce seul dossier, jamais prive/)
rmSync(join(ROOT, 'dist/proto'), { recursive: true, force: true });
cpSync(join(ROOT, 'public'), join(ROOT, 'dist/proto'), { recursive: true });
writeFileSync(join(ROOT, 'dist/proto/proto-bex.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Prototype BEX · Calcul posé CM2</title>
<link rel="stylesheet" href="css/style.css">
<style>@page { size: A4 landscape; margin: 0; } body { background: #e9ebf0; margin: 0; } .bsheet { margin: 10px auto; }
@media print { body { background: #fff; } .bsheet { margin: 0; box-shadow: none; } }
.bbody .xops { display: flex; flex-wrap: wrap; gap: .4em 2.2em; list-style: none; padding: 0; margin: .6em 0 0; }
.bbody .xops li { white-space: nowrap; }
</style></head><body class="print-bex"><div id="out"></div>
<script type="module">
import { PROTO } from './proto-data.js';
import { buildBex } from './js/pose/bex.js';
await document.fonts.load('20px "Playwrite FR Moderne"'); await document.fonts.load('20px Andika'); await document.fonts.ready;
const res = buildBex(document.getElementById('out'), PROTO);
window.__bex = res; document.body.dataset.ready = '1';
</script></body></html>`);
writeFileSync(join(ROOT, 'dist/proto/proto-data.js'), `export const PROTO = ${JSON.stringify(PROTO, null, 1)};\n`);
console.log('✓ dist/proto/proto-bex.html');
