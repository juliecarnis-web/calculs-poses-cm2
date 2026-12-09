# Tests dans un vrai navigateur (Playwright, Chromium).
#   python3 -m http.server -d public 8765 &      puis      python3 tests/e2e.py
#   BEX=http://localhost:8766/proto-bex.html python3 tests/e2e.py   (ajoute les contrôles des BEX du prototype)
import os, sys, json
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8765/')
BEX = os.environ.get('BEX')
fails, checks = [], 0
def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg); print('✗', msg)

def page(b, w=1366, h=900):
    pg = b.new_page(viewport={'width': w, 'height': h})
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.on('console', lambda m: pg.errs.append(m.text) if m.type == 'error' else None)
    return pg

def setup(pg, hashpath, chips):
    pg.goto(BASE + '#accueil'); pg.evaluate('localStorage.clear()'); pg.goto(BASE + hashpath); pg.wait_for_timeout(200)
    for g, v in chips:
        pg.click(f'.chip[data-g="{g}"][data-v="{v}"]')

GRID = '() => { const g = globalThis.__poseGrid; return g.L.order.map((id) => ({ id, v: g.L.cells[id].v, slot: g.L.cells[id].slot })); }'

def fill_by_click(pg, cells):
    for c in cells:
        pg.click(f'.pg .ic[data-id="{c["id"]}"]')
        if c['v']:
            pg.keyboard.type(c['v'])

CASES = [
    ('addition entiers N2', [('op', 'add'), ('level', '2'), ('exp', '4')]),
    ('addition décimaux N3', [('op', 'add'), ('types', 'dec'), ('types', 'int'), ('level', '3'), ('exp', '3'), ('decs', '2')]),
    ('soustraction cassage N3', [('op', 'sub'), ('level', '3'), ('exp', '4')]),
    ('soustraction écart N3 mixte', [('op', 'sub'), ('subMethod', 'ecart'), ('types', 'mix'), ('types', 'int'), ('level', '3'), ('exp', '3'), ('decs', '2')]),
    ('multiplication 2 chiffres N3', [('op', 'mul'), ('mulDigits', '2'), ('level', '3'), ('exp', '4')]),
    ('multiplication décimaux cases barrées', [('op', 'mul'), ('types', 'dec'), ('types', 'int'), ('mulDigits', '2'), ('shift', 'barre'), ('level', '2'), ('exp', '2'), ('decs', '2')]),
    ('division avec reste N3', [('op', 'div'), ('level', '3'), ('exp', '4')]),
    ('division décimale N2', [('op', 'div'), ('divMode', 'decimal'), ('level', '2'), ('exp', '3'), ('decs', '2')]),
]

with sync_playwright() as p:
    b = p.chromium.launch()
    # ── 1. Saisie complète et correcte de chaque opération (retenues comprises) : validée
    for name, chips in CASES:
        pg = page(b)
        setup(pg, '#entrainer', chips)
        pg.click('#go'); pg.wait_for_selector('.pg .ic')
        cells = pg.evaluate(GRID)
        fill_by_click(pg, cells)
        pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
        ok(pg.locator('.fbk.ok').count() == 1, f'{name} : saisie juste non validée')
        # ── 2. saisie erronée : détectée à la bonne case
        pg.click('#nxt'); pg.wait_for_selector('.pg .ic')
        cells = pg.evaluate(GRID)
        digits = [c for c in cells if c['v'] and c['slot'] == 'main']
        bad = digits[len(digits) // 2]
        for c in cells:
            if c['id'] == bad['id']: c = {**c, 'v': str((int(c['v']) + 1) % 10)}
            pg.click(f'.pg .ic[data-id="{c["id"]}"]')
            if c['v']: pg.keyboard.type(c['v'])
        pg.click('#ver'); pg.wait_for_timeout(100)
        badids = pg.eval_on_selector_all('.pg .ic.bad', 'els => els.map((e) => Number(e.dataset.id))')
        ok(badids == [bad['id']], f'{name} : erreur signalée en {badids} au lieu de {bad["id"]}')
        ok(pg.locator('.fbk.ko').count() == 1, f'{name} : message d\'erreur absent')
        pg.click('#hint2'); ok('💡' in pg.inner_text('#fb'), f'{name} : indice absent')
        # correction pas à pas jusqu'au bout
        pg.click('#corr'); pg.click('#sall')
        ok(pg.locator('.pg.corr').count() == 1, f'{name} : correction absente')
        if 'soustraction' in name: pg.click('#oth'); ok(pg.locator('#other .pg').count() == 1, f'{name} : l’autre méthode n’est pas montrée')
        ok(not pg.errs, f'{name} : erreurs JS {pg.errs}')
        pg.close()

    # ── 3. Clavier seul (saisie automatique case après case) et pavé numérique
    pg = page(b)
    setup(pg, '#entrainer', [('op', 'add'), ('level', '1'), ('exp', '3')])
    pg.click('#go'); pg.wait_for_selector('.pg .ic')
    cells = pg.evaluate(GRID)
    for c in cells:  # l'ordre du calcul : chiffre, puis case suivante automatiquement (Tab pour une case vide)
        if c['v']: pg.keyboard.type(c['v'])
        else: pg.keyboard.press('Tab')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(80)
    ok(pg.locator('.fbk.ok').count() == 1, 'clavier seul : addition non validée')
    pg.click('#nxt'); pg.wait_for_selector('.pg .ic')
    cells = pg.evaluate(GRID)
    pg.click(f'.pg .ic[data-id="{cells[0]["id"]}"]')
    for c in cells:
        if c['v']: pg.click(f'.pad button[data-k="{c["v"]}"]')
        else: pg.click('.pad button[data-k="Next"]')
    pg.click('#ver'); pg.wait_for_timeout(80)
    ok(pg.locator('.fbk.ok').count() == 1, 'pavé numérique : addition non validée')
    ok(not pg.errs, f'clavier/pavé : erreurs JS {pg.errs}')
    pg.close()

    # ── 4. TNI : sans défilement, aucun texte sous 16 px (correction comprise)
    MINFS = '''() => Math.min(...[...document.querySelectorAll('.flash *')].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)))'''
    SCROLL = '''() => { const d = document.documentElement; const over = [...document.querySelectorAll('.flash .gwrap, .flash .pcol, .flash .pcols, .flash')].some((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); return d.scrollHeight > innerHeight + 1 || d.scrollWidth > innerWidth + 1 || over; }'''
    for (w, h) in [(1920, 1080), (1366, 768)]:
        for name, chips in CASES:
            pg = page(b, w, h)
            setup(pg, '#classe', chips + [('exp', '6' if 'multiplication 2' in name or 'division avec' in name else '3')] if 'décim' not in name else chips)
            pg.click('#go'); pg.wait_for_selector('.pposee .pg'); pg.wait_for_timeout(150)
            for step in ['', 'c']:
                if step: pg.keyboard.press(step); pg.wait_for_timeout(150)
                ok(not pg.evaluate(SCROLL), f'TNI {w}×{h} {name} {step or "saisie"} : défilement')
                ok(pg.evaluate(MINFS) >= 16, f'TNI {w}×{h} {name} {step or "saisie"} : texte < 16 px ({pg.evaluate(MINFS)})')
            pg.keyboard.press('Space'); pg.wait_for_timeout(150)  # calcul suivant
            ok(pg.inner_text('.fcount').startswith('2'), f'TNI {name} : Espace ne passe pas au calcul suivant')
            ok(not pg.errs, f'TNI {name} : erreurs JS {pg.errs}')
            pg.close()

    # ── 4 bis. TNI 1366×768, cas les plus grands : 10 calculs chacun, saisie et correction
    for chips in [[('op', 'mul'), ('mulDigits', '3'), ('level', '3'), ('exp', '6')], [('op', 'div'), ('level', '3'), ('exp', '6')],
                  [('op', 'div'), ('divMode', 'decimal'), ('decs', '3'), ('level', '3'), ('exp', '6')], [('op', 'add'), ('types', 'dec'), ('types', 'int'), ('decs', '3'), ('level', '3'), ('exp', '9')]]:
        pg = page(b, 1366, 768)
        setup(pg, '#classe', chips); pg.click('[data-cnt="10"]')
        pg.click('#go'); pg.wait_for_selector('.pposee .pg'); pg.wait_for_timeout(150)
        for i in range(10):
            for step in ['', 'c']:
                if step: pg.keyboard.press(step); pg.wait_for_timeout(120)
                ok(not pg.evaluate(SCROLL), f'TNI 1366×768 grand calcul {chips[0][1]} n°{i + 1} {step} : défilement ({pg.inner_text(".fcount")})')
                ok(pg.evaluate(MINFS) >= 16, f'TNI 1366×768 grand calcul {chips[0][1]} n°{i + 1} : texte < 16 px')
            pg.keyboard.press('PageDown'); pg.wait_for_timeout(120)
        pg.close()

    # ── 4 bis bis. En classe : 1 à 3 calculs ensemble, différenciés ; correction AVEC les retenues ; deux méthodes de soustraction
    CARRY = '''() => globalThis.__poseGrids.map((g, k) => { const want = g.L.cells.filter((c) => ['carry', 'scarry', 'strip', 'cas', 'ecT', 'ecB'].includes(c.role) && c.v !== '').length;
      const shown = [...g.L.cells.filter((c) => ['carry', 'scarry', 'strip', 'cas', 'ecT', 'ecB'].includes(c.role) && c.v !== '')].filter((c) => { const e = document.querySelector(`.pcol[data-col="${k}"] .pg .ic[data-id="${c.id}"]`); return e && e.closest('.pg') && e.textContent.replace('+', '') === c.v; }).length; return [want, shown]; })'''
    for (w, h) in [(1920, 1080), (1366, 768), (1280, 720)]:
        for pre in ['levels', 'ops', 'exp']:
            pg = page(b, w, h)
            pg.goto(BASE + '#accueil'); pg.evaluate('localStorage.clear()'); pg.goto(BASE + '#classe'); pg.reload(); pg.wait_for_selector('#go')
            pg.click('[data-n="3"]'); pg.click(f'[data-preset="{pre}"]')
            if pre != 'ops': pg.click('[data-tab="0"]'); pg.click('.chip[data-g="op"][data-v="mul"]'); pg.click(f'[data-preset="{pre}"]')
            pg.click('#go'); pg.wait_for_selector('.pmulti'); pg.wait_for_timeout(200)
            ok(pg.locator('.pcol').count() == 3, f'En classe {pre} : 3 calculs attendus')
            labels = pg.eval_on_selector_all('.pclab', 'els => els.map((e) => e.textContent)')
            ok(len(set(labels)) == 3, f'En classe {pre} : réglages identiques {labels}')
            for i in range(3):
                for st in ['', 'c']:
                    if st: pg.keyboard.press(st); pg.wait_for_timeout(150)
                    ok(not pg.evaluate(SCROLL), f'En classe {pre} {w}×{h} écran {i + 1} {st} : défilement')
                    ok(pg.evaluate(MINFS) >= 16, f'En classe {pre} {w}×{h} écran {i + 1} {st} : texte < 16 px')
                for want, shown in pg.evaluate(CARRY):
                    ok(want == shown, f'En classe {pre} écran {i + 1} : retenues de la correction {shown}/{want}')
                if pre == 'ops': ok(pg.locator('[data-other]').count() == 1, 'En classe : soustraction sans « Voir aussi » (autre méthode)')
                pg.keyboard.press('Space'); pg.wait_for_timeout(150)
            ok(not pg.errs, f'En classe {pre} : erreurs JS {pg.errs[:3]}')
            pg.close()

    # ── 4 quater. En classe · QCM au TNI : toutes les notions, sans défilement, texte ≥ 16 px, réponse montrée
    for (w, h) in [(1920, 1080), (1366, 768)]:
        for rep in range(5):
            pg = page(b, w, h)
            pg.goto(BASE + '#accueil'); pg.evaluate("localStorage.clear(); localStorage.setItem('cm2-calcul-pose-v1', JSON.stringify({ prefs: { classeMode: 'qcm', classeQcm: { ids: ['0','1','2','3','4','5','6','7','8','9'], count: 15 } } }))")
            pg.goto(BASE + '#classe'); pg.reload(); pg.wait_for_selector('#go'); pg.click('#go'); pg.wait_for_selector('.qtni')
            for i in range(15):
                for st in ['', 'Space']:
                    if st: pg.keyboard.press(st); pg.wait_for_timeout(60)
                    ok(not pg.evaluate(SCROLL.replace('.flash .gwrap, .flash .gbox, .flash', '.qbox, .flash')), f'QCM TNI {w}×{h} question {i + 1} {st} : défilement')
                    ok(pg.evaluate(MINFS) >= 16, f'QCM TNI {w}×{h} question {i + 1} : texte < 16 px')
                ok(pg.locator('.qc.good').count() == 1, f'QCM TNI question {i + 1} : bonne réponse non montrée')
                pg.keyboard.press('Space'); pg.wait_for_timeout(40)
            ok(pg.locator('.qtni').count() == 0, 'QCM TNI : Espace à la fin ne quitte pas')
            ok(not pg.errs, f'QCM TNI : erreurs JS {pg.errs[:3]}')
            pg.close()

    # ── 4 ter. Apprendre (10 notions, exemple guidé jusqu'au bout), Réviser (QCM), Ressources
    for (w, h) in [(1280, 800), (390, 844)]:
        pg = page(b, w, h)
        for nid in range(10):
            pg.goto(BASE + f'#apprendre?n={nid}'); pg.wait_for_selector('.lstep')
            pg.click('#next'); pg.click('#next'); pg.wait_for_selector('.pg')
            pg.click('#sa'); pg.wait_for_timeout(50)
            ok('Résultat' in pg.inner_text('#say'), f'Apprendre {nid} : exemple guidé incomplet')
            ok(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'Apprendre {nid} {w}px : défilement horizontal')
            pg.click('#next'); pg.wait_for_selector('#play')
        pg.goto(BASE + '#reviser'); pg.evaluate('localStorage.clear()'); pg.goto(BASE + '#reviser'); pg.wait_for_selector('#pk')
        for nid in range(1, 10): pg.click(f'#pk [data-id="{nid}"]')
        pg.click('[data-c="20"]'); pg.click('#go')
        for i in range(20):
            pg.wait_for_selector('.choice'); pg.click('.choice >> nth=0'); pg.wait_for_selector('#nxt')
            ok(pg.locator('.fbk').count() == 1, f'Réviser question {i + 1} : pas d’explication')
            pg.click('#nxt')
        ok('Bilan' in pg.inner_text('h1'), 'Réviser : bilan absent')
        # ressources : sous chaque leçon et sur l'accueil (accordéon « Nos ressources »), plus d'onglet Ressources
        pg.goto(BASE + '#accueil'); pg.wait_for_selector('.homeres')
        ok(pg.locator('#nav a[href="#ressources"]').count() == 0, 'onglet Ressources encore présent')
        ok(pg.locator('.homeres .res').count() >= 11 and all(a.startswith('https://') for a in pg.eval_on_selector_all('.homeres .res', 'els => els.map((e) => e.href)')), 'Accueil : liens des ressources')
        for nid in range(10):
            pg.goto(BASE + f'#apprendre?n={nid}'); pg.wait_for_selector('.lres')
            ok(pg.locator('.lres .res').count() >= 1, f'Apprendre {nid} : ressource absente sous la leçon')
        # fin du parcours Apprendre : « Terminer » ramène à l'accueil
        pg.goto(BASE + '#apprendre?n=2'); pg.wait_for_selector('.lstep'); pg.click('[data-ph="3"]'); pg.click('#play')
        for i in range(5):
            pg.wait_for_selector('#corr'); pg.click('#corr'); pg.click('#nxt')
        pg.wait_for_selector('#end'); pg.click('#end'); pg.wait_for_timeout(200)
        ok(pg.evaluate('location.hash') == '#accueil' and pg.locator('.hero').count() == 1, f'Apprendre : « Terminer » ne ramène pas à l’accueil ({pg.evaluate("location.hash")})')
        # Apprendre : la méthode en images (une image par étape) et les deux méthodes de soustraction
        pg.goto(BASE + '#apprendre?n=3'); pg.wait_for_selector('.lstep'); pg.click('#next'); pg.wait_for_selector('.illus')
        ok(pg.locator('.illus .istep .pg').count() >= 3, 'Apprendre : pas d’illustration pas à pas')
        labs = pg.eval_on_selector_all('[data-ex]', 'els => els.map((e) => e.textContent)')
        ok(any('écart' in l for l in labs) and any('cassage' in l for l in labs), f'Apprendre 3 : les deux méthodes de soustraction ({labs})')
        ok('Toutes les notions' not in pg.inner_text('main'), 'Apprendre : lien « Toutes les notions » encore présent')
        ok(not pg.errs, f'Apprendre/Réviser/Ressources {w}px : erreurs JS {pg.errs[:3]}')
        pg.close()

    # ── 5. Mobile : pas de défilement horizontal
    for path, act in [('#accueil', None), ('#entrainer', None), ('#entrainer', 'go'), ('#classe', None), ('#prof', None)]:
        pg = page(b, 390, 844)
        setup(pg, path, [('op', 'div'), ('exp', '6')] if act else [])
        if act: pg.click('#go'); pg.wait_for_selector('.pg')
        ok(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'mobile {path} {act or ""} : défilement horizontal')
        ok(not pg.errs, f'mobile {path} : erreurs JS {pg.errs}')
        pg.close()

    # ── 6. BEX (prototype) : recto sans débordement ≥ 14 pt, verso sans débordement, zoom ×1 à ×4, chiffres alignés (0,3 mm)
    if BEX:
        pg = page(b); pg.goto(BEX); pg.wait_for_selector('body[data-ready="1"]', timeout=20000)
        res = pg.evaluate('window.__bex')
        ok(not res['rectoOver'], f'BEX : recto qui déborde {res["rectoOver"]}')
        for v in res['versos']:
            ok(not v['over'] and 1 <= v['z'] <= 4, f'BEX {v["n"]} : verso qui déborde (zoom {v["z"]})')
        rz = pg.evaluate('[...document.querySelectorAll(".brecto .bbody")].map((b) => parseFloat(getComputedStyle(b).fontSize) * 72 / 96)')
        ok(min(rz) >= 13.99, f'BEX : recto sous 14 pt ({min(rz):.1f})')
        al = pg.evaluate('''() => { const c = document.createElement('canvas').getContext('2d'); c.font = '300 100px "Playwrite FR Moderne"';
          return [...document.querySelectorAll('.bverso')].map((v) => { const z = +v.dataset.z, car = 8 * z, marge = Math.min(24 * z, 32); let mdx = 0, mdy = 0, n = 0;
            for (const t of v.querySelectorAll('text.sd')) { const fs = +t.getAttribute('font-size'), x = +t.getAttribute('x'), y = +t.getAttribute('y'); const m = c.measureText(t.textContent), k = fs / 100;
              const inkC = x - m.width * k / 2 + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k / 2; const col = Math.floor((inkC - marge) / car);
              mdx = Math.max(mdx, Math.abs(inkC - (marge + (col + 0.5) * car))); const bottom = y + m.actualBoundingBoxDescent * k; mdy = Math.max(mdy, Math.abs(bottom - Math.round(bottom / car) * car)); n++; }
            return { n: v.dataset.c, digits: n, dx: mdx, dy: mdy }; }); }''')
        for a in al:
            ok(a['digits'] > 0 and a['dx'] <= 0.3 and a['dy'] <= 0.3, f'BEX {a["n"]} : chiffres mal alignés sur le Seyès ({a})')
        ttl = pg.evaluate('[...document.querySelectorAll(".bverso svg text")].filter((t) => t.textContent.startsWith("Calcul posé")).map((t) => t.getAttribute("fill"))')
        ok(len(ttl) == len(res['versos']) and all(t == '#c62828' for t in ttl), f'BEX : titre rouge {ttl}')
        ok(not pg.errs, f'BEX : erreurs JS {pg.errs}')
        print('BEX', json.dumps(res), json.dumps(al))
        pg.close()
    b.close()

print(f'{"✗" if fails else "✓"} {checks} contrôles navigateur, {len(fails)} erreur(s)')
sys.exit(1 if fails else 0)
