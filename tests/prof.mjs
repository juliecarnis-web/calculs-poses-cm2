// Espace enseignant : fidélité des exercices au manuel (texte du PDF), recalcul INDÉPENDANT de chaque correction,
// variantes signalées, typographie française.   node tests/prof.mjs   (lit prive/ : à lancer sur votre ordinateur)
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 50) console.error('✗', m); } };
if (!existsSync('prive/saisie.mjs')) { console.log('(prive/ absent : tests de l’espace enseignant sautés)'); process.exit(0); }
const { SAISIE } = await import('../prive/saisie.mjs');
const { EXERCICES, CHAPITRES } = await import('../prive/exercices.mjs');

// 1. Fidélité : chaque opération recopiée (hors variantes) se retrouve dans le texte du PDF, dans le bon ordre de lecture
let raw = '';
try { raw = execSync('pdftotext prive/manuel.pdf -', { maxBuffer: 1e7, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); }
catch { console.log('(pdftotext absent : contrôle de fidélité au PDF sauté — sur Mac : brew install poppler)'); }
const norm = (s) => s.replace(/[\s  ]/g, '').replace(/[x×]/g, '×').replace(/[-−]/g, '−').replace(/\/(\d+)/g, '$1');
const flat = norm(raw.replace(/(\d)\s*\n\s*(\d{2,4})\s*\n/g, '$1/$2\n')); // les fractions sont écrites sur deux lignes
const flatNoFrac = norm(raw);
const LET = 'abc';
for (const ex of raw ? SAISIE : []) {
  ex.ops.forEach((s, k) => {
    const isVar = ex.var === 'all' || (ex.var && ex.var.includes(LET[k]));
    // une fraction est imprimée sur plusieurs lignes (« 7 + », « 5 », « 10 ») : on cherche ce qui précède la fraction
    const t = s.includes('/') ? norm(s.replace(/\d+\/\d+$/, '')) : norm(s);
    if (isVar) ok(!flatNoFrac.includes(norm(s)) || ex.n === '33', `${ex.n} ${LET[k]}) variante identique au manuel ? ${s}`);
    else ok(flatNoFrac.includes(t), `${ex.n} ${LET[k]}) « ${s} » introuvable dans le PDF`);
  });
  ok(!ex.var || ex.manuel, `${ex.n} : variante sans explication`);
}
ok(SAISIE.length === 100 && SAISIE.every((e, i) => e.n === String(i).padStart(2, '0')), 'numéros 00 à 99, sans trou ni doublon');
// doublons restants (même opération deux fois dans l'ensemble)
const seen = new Map();
for (const ex of SAISIE) ex.ops.forEach((s, k) => { const key = norm(s); if (seen.has(key)) ok(false, `doublon : ${ex.n} ${LET[k]}) = ${seen.get(key)} (${s})`); else seen.set(key, `${ex.n} ${LET[k]})`); });

// 2. Recalcul indépendant (chaînes + BigInt, sans le moteur de l'appli)
const units = (s, S) => { const [i, f = ''] = s.replace(/\s/g, '').split(','); return BigInt(i + f.padEnd(S, '0')); };
const dz = (s) => (s.replace(/\s/g, '').split(',')[1] || '').length;
const show = (u, S) => { let d = u.toString().padStart(S + 1, '0'); let r = S ? `${d.slice(0, -S)},${d.slice(-S)}` : d; if (S) r = r.replace(/0+$/, '').replace(/,$/, ''); const [i, f] = r.split(','); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? `,${f}` : ''); };
const frac = (s) => { const m = s.match(/^(\d+)\/(10+)$/); return m ? show(BigInt(m[1]), m[2].length - 1) : s; };
const strip = (h) => h.replace(/<span class="num">(\d+)<\/span><span class="den">([\d\u202f ]+)<\/span>/g, (m, a, b) => `${a}/${b.replace(/[\u202f ]/g, '')}`).replace(/<[^>]+>/g, '').replace(/[\u00a0\u202f]/g, ' ');
const sp = (t) => t.replace(/[\u00a0\u202f]/g, ' ');
for (const ex of SAISIE) {
  const E = EXERCICES.find((e) => e.n === ex.n);
  ex.ops.forEach((s, k) => {
    const sign = s.match(/ ([+−×÷]) /)[1]; const ps = s.split(` ${sign} `).map(frac);
    let want;
    if (sign === '+') { const S = Math.max(...ps.map(dz)); want = show(ps.reduce((a, p) => a + units(p, S), 0n), S); }
    if (sign === '−') { const S = Math.max(...ps.map(dz)); want = show(units(ps[0], S) - units(ps[1], S), S); }
    if (sign === '×') want = show(units(ps[0], dz(ps[0])) * units(ps[1], dz(ps[1])), dz(ps[0]) + dz(ps[1]));
    if (sign === '÷') {
      const S0 = dz(ps[0]), d = BigInt(ps[1]);
      let e = 0; if (S0) while (e < 3 && (units(ps[0], S0 + e) % d) !== 0n) e++;
      const S = S0 ? S0 + e : 0, u = units(ps[0], S);
      want = `${show(u / d, S)} r${(u % d) / (S ? 10n ** BigInt(S - S0) : 1n)}`;
      const r = u % d;
      if (ex.n[0] === '7') {
        const q = u / d; const c = E.items.map((it) => strip(it.c)).join(' | ');
        ok(c.includes(sp(`quotient ${show(q, 0)}, reste ${r}`)) && c.includes(sp(`(${show(q, 0)} × ${ps[1]}) + ${r}`)) && c.includes(`${show(q, 0)} < `) && c.includes(` < ${show(q + 1n, 0)}`), `${ex.n} : correction ${c}`);
        const val = ex.rep === 'sup' ? q + (r ? 1n : 0n) : ex.rep === 'q' ? q : r;
        ok(strip(E.items[3].c).startsWith(`${val} `), `${ex.n} : réponse ${strip(E.items[3].c)} ≠ ${val}`);
        return;
      }
      const c = strip(E.items[k].c);
      ok(c.includes(sp(`= (${show(u / d, S)} × ${ps[1]}) + ${r}`)), `${ex.n} ${LET[k]}) ${c} ≠ q ${show(u / d, S)} r ${r}`);
      ok(!S0 || r === 0n, `${ex.n} ${LET[k]}) division décimale non exacte`);
      return;
    }
    const c = strip(E.items[k].c);
    ok(c.endsWith(`= ${want}`.replace(/ /g, ' ')), `${ex.n} ${LET[k]}) ${c} ≠ ${want}`);
  });
}
// 3. Typographie : virgule décimale, espaces des milliers, pas de « x », espace insécable avant ? ! : ;
for (const E of EXERCICES) {
  for (const it of E.items) {
    const t = strip(it.q + ' ' + it.c);
    ok(!/\d\.\d/.test(t) && !/\dx\d| x /.test(t), `${E.n} : point décimal ou « x » : ${t}`);
    ok(!/\d{4,}/.test(t.replace(/,\d+/g, '').replace(/\d+\/\d+/g, '')), `${E.n} : milliers sans espace : ${t}`);
  }
  for (const h of [E.texte || '', E.note || '']) ok(!/ [?!:;]/.test(h.replace(/<[^>]+>/g, '')), `${E.n} : espace ordinaire avant ? ! : ; → ${h}`);
}
ok(Object.keys(CHAPITRES).length === 10, '10 chapitres');
console.log(`${fails ? '✗' : '✓'} espace enseignant : ${checks} contrôles, ${EXERCICES.length} exercices, ${fails} erreur(s)`);
process.exit(fails ? 1 : 0);
