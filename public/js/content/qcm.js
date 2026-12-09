// QCM de révision (« Réviser »), notion par notion, À VALIDER par l'enseignante (README).
// Deux sortes de questions :
//   • texte : { q, choix: [juste, faux…], why }           (la première réponse est la bonne ; l'ordre est mélangé à l'affichage)
//   • calcul : { calc: [op, a, b], errs: [...], q?, why } (la bonne réponse et les distracteurs sont CALCULÉS : erreurs typiques)
// Difficulté progressive : vocabulaire → règle de la méthode → calcul (piège classique).
import { parseDec, fmt, scaleTo, norm, P10 } from '../pose/num.js';

const T = (q, choix, why) => ({ q, choix, why });
const C = (calc, errs, why, q) => ({ calc, errs, why, q });

export const QCM = {
  0: [
    T('Comment appelle-t-on le résultat d’une addition ?', ['la somme', 'la différence', 'le produit', 'le quotient'], 'Le résultat d’une addition est la somme ; celui d’une soustraction, la différence.'),
    T('Comment appelle-t-on le résultat d’une soustraction ?', ['la différence', 'la somme', 'le reste', 'le produit'], 'Le résultat d’une soustraction est la différence.'),
    T('Par quelle colonne commence-t-on une addition posée ?', ['par les unités, à droite', 'par les centaines, à gauche', 'par la plus grande colonne', 'peu importe'], 'On calcule de droite à gauche : on commence par les unités.'),
    T('Dans 7 + 8 = 15 (colonne des unités), que fait-on ?', ['j’écris 5 et je retiens 1 dizaine', 'j’écris 15 dans la colonne', 'j’écris 1 et je retiens 5', 'j’écris 5 et j’oublie le 1'], 'Si la somme est 10 ou plus, j’écris le chiffre des unités et la retenue va au-dessus de la colonne des dizaines.'),
    T('Dans une soustraction, le chiffre du haut est plus petit que celui du bas. Que fait-on ?', ['j’emprunte 1 dizaine à la colonne de gauche', 'j’inverse les deux chiffres', 'j’écris 0', 'je soustrais le petit du grand'], 'Méthode de l’emprunt : 1 dizaine devient 10 unités. (Avec l’écart constant : j’ajoute 10 en haut et 1 en bas.)'),
    C(['add', '248', '325'], ['sansRetenue', 'retenueEnTrop'], 'Unités : 8 + 5 = 13, j’écris 3 et je retiens 1. Dizaines : 4 + 2 + 1 = 7. Centaines : 2 + 3 = 5.'),
    C(['sub', '356', '228'], ['petitMoinsGrand', 'empruntNonCompte'], 'Unités : 6 < 8, j’emprunte 1 dizaine : 16 − 8 = 8. Dizaines : 4 − 2 = 2. Centaines : 3 − 2 = 1.'),
    C(['sub', '9 000', '4 276'], ['petitMoinsGrand', 'empruntNonCompte'], 'On ne peut rien emprunter à un 0 : on va chercher 1 millier, les 0 deviennent 9 et les unités 10.'),
  ],
  1: [
    T('Qu’est-ce qu’un nombre entier ?', ['un nombre sans partie décimale', 'un nombre avec une virgule', 'un nombre plus grand que 100', 'une fraction'], 'Un nombre entier n’a pas de partie décimale.'),
    T('Comment écrire 7 pour l’additionner à 0,50 ?', ['7,00', '0,07', '7,5', '70'], 'Un nombre entier peut toujours s’écrire avec une virgule : 7 = 7,00.'),
    T('Quel est le nombre décimal égal à 23/100 ?', ['0,23', '2,3', '23,100', '0,023'], '23 centièmes = 0,23 : 2 dixièmes et 3 centièmes.'),
    T('Que fait-on d’abord pour calculer 5 + 3/100 ?', ['je transforme la fraction : 3/100 = 0,03', 'j’additionne 5 et 3', 'j’additionne 5 et 100', 'je pose 5 sous le 3'], 'Je transforme d’abord la fraction décimale, puis j’aligne les virgules.'),
    C(['add', '24', '3,18'], ['virguleNonAlignee'], 'J’écris 24 = 24,00 et j’aligne les virgules : 24,00 + 3,18 = 27,18.'),
    C(['add', '7', '5/10'], ['fractionMal'], '5/10 = 0,5 ; 7,0 + 0,5 = 7,5.'),
    C(['add', '18', '4,25'], ['virguleNonAlignee'], '18,00 + 4,25 = 22,25.'),
  ],
  2: [
    T('Que faut-il aligner pour additionner deux nombres décimaux ?', ['les virgules', 'les premiers chiffres à gauche', 'les derniers chiffres à droite', 'rien de particulier'], 'Les virgules sont l’une sous l’autre : ainsi les unités, les dixièmes, les centièmes… sont alignés.'),
    T('Quelle égalité est vraie ?', ['8,5 = 8,50', '8,5 = 8,05', '8,5 = 85', '8,50 = 8,500 0'], 'Les zéros après la dernière décimale ne changent pas la valeur : 8,5 = 8,50 = 8,500.'),
    T('Où écrit-on une retenue ?', ['au-dessus de la colonne suivante, à gauche', 'sous le résultat', 'au-dessus de la même colonne', 'on ne l’écrit pas'], 'La retenue « monte » d’une colonne vers la gauche.'),
    C(['add', '12,82', '7,39'], ['sansRetenue', 'virgulePerdue'], 'Centièmes : 2 + 9 = 11 ; dixièmes : 8 + 3 + 1 = 12 ; unités : 2 + 7 + 1 = 10 ; dizaines : 1 + 1 = 2.'),
    C(['add', '4,45', '0,8'], ['virguleNonAlignee', 'sansRetenue'], '0,8 = 0,80 ; 4,45 + 0,80 = 5,25.'),
    C(['add', '39,5', '99,99'], ['virguleNonAlignee', 'sansRetenue'], '39,50 + 99,99 = 139,49.'),
  ],
  3: [
    T('Dans 43,40 − 17,32, comment s’appelle 17,32 ?', ['le soustrait', 'le minuende', 'la différence', 'le reste'], 'Le minuende est le nombre dont on enlève (43,40) ; le soustrait est le nombre que l’on enlève (17,32).'),
    T('Que fait-on avant de calculer 18 − 2,93 ?', ['j’écris 18 = 18,00', 'je pose 2,93 au-dessus', 'j’enlève la virgule de 2,93', 'je calcule 18 − 2'], 'J’ajoute des zéros pour avoir autant de chiffres après la virgule : 18,00 − 2,93.'),
    T('Avec la méthode de l’écart constant, que fait-on quand on ne peut pas soustraire ?', ['j’ajoute 10 en haut et 1 en bas dans la colonne de gauche', 'j’enlève 1 en haut et en bas', 'j’ajoute 10 en haut seulement', 'j’échange les deux nombres'], 'On ajoute la même quantité aux deux nombres : l’écart (la différence) ne change pas.'),
    C(['sub', '12,82', '7,39'], ['petitMoinsGrand', 'empruntNonCompte'], 'Centièmes : 12 − 9 = 3 ; dixièmes : 7 − 3 = 4 ; unités : 11 − 7 = 4 : 5,43.'),
    C(['sub', '18', '2,93'], ['virguleNonAlignee', 'petitMoinsGrand'], '18,00 − 2,93 = 15,07.'),
    C(['sub', '26,45', '18,4'], ['virguleNonAlignee', 'petitMoinsGrand'], '26,45 − 18,40 = 8,05.'),
  ],
  4: [
    T('Dans 248 × 325, comment s’appelle 325 ?', ['le multiplicateur', 'le multiplicande', 'le produit', 'le facteur commun'], 'Le multiplicande est le nombre que l’on multiplie (248) ; le multiplicateur est le nombre par lequel on multiplie (325).'),
    T('Que sont les produits intermédiaires ?', ['les résultats de chaque ligne du calcul', 'les retenues', 'le résultat final', 'les tables de multiplication'], 'Chaque ligne (248 × 5, 248 × 20, 248 × 300) donne un produit intermédiaire ; on les additionne.'),
    T('Pourquoi décale-t-on la 2e ligne de 248 × 325 ?', ['parce qu’on multiplie par 2 dizaines, soit 20', 'pour que ce soit joli', 'parce que 2 est plus petit que 5', 'parce qu’on a une retenue'], '× 5 : pas de décalage ; × 20 : une colonne (un zéro) ; × 300 : deux colonnes (deux zéros).'),
    C(['mul', '248', '325'], ['sansDecalage', 'oubliRetenueMul'], '248 × 5 = 1 240 ; 248 × 20 = 4 960 ; 248 × 300 = 74 400 ; total 80 600.'),
    C(['mul', '709', '5'], ['oubliRetenueMul', 'zeroOublieMul'], '9 × 5 = 45 (je retiens 4) ; 0 × 5 + 4 = 4 ; 7 × 5 = 35 : 3 545.'),
    C(['mul', '324', '12'], ['sansDecalage', 'oubliRetenueMul'], '324 × 2 = 648 ; 324 × 10 = 3 240 ; 648 + 3 240 = 3 888.'),
  ],
  5: [
    T('Pour calculer 3,25 × 3, que fait-on d’abord ?', ['je multiplie 325 × 3 sans m’occuper de la virgule', 'je place la virgule', 'je multiplie 3 × 3 seulement', 'j’arrondis 3,25 à 3'], 'On calcule d’abord, puis on place la virgule.'),
    T('Combien de chiffres après la virgule dans le résultat de 2,08 × 876 ?', ['2', '1', '3', '0'], '2,08 a 2 chiffres après la virgule et 876 n’en a pas : le produit en a 2.'),
    C(['mul', '3,25', '3'], ['virguleMauvaise', 'oubliRetenueMul'], '325 × 3 = 975 ; 2 chiffres après la virgule : 9,75.'),
    C(['mul', '3,25', '23'], ['virguleMauvaise', 'sansDecalage'], '325 × 23 = 7 475 ; 2 chiffres après la virgule : 74,75.'),
    C(['mul', '876', '2,08'], ['virguleMauvaise', 'zeroOublieMul'], '876 × 208 = 182 208 ; 2 chiffres après la virgule : 1 822,08.'),
  ],
  6: [
    T('Dans 120,9 × 3,7, combien de chiffres après la virgule aura le produit ?', ['2', '1', '3', '4'], '1 chiffre après la virgule dans 120,9 et 1 dans 3,7 : 1 + 1 = 2.'),
    T('Quand place-t-on la virgule dans une multiplication de décimaux ?', ['à la fin, après avoir terminé le calcul', 'au début', 'après la première ligne', 'jamais'], 'Erreur fréquente : placer la virgule avant de finir le calcul.'),
    T('Comment appelle-t-on les nombres que l’on multiplie ?', ['les facteurs', 'les termes', 'les produits', 'les quotients'], 'Dans 120,9 × 3,7, 120,9 et 3,7 sont les facteurs ; le résultat est le produit.'),
    C(['mul', '120,9', '3,7'], ['virguleMauvaise', 'sansDecalage'], '1 209 × 37 = 44 733 ; 2 chiffres après la virgule : 447,33.'),
    C(['mul', '2,6', '0,75'], ['virguleMauvaise', 'sansDecalage'], '26 × 75 = 1 950 ; 3 chiffres après la virgule : 1,950 = 1,95.'),
    C(['mul', '1,25', '0,4'], ['virguleMauvaise'], '125 × 4 = 500 ; 3 chiffres après la virgule : 0,500 = 0,5.'),
  ],
  7: [
    T('Dans une division, comment s’appelle le nombre que l’on partage ?', ['le dividende', 'le diviseur', 'le quotient', 'le reste'], 'On partage le dividende en groupes de la taille du diviseur.'),
    T('Que représente le quotient ?', ['le nombre de groupes complets', 'ce qu’il reste', 'la taille d’un groupe', 'le nombre total d’objets'], 'Le quotient est le nombre de groupes complets ; le reste est ce qui ne forme pas un groupe complet.'),
    T('Le reste d’une division peut-il être plus grand que le diviseur ?', ['non, il est toujours plus petit', 'oui, toujours', 'oui, parfois', 'il est toujours égal au diviseur'], 'S’il était plus grand ou égal, on pourrait faire encore un groupe.'),
    C(['div', '59', '8'], ['resteTropGrand', 'multipleTropGrand'], '7 × 8 = 56 et 59 − 56 = 3 : 59 = (7 × 8) + 3.', 'Quelle écriture est juste pour 59 ÷ 8 ?'),
    T('59 timbres, carnets de 8 : combien de carnets acheter pour avoir assez de timbres ?', ['8 carnets', '7 carnets', '3 carnets', '9 carnets'], '7 carnets ne donnent que 56 timbres : il en manque 3, il faut un carnet de plus.'),
    T('22 joueurs, équipes de 5 : combien d’équipes complètes ?', ['4', '5', '2', '17'], '22 = (4 × 5) + 2 : 4 équipes complètes, 2 joueurs restent.'),
  ],
  8: [
    T('Que fait-on quand le premier chiffre du dividende est plus petit que le diviseur ?', ['je prends les deux premiers chiffres', 'j’écris 0 et j’arrête', 'je change de diviseur', 'je prends le dernier chiffre'], 'Pour 1 074 ÷ 7 : 1 < 7, je prends 10.'),
    T('Après avoir soustrait, que fait-on ?', ['j’abaisse le chiffre suivant', 'j’écris le reste au quotient', 'je recommence depuis le début', 'je multiplie le reste'], 'J’abaisse le chiffre suivant, puis je recommence jusqu’à la fin.'),
    T('Quelle égalité permet de vérifier une division ?', ['D = (q × d) + r', 'D = q + d + r', 'D = (q + d) × r', 'D = q × r'], 'Dividende = (quotient × diviseur) + reste, avec reste < diviseur.'),
    C(['div', '964', '4'], ['zeroOublieDiv'], '9 ÷ 4 = 2 reste 1 ; 16 ÷ 4 = 4 reste 0 ; 4 ÷ 4 = 1 : 241.', 'Quel est le quotient de 964 ÷ 4 ?'),
    C(['div', '9 456', '7'], ['zeroOublieDiv'], '9 456 = (1 350 × 7) + 6 : au dernier chiffre, 6 ÷ 7 = 0, on écrit 0 au quotient.', 'Quel est le quotient de 9 456 ÷ 7 ?'),
    C(['div', '1 074', '7'], ['resteTropGrand', 'multipleTropGrand'], '1 074 = (153 × 7) + 3.', 'Quelle écriture est juste pour 1 074 ÷ 7 ?'),
  ],
  9: [
    T('Quand place-t-on la virgule dans le quotient ?', ['quand j’abaisse le chiffre des dixièmes', 'à la fin du calcul', 'au début, avant de calculer', 'jamais'], 'Lorsque j’abaisse le chiffre des dixièmes, je place immédiatement la virgule dans le quotient.'),
    T('148,4 ÷ 5 : il reste 4 après les dixièmes. Que fait-on ?', ['j’ajoute un zéro (148,40) et je continue', 'je m’arrête, le reste est 4', 'je recommence', 'j’efface la virgule'], 'Le quotient peut être décimal : je poursuis la division en ajoutant un zéro après la virgule.'),
    C(['div', '148,4', '5'], ['virguleQuotient', 'zeroOublieDiv'], '14 ÷ 5 = 2 r 4 ; 48 ÷ 5 = 9 r 3 ; virgule ; 34 ÷ 5 = 6 r 4 ; 40 ÷ 5 = 8 : 29,68.', 'Quel est le quotient de 148,4 ÷ 5 ?'),
    C(['div', '75,25', '5'], ['zeroOublieDiv', 'virguleQuotient'], '7 ÷ 5 = 1 r 2 ; 25 ÷ 5 = 5 ; virgule ; 2 ÷ 5 = 0 ; 25 ÷ 5 = 5 : 15,05.', 'Quel est le quotient de 75,25 ÷ 5 ?'),
    C(['div', '45,6', '3'], ['virguleQuotient'], '4 ÷ 3 = 1 r 1 ; 15 ÷ 3 = 5 ; virgule ; 6 ÷ 3 = 2 : 15,2.', 'Quel est le quotient de 45,6 ÷ 3 ?'),
  ],
};

// ───────── Réponses et distracteurs calculés (BigInt) ─────────
const fracDec = (s) => { const m = s.match(/^(\d+)\/(10+)$/); return m ? fmt({ m: BigInt(m[1]), s: m[2].length - 1 }) : s; };
const D = (s) => parseDec(fracDec(s));
const digitsR = (x, S) => scaleTo(x, S).m.toString().split('').reverse().map(Number);
const F = (m, s) => fmt(norm({ m, s }));
export function answerOf([op, a, b]) {
  const A = D(a), B = D(b);
  if (op === 'add') { const S = Math.max(A.s, B.s); return F(scaleTo(A, S).m + scaleTo(B, S).m, S); }
  if (op === 'sub') { const S = Math.max(A.s, B.s); return F(scaleTo(A, S).m - scaleTo(B, S).m, S); }
  if (op === 'mul') return F(A.m * B.m, A.s + B.s);
  // division : quotient exact (décimal) ou euclidien
  const d = B.m; let S = A.s; let u = A.m;
  if (S) while (u % d !== 0n && S < A.s + 3) { u *= 10n; S++; }
  return { q: F(u / d, S), r: S ? 0n : A.m % d };
}
const ERR = {
  sansRetenue: ([, a, b]) => { const A = D(a), B = D(b), S = Math.max(A.s, B.s); const x = digitsR(A, S), y = digitsR(B, S); const n = Math.max(x.length, y.length); let s = ''; for (let i = n - 1; i >= 0; i--) s += String(((x[i] || 0) + (y[i] || 0)) % 10); return F(BigInt(s), S); },
  retenueEnTrop: ([, a, b]) => { const A = D(a), B = D(b), S = Math.max(A.s, B.s); return F(scaleTo(A, S).m + scaleTo(B, S).m + 100n, S); },
  virguleNonAlignee: ([, a, b], op) => { const A = D(a), B = D(b); const S = Math.max(A.s, B.s); const v = op === 'add' ? A.m + B.m : A.m - B.m; return v > 0n ? F(v, S) : null; },
  virgulePerdue: ([, a, b]) => { const A = D(a), B = D(b), S = Math.max(A.s, B.s); return F(scaleTo(A, S).m + scaleTo(B, S).m, 0); },
  fractionMal: ([, a, b]) => { const m = b.match(/^(\d+)\//); return m ? String(BigInt(a) + BigInt(m[1])) : null; },
  petitMoinsGrand: ([, a, b]) => { const A = D(a), B = D(b), S = Math.max(A.s, B.s); const x = digitsR(A, S), y = digitsR(B, S); let s = ''; for (let i = x.length - 1; i >= 0; i--) s += String(Math.abs(x[i] - (y[i] || 0))); return F(BigInt(s), S); },
  empruntNonCompte: ([, a, b]) => { const A = D(a), B = D(b), S = Math.max(A.s, B.s); const x = digitsR(A, S), y = digitsR(B, S); let s = ''; for (let i = x.length - 1; i >= 0; i--) { const t = x[i], u = y[i] || 0; s += String(t >= u ? t - u : t + 10 - u); } return F(BigInt(s), S); },
  sansDecalage: ([, a, b]) => { let A = D(a).m.toString(), B = D(b).m.toString(); if (B.length > A.length) [A, B] = [B, A]; const S = D(a).s + D(b).s; const v = [...B].reduce((t, c) => t + BigInt(A) * BigInt(c), 0n); return F(v, S); },
  oubliRetenueMul: ([, a, b]) => { let A = D(a).m.toString(), B = D(b).m.toString(); if (B.length > A.length) [A, B] = [B, A]; const S = D(a).s + D(b).s; let tot = 0n; [...B].reverse().forEach((c, k) => { let s = ''; for (const ac of A) s += String((Number(ac) * Number(c)) % 10); tot += BigInt(s) * P10(k); }); return F(tot, S); },
  zeroOublieMul: ([, a, b]) => { const r = answerOf(['mul', a, b]); const t = r.replace(/0(?=\d)/, ''); return t !== r ? t : null; },
  virguleMauvaise: ([, a, b]) => { const A = D(a), B = D(b); return F(A.m * B.m, Math.max(A.s, B.s) === A.s + B.s ? A.s + B.s + 1 : Math.max(A.s, B.s)); },
  zeroOublieDiv: (c) => { const { q } = answerOf(c); const [i, f = ''] = q.replace(/\D(?=\d{3})/g, '').split(','); const all = i + f; const k = all.lastIndexOf('0'); if (k <= 0) return null; const m = all.slice(0, k) + all.slice(k + 1); const s = k < i.length ? f.length : f.length - 1; return fmt(norm({ m: BigInt(m), s })); },
  virguleQuotient: (c) => { const { q } = answerOf(c); const [i, f] = q.split(','); return f ? `${i.slice(0, -1) || '0'},${i.slice(-1)}${f}` : null; },
  resteTropGrand: () => null, multipleTropGrand: () => null, // traités dans les écritures D = (q × d) + r
};
const eqText = (D0, q, d, r) => `${D0} = (${q} × ${d}) + ${r}`;

/** Construit une question affichable : { q, choices[], correct, why }. */
export function buildQ(item) {
  if (!item.calc) return { q: item.q, choices: [...item.choix], correct: 0, why: item.why };
  const [op, a, b] = item.calc;
  const sign = { add: '+', sub: '−', mul: '×', div: '÷' }[op];
  const shown = `${a} ${sign} ${b}`.replace(/(\d)(\d{3})(?!\d)/g, '$1 $2');
  if (op === 'div') {
    const { q, r } = answerOf(item.calc);
    const d = b, D0 = fmt(D(a));
    if (item.errs.some((e) => e === 'resteTropGrand' || e === 'multipleTropGrand')) {
      const qn = BigInt(q.replace(/\D/g, '')), dn = BigInt(d), rn = BigInt(r);
      const good = eqText(D0, fmt({ m: qn, s: 0 }), d, String(rn));
      const wrong = [eqText(D0, fmt({ m: qn - 1n, s: 0 }), d, String(rn + dn)), `${eqText(D0, fmt({ m: qn + 1n, s: 0 }), d, '…')} (${fmt({ m: (qn + 1n) * dn, s: 0 })} > ${D0})`, eqText(D0, fmt({ m: qn, s: 0 }), d, String(rn + 1n))];
      return { q: item.q || `Quelle écriture est juste pour ${shown} ?`, choices: [good, ...wrong], correct: 0, why: item.why };
    }
    const good = q, wrong = [...new Set(item.errs.map((e) => ERR[e](item.calc)).filter((x) => x && x !== good))];
    const gq = BigInt(good.replace(/\D/g, '')), gsd = (good.split(',')[1] || '').length;
    const extra = [fmt(norm({ m: gq + 1n, s: gsd })), fmt(norm({ m: gq * 10n, s: gsd })), fmt(norm({ m: gq - 1n, s: gsd }))];
    for (const x of extra) if (wrong.length < 3 && x !== good && !wrong.includes(x)) wrong.push(x);
    return { q: item.q || `Quel est le quotient de ${shown} ?`, choices: [good, ...wrong.slice(0, 3)], correct: 0, why: item.why };
  }
  const good = answerOf(item.calc);
  const wrong = [...new Set(item.errs.map((e) => ERR[e](item.calc, op)).filter((x) => x && x !== good))];
  // complément : erreur d'une unité sur le dernier rang (erreur de table)
  const gs = (good.split(',')[1] || '').length, gm = BigInt(good.replace(/\D/g, ''));
  for (const m of [gm + 10n, gm - 1n, gm + 1n]) { const x = fmt(norm({ m, s: gs })); if (wrong.length < 3 && x !== good && !wrong.includes(x)) wrong.push(x); }
  return { q: item.q || `Combien font ${shown} ?`, choices: [good, ...wrong.slice(0, 3)], correct: 0, why: item.why };
}
export const allQ = () => Object.entries(QCM).flatMap(([n, l]) => l.map((it, k) => ({ notion: n, k, ...buildQ(it) })));
