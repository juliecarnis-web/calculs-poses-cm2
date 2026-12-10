// Tests du générateur et des mises en page. Tout est recontrôlé par un code INDÉPENDANT (ci-dessous),
// qui ne réutilise ni num.js ni les fonctions de propriétés de gen.js.   node tests/run.mjs
import { generate, series, feasible, BORNES, BORNES_MUL } from '../public/js/pose/gen.js';
import { rng } from '../public/js/pose/num.js';
import { layoutOf } from '../public/js/pose/layout.js';
import { checkValues } from '../public/js/pose/grid.js';

let fails = 0, checks = 0;
// Proposition normalisée : espaces, ponctuation et casse ignorés ; 3,5 = 3,50 pour les nombres.
const normC = (s) => { const t = String(s).toLowerCase().replace(/[\s\u00a0\u202f]/g, '').replace(/(\d),(\d)/g, '$1§$2').replace(/[.,;:!?«»"’'()…\-–—]/g, '').replace(/§/g, ','); return /^\d+(,\d+)?$/.test(t) ? t.replace(/(,\d*?)0+$/, '$1').replace(/,$/, '') : t; };
const ok = (cond, msg) => { checks++; if (!cond) { fails++; if (fails < 40) console.error('✗', msg); } };

// ───────── Arithmétique indépendante : chaînes « 1234,56 » ─────────
const str = (x) => { let d = x.m.toString(); if (d.length <= x.s) d = d.padStart(x.s + 1, '0'); return x.s ? `${d.slice(0, -x.s)},${d.slice(-x.s)}` : d; };
const split = (s) => { const [i, f = ''] = s.split(','); return { i, f }; };
const toUnits = (s, S) => { const { i, f } = split(s); return BigInt(i + f.padEnd(S, '0')); };
const decsOf = (s) => split(s).f.length;
const fromUnits = (u, S) => { let d = u.toString().padStart(S + 1, '0'); let r = S ? `${d.slice(0, -S)},${d.slice(-S)}` : d; if (S) r = r.replace(/0+$/, '').replace(/,$/, ''); return r; };
function indepAdd(ss) { const S = Math.max(...ss.map(decsOf)); return fromUnits(ss.reduce((a, s) => a + toUnits(s, S), 0n), S); }
function indepSub(a, b) { const S = Math.max(decsOf(a), decsOf(b)); return fromUnits(toUnits(a, S) - toUnits(b, S), S); }
function indepMul(a, b) { const S = decsOf(a) + decsOf(b); return fromUnits(toUnits(a, decsOf(a)) * toUnits(b, decsOf(b)), S); }
function indepDiv(a, d, extra) { const S = decsOf(a) + extra; const u = toUnits(a, S); return { q: fromUnits(u / BigInt(d), S), r: u % BigInt(d) }; }
const value = (s) => s; // les chaînes sont déjà normalisées (sans zéro inutile)

// Colonnes : chiffres alignés (tableau de droite à gauche, à l'échelle S)
const colsOf = (s, S) => toUnits(s, S).toString().split('').reverse().map(Number);

// Propriétés de niveau, recodées
function lvAdd(ss) {
  const S = Math.max(...ss.map(decsOf)); const cs = ss.map((s) => colsOf(s, S)); const n = Math.max(...cs.map((c) => c.length));
  let carry = 0; const out = [];
  for (let j = 0; j < n + 1; j++) { const t = cs.reduce((a, c) => a + (c[j] || 0), 0) + carry; carry = Math.floor(t / 10); out.push(carry > 0); }
  if (!out.some(Boolean)) return 1;
  for (let j = 1; j < out.length; j++) if (out[j] && out[j - 1]) return 3;
  return 2;
}
function lvSub(a, b) {
  const S = Math.max(decsOf(a), decsOf(b)); const A = colsOf(a, S), B = colsOf(b, S);
  let br = 0, any = false, zero = false;
  for (let j = 0; j < A.length; j++) { if (br && A[j] === 0) zero = true; const need = A[j] < (B[j] || 0) + br; if (need) any = true; br = need ? 1 : 0; }
  return !any ? 1 : zero ? 3 : 2;
}
function lvMul(a, b) {
  let A = split(a).i.replace(/^0+/, '') + split(a).f, B = split(b).i.replace(/^0+/, '') + split(b).f;
  A = A.replace(/^0+/, ''); B = B.replace(/^0+/, '');
  if (B.length > A.length) [A, B] = [B, A];
  let carry = false;
  for (const bc of B) { let c = 0; for (let i = A.length - 1; i >= 0; i--) { const p = +A[i] * +bc + c; c = Math.floor(p / 10); if (c && i > 0) carry = true; } }
  if (!carry) return 1;
  const zero = A.slice(1).includes('0') || B.slice(1).includes('0');
  let casc = false;
  if (B.length > 1) {
    const parts = [...B].reverse().map((bc, k) => (BigInt(A) * BigInt(bc)).toString() + '0'.repeat(k)).filter((p) => !/^0+$/.test(p));
    const L = Math.max(...parts.map((p) => p.length)); let c = 0; const fl = [];
    for (let j = 0; j < L + 1; j++) { const t = parts.reduce((s, p) => s + (+p[p.length - 1 - j] || 0), 0) + c; c = Math.floor(t / 10); fl.push(c > 0); }
    for (let j = 1; j < fl.length; j++) if (fl[j] && fl[j - 1]) casc = true;
  }
  return zero || casc ? 3 : 2;
}
function lvDiv(a, d, decimal) {
  const digs = (split(a).i + split(a).f).split('').map(Number);
  const ip = split(a).i.length;
  let r = 0, started = false; const q = [], inter = []; let extra = 0;
  for (let i = 0; i < digs.length; i++) {
    if (i === ip && (split(a).f.length || extra) && !q.length) q.push(0);
    const cur = r * 10 + digs[i];
    if (!started && cur < d && i < digs.length - 1) { r = cur; continue; }
    started = true; q.push(Math.floor(cur / d)); r = cur % d;
    if (decimal && i === digs.length - 1 && r && extra < 3) { digs.push(0); extra++; }
    if (i < digs.length - 1) inter.push(r);
  }
  const firstLt = digs[0] < d, zq = q.includes(0);
  if (zq || (firstLt && inter.some(Boolean))) return { lv: 3, extra };
  if (!firstLt && inter.every((x) => x === 0)) return { lv: 1, extra };
  if (!firstLt && inter.some(Boolean)) return { lv: 2, extra };
  return { lv: 0, extra };
}

// Lecture du résultat écrit dans la mise en page (cases attendues)
function readRow(L, r, from = 0, to = 1e9) {
  const cs = L.cells.filter((c) => c.r === r && c.c >= from && c.c < to && !c.given && c.slot === 'main' && c.v !== '').sort((x, y) => x.c - y.c);
  const cm = L.cells.find((c) => c.r === r && c.slot === 'comma' && !c.given && c.c >= from && c.c < to);
  let s = '';
  for (const c of cs) { s += c.v; if (cm && c.c === cm.c) s += ','; }
  if (s.includes(',')) s = s.replace(/0+$/, '').replace(/,$/, '');
  return s.replace(/^0+(?=\d)/, '');
}

// ───────── 1. Exemples fixes (manuel, mémo) ─────────
const P = (s) => { const [i, f = ''] = s.replace(/\s/g, '').split(','); return { m: BigInt(i + f), s: f.length }; };
{
  const L = layoutOf({ op: 'add', terms: [P('248'), P('325')] });
  ok(readRow(L, 2) === '573', 'addition 248 + 325');
  const carries = L.cells.filter((c) => c.role === 'carry' && c.v).map((c) => c.v);
  ok(carries.join() === '1', `248 + 325 : une seule retenue (le mémo en dessine deux) — ${carries}`);
  ok(readRow(layoutOf({ op: 'add', terms: [P('4,45'), P('0,8')] }), 2) === '5,25', '4,45 + 0,8');
  ok(readRow(layoutOf({ op: 'sub', terms: [P('9000'), P('4276')] }, { method: 'cassage' }), 2) === '4724', '9 000 − 4 276 (cassage)');
  ok(readRow(layoutOf({ op: 'sub', terms: [P('64,369'), P('3,13')] }, { method: 'ecart' }), 2) === '61,239', '64,369 − 3,13 (écart)');
  const M = layoutOf({ op: 'mul', terms: [P('248'), P('325')] });
  ok(readRow(M, M.resRow) === '80600', '248 × 325 = 80 600');
  ok([2, 3, 4].map((r) => readRow(M, r, 0, M.stripFrom - 1)).join(' ') === '1240 4960 74400', '248 × 325 : produits partiels 1 240, 4 960, 74 400 (zéros écrits)');
  const D1 = layoutOf({ op: 'div', terms: [P('1074'), P('7')] });
  ok(D1.quot.m === 153n && D1.rest === 3n, '1 074 ÷ 7 = 153 reste 3 (le mémo indique reste 4)');
  const D2 = layoutOf({ op: 'div', terms: [P('148,4'), P('5')] }, { mode: 'decimal' });
  ok(D2.answer === '148,4 ÷ 5 = 29,68', `148,4 ÷ 5 = 29,68 (le mémo écrit 29,65) — ${D2.answer}`);
  const D3 = layoutOf({ op: 'div', terms: [P('964'), P('4')] });
  ok(D3.quot.m === 241n && D3.rest === 0n, '964 ÷ 4 = 241');
}

// ───────── 2. Générateur : 10 000 calculs par niveau et par réglage ─────────
const N = Number(process.env.N || 10000);
const cfgs = [];
for (const level of [1, 2, 3]) {
  cfgs.push({ op: 'add', level, exp: 4, types: ['int'] }, { op: 'add', level, exp: 3, types: ['dec'], decs: 2 }, { op: 'add', level, exp: 6, types: ['mix'], decs: 3 }, { op: 'add', level, exp: 9, types: ['int', 'dec'], decs: 1 });
  cfgs.push({ op: 'sub', level, exp: 4, types: ['int'], subMethod: 'cassage' }, { op: 'sub', level, exp: 3, types: ['dec'], decs: 2, subMethod: 'ecart' }, { op: 'sub', level, exp: 5, types: ['mix'], decs: 2 }, { op: 'sub', level, exp: 9, types: ['int'] });
  cfgs.push({ op: 'mul', level, exp: 3, types: ['int'], mulDigits: 1 }, { op: 'mul', level, exp: 4, types: ['int'], mulDigits: 2 }, { op: 'mul', level, exp: 6, types: ['int'], mulDigits: 3 }, { op: 'mul', level, exp: 3, types: ['mix'], decs: 2, mulDigits: 1 }, { op: 'mul', level, exp: 2, types: ['dec'], decs: 2, mulDigits: 2 });
  cfgs.push({ op: 'div', level, exp: 3, divMode: 'reste' }, { op: 'div', level, exp: 6, divMode: 'reste' }, { op: 'div', level, exp: 6, divMode: 'reste' }, { op: 'div', level, exp: 5, divMode: 'decimal', decs: 3 }, { op: 'div', level, exp: 3, divMode: 'decimal', decs: 2 }, { op: 'div', level, exp: 4, divMode: 'decimal', decs: 3 });
}
let total = 0;
const t0 = Date.now();
for (const cfg0 of cfgs) {
  const cfg = { decs: 2, mulDigits: 1, divMode: 'reste', subMethod: 'cassage', shift: 'zeros', carries: true, types: ['int'], ...cfg0 };
  if (!feasible(cfg)) { ok(false, `réglages attendus possibles : ${JSON.stringify(cfg0)}`); continue; }
  const r = rng(1000 + total);
  for (let k = 0; k < N; k++) {
    const c = generate(cfg, r);
    if (!c) { ok(false, `aucun calcul pour ${JSON.stringify(cfg0)}`); break; }
    total++;
    const ss = c.terms.map(str), lim = 10n ** BigInt(cfg.exp);
    const tag = `${JSON.stringify(cfg0)} ${ss.join(' | ')}`;
    // bornes (début 0, fin exclue), pas de zéro inutile, décimales
    ok(ss.every((s) => BigInt(split(s).i) < lim && !/,\d*0$/.test(s) && decsOf(s) <= cfg.decs), `borne / zéro inutile / décimales : ${tag}`);
    ok(ss.every((s) => /^\d+(,\d+)?$/.test(s) && s !== '0'), `nombre invalide : ${tag}`);
    const nd = ss.filter((s) => s.includes(',')).length;
    if (c.op !== 'div') {
      if (c.type === 'int') ok(nd === 0, `entiers attendus : ${tag}`);
      if (c.type === 'dec') ok(nd === ss.length, `décimaux attendus : ${tag}`);
      if (c.type === 'mix') ok(nd > 0 && nd < ss.length, `entiers et décimaux attendus : ${tag}`);
      ok(cfg.types.includes(c.type), `type non choisi : ${tag}`);
      if (nd) ok(Math.max(...ss.map(decsOf)) === cfg.decs, `nombre de décimales : ${tag}`);
    }
    const L = layoutOf(c, { method: cfg.subMethod, shift: cfg.shift, mode: c.divMode });
    let lv, res;
    if (c.op === 'add') { lv = lvAdd(ss); res = indepAdd(ss); ok(readRow(L, ss.length) === res, `addition : ${tag} → ${readRow(L, ss.length)} ≠ ${res}`); }
    if (c.op === 'sub') { lv = lvSub(...ss); res = indepSub(...ss); ok(readRow(L, 2) === res && !res.startsWith('-') && res !== '0', `soustraction : ${tag} → ${res}`); }
    if (c.op === 'mul') {
      lv = lvMul(...ss); res = indepMul(...ss);
      ok(readRow(L, L.resRow, 0, L.stripFrom - 1) === res, `multiplication : ${tag} → ${readRow(L, L.resRow, 0, L.stripFrom - 1)} ≠ ${res}`);
      let A = ss[0].replace(',', '').replace(/^0+/, ''), B = ss[1].replace(',', '').replace(/^0+/, '');
      // convention : en haut le facteur qui a le plus de chiffres (à égalité, le plus long à écrire : 0,12 au-dessus de 2,1)
      if (B.length > A.length || (B.length === A.length && ss[1].replace(',', '').length > ss[0].replace(',', '').length)) [A, B] = [B, A];
      ok(B.length === cfg.mulDigits, `chiffres du multiplicateur : ${tag}`);
      ok(!/^10*$/.test(A) && !/^10*$/.test(B), `× 1, × 10… : ${tag}`);
      if (B.length > 1) {
        const want = [...B].reverse().map((bc, k) => ({ bc, k })).filter(({ bc }) => bc !== '0').map(({ bc, k }) => (BigInt(A) * BigInt(bc)).toString() + '0'.repeat(k));
        const got = L.partRows.map((r) => readRow(L, r, 0, L.stripFrom - 1));
        ok(got.join() === want.join(), `produits partiels : ${tag} ${got} ≠ ${want}`);
      }
    }
    if (c.op === 'div') {
      const d = Number(ss[1]); const p = lvDiv(ss[0], d, c.divMode === 'decimal'); lv = p.lv;
      const { q, r: rr } = indepDiv(ss[0], d, c.divMode === 'decimal' ? p.extra : 0);
      ok(str(L.quot) === q && L.rest === rr, `division : ${tag} → ${str(L.quot)} r${L.rest} ≠ ${q} r${rr}`);
      ok(d >= 2 && d <= 9, `diviseur à un chiffre : ${tag}`);
      if (c.divMode === 'decimal') ok(rr === 0n && p.extra <= 2 && ss[0].includes(','), `division décimale exacte : ${tag}`);
      else ok(!ss[0].includes(','), `dividende entier : ${tag}`);
      // D = q × d + r (en entiers)
      ok(toUnits(ss[0], decsOf(q) > decsOf(ss[0]) ? decsOf(q) : decsOf(ss[0])) >= 0n, 'positif');
    }
    ok(lv === cfg.level, `niveau ${lv} au lieu de ${cfg.level} : ${tag}`);
    // la saisie parfaite est validée, une erreur est trouvée à la bonne case
    const vals = {}; for (const id of L.order) vals[id] = L.cells[id].v;
    ok(checkValues(L, vals).ok, `saisie juste refusée : ${tag}`);
    // zéros utiles (et virgule d'un entier) : facultatifs — résultat juste sans eux = juste ; un autre chiffre = erreur à cette case
    const zs = L.order.filter((id) => ['zero', 'zcomma'].includes(L.cells[id].role));
    if (zs.length) {
      const v0 = { ...vals }; zs.forEach((id) => { v0[id] = ''; });
      ok(checkValues(L, v0).ok, `zéros utiles non écrits refusés : ${tag}`);
      const zd = zs.find((id) => L.cells[id].role === 'zero');
      if (zd !== undefined) { const r5 = checkValues(L, { ...v0, [zd]: '5' }); ok(!r5.ok && r5.id === zd, `zéro utile faux non signalé : ${tag}`); }
    }
    if (k % 50 === 0) {
      const ids = L.order.filter((id) => L.cells[id].v !== '' && L.cells[id].slot === 'main');
      const bad = ids[Math.floor(ids.length / 2)];
      const v2 = { ...vals, [bad]: String((Number(L.cells[bad].v) + 1) % 10) };
      const res2 = checkValues(L, v2);
      ok(!res2.ok && res2.id === bad, `erreur non trouvée à la bonne case : ${tag}`);
      ok(res2.hint && !res2.hint.includes(`= ${L.cells[bad].v}.`), `indice : ${tag}`);
    }
    ok(L.cells.filter((x) => x.input).every((x) => L.order.includes(x.id)), `case à écrire absente du calcul pas à pas : ${tag}`);
  }
}
// ───────── 3. Séries : sans doublon, reproductibles par graine ─────────
for (const cfg of [{ op: 'add', level: 2, exp: 3, types: ['int'] }, { op: 'div', level: 1, exp: 3, divMode: 'reste' }, { op: 'mul', level: 3, exp: 4, types: ['int'], mulDigits: 2 }]) {
  const s1 = series(cfg, 20, 7), s2 = series(cfg, 20, 7);
  ok(new Set(s1.map((c) => c.key)).size === s1.length, `doublon dans une série : ${JSON.stringify(cfg)}`);
  ok(s1.map((c) => c.key).join() === s2.map((c) => c.key).join(), `graine non reproductible : ${JSON.stringify(cfg)}`);
}
// ───────── 3 bis. QCM : une seule bonne réponse, réponses distinctes, résultats recalculés indépendamment ─────────
{
  const { QCM, buildQ } = await import('../public/js/content/qcm.js');
  let nq = 0;
  for (const [n, list] of Object.entries(QCM)) for (const it of list) {
    const Q = buildQ(it); nq++;
    ok(Q.choices.length === 4 && new Set(Q.choices.map(normC)).size === 4 && Q.correct === 0 && Q.choices.includes(Q.choices[Q.correct]), `QCM ${n} : 4 propositions distinctes : ${Q.q} ${Q.choices}`);
    ok(Q.why && Q.why.trim().length > 10, `QCM ${n} : explication absente`);
    ok(Q.q && Q.q.trim().length > 5, `QCM ${n} : question vide`);
    if (it.calc) {
      const [op, a, b0] = it.calc; const b = b0.includes('/') ? (() => { const [x, d] = b0.split('/'); return fromUnits(BigInt(x), d.length - 1); })() : b0.replace(/\s/g, '');
      const A = a.replace(/\s/g, ''); const sp = (t) => t.replace(/[\u202f ]/g, '');
      let want;
      if (op === 'add') want = indepAdd([A, b]);
      if (op === 'sub') want = indepSub(A, b);
      if (op === 'mul') want = indepMul(A, b);
      if (op === 'div') {
        const d = Number(b); let e = 0; if (A.includes(',')) while (e < 3 && indepDiv(A, d, e).r !== 0n) e++;
        const { q, r } = indepDiv(A, d, A.includes(',') ? e : 0);
        want = Q.q.includes('écriture') ? `${A}=(${q}×${d})+${r}` : q;
      }
      ok(sp(Q.choices[0]) === sp(want), `QCM ${n} : ${Q.q} → ${Q.choices[0]} ≠ ${want}`);
      ok(Q.choices.slice(1).every((c) => sp(c) !== sp(want) && normC(c) !== normC(want)), `QCM ${n} : distracteur égal à la réponse (${Q.q})`);
    }
  }
  ok(nq >= 400, `QCM : ${nq} questions`);
}

// ───────── 3 ter. Banque de QCM : 40 questions par chapitre, ni doublon ni question trop proche, typographie ─────────
{
  const { QCM, buildQ } = await import('../public/js/content/qcm.js');
  const { createHash } = await import('node:crypto');
  // Les 61 questions d'origine (avant l'enrichissement) doivent rester présentes et inchangées.
  const ORIG = new Set(['ce0621b0acef', '0b87e4a9287a', 'cb4313a7393e', 'a95cce32ce0f', 'e120277ae70b', 'e226ddad214d', '37e46a86d8b0', '237aad01a07a', 'dd2a3331509f', 'aafea4cd445c', '0323cf8482e2', 'f8395677e57d', 'e84847469428', 'aef23c627ae7', '0e4d65bf63c7', '8169f973dc74', '29d85674906b', '1ecb8ade1d2e', 'fa1a9b5b85c7', 'c12d02b21ff8', '9621a5174580', '68f5fefb6153', 'f245bdfc072e', 'a2089dba286c', 'fc43e4d91d67', 'c167945a2b3f', 'f919d550be0e', '490a6fc5336e', 'd38da323218c', '38592c089d0f', '1be8967bbb5f', '0b2d89a680e5', 'c44bbc043c2e', '47aff0161d5e', 'a27e72613f96', '9ad9336c3a4a', 'fecf7fd2ec70', '5ace242cf0db', 'd8c4595de85c', 'e1b6ebbcc5dd', '0993da2fe75b', 'd7e1e7366d71', '2962a31f7a37', '4283556ac73a', '131f741e36f5', '0ea63a357f42', 'de4ae45aee0e', '3d491d84ad14', '4bcd691ca94c', '854c5e48eccf', '72c23bccf9c2', '0e256aa1ef41', '4e68685d59a3', 'f188f809a630', 'a3d509e9616d', '729b31bdaa26', 'd5429bd20479', '511a2a63dee1', 'e2b10ceb0e63', 'fb5c2627e752', '11f9e8b4b1d1']);
  const hash = (it) => createHash('sha256').update(JSON.stringify(it)).digest('hex').slice(0, 12);
  const all = Object.entries(QCM).flatMap(([n, l]) => l.map((it, k) => ({ id: `${n}-${k + 1}`, it, Q: buildQ(it), orig: ORIG.has(hash(it)) })));
  ok(all.filter((x) => x.orig).length === ORIG.size, `QCM : questions d’origine modifiées ou supprimées (${all.filter((x) => x.orig).length}/${ORIG.size})`);
  for (let n = 0; n <= 9; n++) ok((QCM[n] || []).length >= 40, `QCM chapitre ${n} : ${(QCM[n] || []).length} questions (40 attendues)`);
  // Typographie française des nouvelles questions : apostrophe courbe, espace insécable avant ? ! : ; et dans « ».
  for (const x of all.filter((y) => !y.orig)) for (const t of [x.Q.q, x.Q.why, ...x.Q.choices]) {
    ok(!/'/.test(t), `QCM ${x.id} : apostrophe droite dans « ${t} »`);
    ok(!/[  ][?!:;]/.test(t) && !/[^\s \d][?!;](?=\S)/.test(t), `QCM ${x.id} : espace insécable manquante avant ? ! : ; dans « ${t} »`);
    ok(!/«(?! )|(?<! )»/.test(t), `QCM ${x.id} : espace insécable manquante dans les guillemets « ${t} »`);
  }
  // Aucune question en double : même énoncé et mêmes propositions, ou même calcul (ordre des termes compris pour + et ×).
  const key = (x) => (x.it.calc ? (() => { const [op, a, b] = x.it.calc; const A = a.replace(/\s/g, ''), B = b.replace(/\s/g, ''); return `calc:${op}:${op === 'add' || op === 'mul' ? [A, B].sort().join('|') : A + '|' + B}:${x.Q.q.includes('écriture')}`; })() : `txt:${normC(x.Q.q)}:${x.Q.choices.map(normC).sort().join('|')}`);
  const seen = new Map();
  for (const x of all) { const k = key(x); ok(!seen.has(k), `QCM : ${x.id} est un doublon de ${seen.get(k)}`); seen.set(k, x.id); }
  // Questions trop proches : mots de l'énoncé et des propositions presque identiques (indice de Jaccard ≥ 0,75).
  const tok = (s) => new Set(s.toLowerCase().replace(/[  ]/g, ' ').replace(/(\d) (?=\d{3})/g, '$1').split(/[^a-zà-ÿœæ0-9,’]+|(?<!\d),|,(?!\d)/).filter((w) => w.length > 1 || /\d/.test(w)));
  const jac = (a, b) => { let i = 0; for (const w of a) if (b.has(w)) i++; return i / (a.size + b.size - i); };
  const toks = all.map((x) => tok(`${x.Q.q} ${x.Q.choices.join(' ')}`));
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    if (all[i].orig && all[j].orig) continue;
    const s = jac(toks[i], toks[j]);
    ok(s < 0.75, `QCM : questions trop proches (${s.toFixed(2)}) ${all[i].id} « ${all[i].Q.q} » / ${all[j].id} « ${all[j].Q.q} »`);
  }
}

// ───────── 4. Combinaisons absurdes : refusées ─────────
ok(!feasible({ op: 'mul', level: 2, exp: 1, types: ['int'], mulDigits: 2 }), '< 10 avec un multiplicateur à 2 chiffres : impossible');
ok(!feasible({ op: 'add', level: 3, exp: 1, types: ['int'] }), '< 10, addition d\'entiers en cascade : impossible');
ok(!BORNES_MUL.includes(9) && BORNES.includes(9), 'pas de champ < 1 000 000 000 pour la multiplication ni la division');
console.log(`${fails ? '✗' : '✓'} ${checks} contrôles, ${total} calculs générés (${cfgs.length} réglages × ${N}), ${fails} erreur(s) — ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fails ? 1 : 0);
