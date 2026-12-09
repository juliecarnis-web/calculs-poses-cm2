# Contrôle de l'aperçu en un seul fichier (dist/apercu.html) : application, espace enseignant (mot de passe d'essai), BEX.
#   MDP='…' python3 tests/apercu.py
import os, sys, pathlib
from playwright.sync_api import sync_playwright
url = pathlib.Path('dist/apercu.html').resolve().as_uri()
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(url + '#prof'); pg.wait_for_selector('#pw')
    pg.fill('#pw', os.environ['MDP']); pg.click('#pgo'); pg.wait_for_selector('#pnums', timeout=30000)
    pg.fill('#pnums', '00, 46, 80, 97'); pg.click('#psel button[type=submit]')
    pg.click('#pplay'); pg.wait_for_selector('.pplay'); pg.keyboard.press('c'); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/ap_tni.png')
    pg.keyboard.press('Escape'); pg.wait_for_selector('#pprint')
    pg.click('#pprint'); pg.wait_for_timeout(400)
    lay = pg.locator('[data-g="layout"][data-v="bex"], [data-v="bex"]')
    if lay.count(): lay.first.click(); pg.wait_for_timeout(1200)
    n = pg.evaluate('document.querySelectorAll(".bverso svg text.sd").length')
    over = pg.evaluate('[...document.querySelectorAll(".bverso")].map(v => v.dataset.over + ":" + v.dataset.z)')
    print('versos', over, 'chiffres', n)
    if n < 100: fails.append('BEX : chiffres absents au verso')
    pg.screenshot(path='/tmp/ap_bex.png', full_page=False)
    if errs: fails.append(f'erreurs JS {errs}')
    b.close()
print('✗' if fails else '✓', fails)
sys.exit(1 if fails else 0)
