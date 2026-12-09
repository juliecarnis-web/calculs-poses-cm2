# Imprime une page de BEX en PDF (A4 paysage) et renvoie les infos de mise en page.
#   python3 tests/bex_pdf.py URL sortie.pdf
import sys, json
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1300, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(url)
    pg.wait_for_selector('body[data-ready="1"]', timeout=20000)
    print(json.dumps(pg.evaluate('window.__bex')))
    pg.emulate_media(media='print')
    pg.pdf(path=out, width='297mm', height='210mm', print_background=True,
           margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    print('ERRS', errs)
    b.close()
