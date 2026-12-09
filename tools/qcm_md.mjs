#!/usr/bin/env node
// Liste des QCM à valider, notion par notion (QCM-a-valider.md).   node tools/qcm_md.mjs
import { writeFileSync } from 'node:fs';
import { QCM, buildQ } from '../public/js/content/qcm.js';
import { NOTIONS } from '../public/js/content/notions.js';
let md = '# QCM de révision — à valider notion par notion\n\nLa première réponse de chaque question est la bonne (l’ordre est mélangé à l’écran). Les réponses chiffrées et leurs distracteurs (erreurs typiques) sont calculés par le programme et recalculés par les tests.\n';
for (const n of NOTIONS) {
  md += `\n## Notion ${n.n} · ${n.title}\n`;
  QCM[n.n].forEach((it, k) => {
    const Q = buildQ(it);
    md += `\n**${k + 1}. ${Q.q}**\n- ✅ ${Q.choices[0]}\n${Q.choices.slice(1).map((c) => `- ✗ ${c}`).join('\n')}\n- *À retenir :* ${Q.why}${it.errs ? `\n- *Distracteurs :* ${it.errs.join(', ')}` : ''}\n`;
  });
}
writeFileSync('QCM-a-valider.md', md.replace(/ /g, ' '));
console.log('✓ QCM-a-valider.md');
