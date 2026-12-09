# Espace enseignant dans le navigateur : mot de passe, les 100 exercices au TNI (sans défilement, texte ≥ 16 px,
# correction comprise), BEX (recto ≥ 14 pt sans débordement, verso sans débordement, zoom ×1 à ×4, chiffres alignés
# sur le Seyès à 0,3 mm), titre rouge, mobile, verrouillage.
#   python3 -m http.server -d public 8765 &   puis   MDP='…' python3 tests/e2e_prof.py [sortie.pdf]
import os, sys, json
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://localhost:8765/')
MDP = os.environ['MDP']
OUT = sys.argv[1] if len(sys.argv) > 1 else None
fails, checks = [], 0
def ok(c, m):
    global checks
    checks += 1
    if not c: fails.append(m); print('✗', m)

MINFS = '''() => Math.min(...[...document.querySelectorAll('.flash *')].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)))'''
SCROLL = '''() => { const d = document.documentElement; const bad = [...document.querySelectorAll('.pdocs, .pq, .flash')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); return d.scrollHeight > innerHeight + 1 || bad.length > 0; }'''
ALIGN = '''() => { const c = document.createElement('canvas').getContext('2d'); c.font = '300 100px "Playwrite FR Moderne"';
  return [...document.querySelectorAll('.bverso[data-z]')].map((v) => { const z = +v.dataset.z, car = 8 * z, marge = Math.min(24 * z, 32); let dx = 0, dy = 0, n = 0;
    for (const t of v.querySelectorAll('text.sd')) { const fs = +t.getAttribute('font-size'), x = +t.getAttribute('x'), y = +t.getAttribute('y'), m = c.measureText(t.textContent), k = fs / 100;
      const inkC = x - m.width * k / 2 + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k / 2, col = Math.floor((inkC - marge) / car);
      dx = Math.max(dx, Math.abs(inkC - (marge + (col + 0.5) * car))); const b = y + m.actualBoundingBoxDescent * k; dy = Math.max(dy, Math.abs(b - Math.round(b / car) * car)); n++; }
    return { n: v.dataset.c, z, over: v.dataset.over, digits: n, dx, dy }; }); }'''

def login(pg):
    pg.goto(BASE + '#accueil'); pg.evaluate('localStorage.clear(); sessionStorage.clear()')
    pg.goto(BASE + '#prof'); pg.wait_for_selector('#pw')
    pg.fill('#pw', 'mauvais mot de passe'); pg.click('#pgo'); pg.wait_for_timeout(1500)
    ok('incorrect' in pg.inner_text('#pmsg'), 'mauvais mot de passe accepté ?')
    pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#pnums', timeout=30000)

with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in [(1920, 1080), (1366, 768)]:
        pg = b.new_page(viewport={'width': w, 'height': h}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        login(pg)
        pg.fill('#pnums', '0-99'); pg.click('#psel button[type=submit]')
        ok(pg.locator('#pcart li').count() == 100, f'sélection 0-99 : {pg.locator("#pcart li").count()} exercices')
        pg.click('#pplay'); pg.wait_for_selector('.pplay')
        for i in range(100):
            num = pg.inner_text('.fnotion b')
            for st in ['', 'a', 'c']:
                if st == 'a': pg.keyboard.press('a')
                if st == 'c': pg.keyboard.press('c')
                pg.wait_for_timeout(90 if st else 40)
                if st:
                    ok(not pg.evaluate(SCROLL), f'TNI {w}×{h} exercice {num} {st} : défilement')
                    ok(pg.evaluate(MINFS) >= 16, f'TNI {w}×{h} exercice {num} {st} : texte < 16 px ({pg.evaluate(MINFS)})')
            if st == 'c': ok(pg.locator('.pgrids .pg').count() >= 1, f'TNI exercice {num} : opération posée absente de la correction')
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(40)
        ok(not errs, f'TNI {w}×{h} : erreurs JS {errs[:3]}')
        pg.close()
    # BEX
    pg = b.new_page(viewport={'width': 1300, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg)
    pg.fill('#pnums', '0-99'); pg.click('#psel button[type=submit]'); pg.click('#pprint'); pg.wait_for_timeout(500)
    pg.click('[data-v="bex"]'); pg.wait_for_timeout(4000)
    al = pg.evaluate(ALIGN)
    ok(len(al) == 100, f'BEX : {len(al)} versos')
    for a in al:
        ok(a['over'] == 'false' and 1 <= a['z'] <= 4, f'BEX {a["n"]} : verso qui déborde (zoom {a["z"]})')
        ok(a['digits'] > 0 and a['dx'] <= 0.3 and a['dy'] <= 0.3, f'BEX {a["n"]} : chiffres mal alignés ({a})')
    rz = pg.evaluate('''[...document.querySelectorAll(".brecto")].map((r) => { const b = r.querySelector(".bbody"); return [r.dataset.n, parseFloat(getComputedStyle(b.querySelector(".xql, .xcons")).fontSize) * 72 / 96, b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1]; })''')
    for n, pt, fit in rz:
        ok(pt >= 13.9 and fit, f'BEX {n} : recto {pt:.1f} pt, tient : {fit}')
    msg = pg.inner_text('body')
    ok('déborde' not in msg.lower() or 'ne déborde' in msg.lower(), 'BEX : message de débordement affiché')
    ttl = pg.evaluate('[...document.querySelectorAll(".bverso svg text")].filter((t) => t.textContent.startsWith("Calcul posé")).map((t) => t.getAttribute("fill"))')
    ok(len(ttl) == 100 and set(ttl) == {'#c62828'}, f'BEX : titres rouges {len(ttl)}')
    zs = {}
    for a in al: zs[a['z']] = zs.get(a['z'], 0) + 1
    print('zooms des versos :', json.dumps(dict(sorted(zs.items()))))
    if OUT:
        pg.emulate_media(media='print')
        pg.pdf(path=OUT, width='297mm', height='210mm', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    ok(not errs, f'BEX : erreurs JS {errs[:3]}')
    pg.close()
    # mobile + verrouillage
    pg = b.new_page(viewport={'width': 390, 'height': 844}); login(pg)
    ok(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'mobile : défilement horizontal')
    pg.click('#plock'); pg.goto(BASE + '#prof'); pg.wait_for_selector('#pw')
    ok(True, 'verrouillage'); pg.close()
    b.close()
print(f'{"✗" if fails else "✓"} espace enseignant (navigateur) : {checks} contrôles, {len(fails)} erreur(s)')
sys.exit(1 if fails else 0)
