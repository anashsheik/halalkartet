#!/usr/bin/env python3
"""Lager sidene søkemotorer kan finne: /steder/, én side per by og bydel, 404.html og sitemap.xml.

Kjøres av .github/workflows/static.yml ved hver publisering, etter at filene er kopiert til _site.
Alt hentes fra spots.json, så nye og fjernede steder følger med av seg selv.
Prøv selv:  python3 .github/scripts/lag-sider.py _site
"""
import html, json, pathlib, re, sys, unicodedata
from collections import defaultdict

UT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '_site')
NETT = 'https://halalkartet.no'
MINST = 3   # et område får egen side når det har så mange steder

# Bydeler i Oslo der ingen av stedene har «Oslo» i adressen ennå
OSLO_EKSTRA = {'Sandaker', 'Manglerud', 'Carl Berner', 'Tveita', 'Klemetsrud', 'Lindeberg', 'Grorud', 'Holmlia'}
# Man sier «på Grønland», men «i Drammen». Bydeler i Oslo får «på», byer får «i». Unntakene står her.
PAA = {'Ski', 'Strømmen', 'Jessheim', 'Kløfta', 'Skjetten', 'Askim', 'Vinterbro', 'Greverud'}
I = {'Sentrum', 'Bjørvika', 'Homansbyen', 'Vika', 'Nydalen', 'Prinsdal', 'Fredensborg'}
STATUS = {'verifisert': 'Verifisert halal', 'delvis': 'Delvis halal', 'uavklart': 'Uavklart'}

e = lambda t: html.escape(str(t), quote=True)
flertall = lambda n: '1 sted' if n == 1 else f'{n} steder'


def slug(t):
    t = t.lower().replace('æ', 'ae').replace('ø', 'o').replace('å', 'a')
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()   # ü blir u, é blir e
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


def liste(ord_):
    return ord_[0] if len(ord_) == 1 else ', '.join(ord_[:-1]) + ' og ' + ord_[-1]


steder = json.loads((UT / 'spots.json').read_text(encoding='utf-8'))
for s in steder:
    if s.get('halalStatus') not in STATUS:
        sys.exit(f"Ukjent halalstatus på {s.get('id')}: {s.get('halalStatus')}")

oslo_bydeler = OSLO_EKSTRA | {s['bydel'] for s in steder if re.search(r'\bOslo$', s.get('address') or '')}
byer, bydeler = defaultdict(list), defaultdict(list)
for s in steder:
    i_oslo = s['bydel'] in oslo_bydeler
    byer['Oslo' if i_oslo else s['bydel']].append(s)
    if i_oslo:
        bydeler[s['bydel']].append(s)


def omrade(navn, liste_, i_oslo=False):
    visning = 'Oslo sentrum' if navn == 'Sentrum' else navn
    prep = 'i' if navn in I else 'på' if i_oslo or navn in PAA else 'i'
    sti = f'/oslo/{slug(navn)}/' if i_oslo else f'/{slug(navn)}/'
    return {'navn': visning, 'hvor': f'{prep} {visning}', 'sti': sti, 'steder': liste_, 'oslo': i_oslo}


sorter = lambda d: sorted(d.items(), key=lambda p: (-len(p[1]), p[0]))
alle_byer = [omrade(n, l) for n, l in sorter(byer)]
alle_bydeler = [omrade(n, l, True) for n, l in sorter(bydeler)]
har_side = lambda o: len(o['steder']) >= MINST
sider = [o for o in alle_byer + alle_bydeler if har_side(o)]
if len({o['sti'] for o in sider}) != len(sider):
    sys.exit('To områder fikk samme adresse')

# besøkstellingen er den samme som på forsiden
forside = (UT / 'index.html').read_text(encoding='utf-8')
telling = ''.join(
    m.replace('src="analytics.js', 'src="/analytics.js') + '\n'
    for m in re.findall(r'<script (?:async )?src="(?:analytics\.js|https://plausible\.io/)[^"]*"></script>', forside))

CSS = """:root{--gronn:#0E3D2C;--gull:#C8A253;--gulltekst:#7D5E17;--tekst:#1B2620;--dempet:#56625A;--strek:#E3DCCB;--flate:#F5F1E8;--kort:#FFFDF8}
*{box-sizing:border-box}
body{margin:0;background:var(--flate);color:var(--tekst);font:500 16px/1.55 'Manrope',system-ui,sans-serif}
a{color:var(--gronn);text-underline-offset:3px}
a:focus-visible{outline:3px solid var(--gull);outline-offset:2px;border-radius:4px}
.topp{background:var(--gronn)}
.topp div{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:860px;margin:0 auto;padding:14px 20px}
.topp a{color:#F2ECDE;text-decoration:none;font-weight:700}
.topp .navn{color:var(--gull);font:700 25px/1.2 'Cormorant Garamond',serif}
main{max-width:860px;margin:0 auto;padding:20px 20px 56px}
.smuler ol{display:flex;align-items:center;flex-wrap:wrap;margin:0;padding:0;list-style:none;font-size:14px;color:var(--dempet)}
.smuler li+li::before{content:"/";margin:0 8px;color:var(--gulltekst)}
.smuler a{display:inline-block;padding:4px 0}
h1{margin:14px 0 10px;color:var(--gronn);font:700 clamp(34px,7vw,46px)/1.08 'Cormorant Garamond',serif;text-wrap:balance}
h2{margin:36px 0 12px;color:var(--gronn);font:700 27px/1.15 'Cormorant Garamond',serif}
.ingress{margin:0 0 16px;max-width:62ch}
.merknad{margin:0 0 20px;padding:13px 16px;border:1px solid var(--strek);border-radius:12px;background:var(--kort);max-width:68ch}
.knapp{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:12px;background:var(--gronn);color:#F2ECDE;font-weight:700;text-decoration:none}
.steder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;margin:0;padding:0;list-style:none}
.steder li{min-width:0;padding:15px 16px;border:1px solid var(--strek);border-radius:14px;background:var(--kort)}
.steder h3{margin:0 0 3px;font-size:17px;line-height:1.3;overflow-wrap:anywhere}
.steder p{margin:0;font-size:14.5px;color:var(--dempet)}
.steder .status{margin-top:7px;font-weight:700;color:var(--tekst)}
.steder .lenker{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:4px}
.steder .lenker a{display:inline-flex;align-items:center;min-height:40px;font-weight:700}
.omrader{display:flex;flex-wrap:wrap;gap:9px;margin:0;padding:0;list-style:none}
.omrader a,.omrader span{display:inline-flex;align-items:center;min-height:44px;padding:0 15px;border:1px solid var(--strek);border-radius:99px;background:var(--kort);font-weight:600;font-size:15px;text-decoration:none}
.omrader span{color:var(--dempet)}
footer{border-top:1px solid var(--strek);padding:20px;text-align:center;font-size:14.5px;color:var(--dempet)}
footer p{margin:0 0 4px}
"""

CSP = ("default-src 'self'; script-src 'self' https://plausible.io; connect-src 'self' https://plausible.io; "
       "style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; "
       "base-uri 'self'; form-action 'none'; object-src 'none'")


def data(d):
    # «<» skrives om, så ingen tekst fra spots.json kan avslutte script-taggen
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n'


def side(tittel, beskrivelse, sti, innhold, smuler=(), ekstra=''):
    """Skriver én side. sti=None gir 404.html, som søkemotorer ikke skal ta med."""
    adresse = NETT + sti if sti else None
    brod = ''
    if smuler:
        ledd = [('Halalkartet', '/')] + list(smuler)
        brod = '<nav class="smuler" aria-label="Du er her"><ol>' + ''.join(
            f'<li><a href="{e(h)}">{e(n)}</a></li>' if i < len(ledd) - 1 else f'<li aria-current="page">{e(n)}</li>'
            for i, (n, h) in enumerate(ledd)) + '</ol></nav>\n'
        ekstra += data({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': NETT + h} for i, (n, h) in enumerate(ledd)]})
    if adresse:
        hode = (f'<link rel="canonical" href="{adresse}">\n<meta property="og:type" content="website">\n'
                f'<meta property="og:site_name" content="Halalkartet">\n<meta property="og:locale" content="nb_NO">\n'
                f'<meta property="og:url" content="{adresse}">\n<meta property="og:title" content="{e(tittel)}">\n'
                f'<meta property="og:description" content="{e(beskrivelse)}">\n'
                f'<meta property="og:image" content="{NETT}/delingsbilde.png?v=2">\n'
                '<meta name="twitter:card" content="summary_large_image">\n')
    else:
        hode = '<meta name="robots" content="noindex">\n'
    ut = f'''<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(tittel)}</title>
<meta name="description" content="{e(beskrivelse)}">
{hode}<meta name="apple-itunes-app" content="app-id=6836842627">
<meta name="theme-color" content="#0E3D2C">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&amp;family=Manrope:wght@500;600;700&amp;display=swap">
<link rel="stylesheet" href="/sider.css">
{telling}{ekstra}</head>
<body>
<header class="topp"><div><a class="navn" href="/">Halalkartet</a><a href="/">Åpne kartet</a></div></header>
<main>
{brod}{innhold}
</main>
<footer><p><a href="/steder/">Alle områder</a></p><p>Er noe feil? Skriv til <a href="mailto:post@halalkartet.no">post@halalkartet.no</a>.</p></footer>
</body>
</html>
'''
    fil = UT / '404.html' if sti is None else UT / sti.strip('/') / 'index.html'
    fil.parent.mkdir(parents=True, exist_ok=True)
    fil.write_text(ut, encoding='utf-8')


def omradeliste(omrader):
    return '<ul class="omrader">' + ''.join(
        f'<li><a href="{o["sti"]}">{e(o["navn"])} ({len(o["steder"])})</a></li>' if har_side(o)
        else f'<li><span>{e(o["navn"])} ({len(o["steder"])})</span></li>' for o in omrader) + '</ul>'


def kort(s):
    linjer = [f'<h3>{e(s["name"])}</h3>', f'<p>{e(" · ".join(s.get("cuisines") or []))}</p>',
              f'<p>{e(s.get("address") or s["bydel"])}</p>',
              f'<p class="status">Halalstatus: {STATUS[s["halalStatus"]].lower()}</p>']
    lenker = [f'<a href="/#{e(s["id"])}" aria-label="Se {e(s["name"])} på kartet">Se på kartet</a>']
    if re.match(r'https?://', s.get('website') or ''):
        lenker.append(f'<a href="{e(s["website"])}" rel="noopener nofollow" aria-label="Nettsiden til {e(s["name"])}">Nettside</a>')
    return '<li>' + ''.join(linjer) + '<p class="lenker">' + ''.join(lenker) + '</p></li>'


def statustekst(liste_):
    n = {k: sum(s['halalStatus'] == k for s in liste_) for k in STATUS}
    if n['uavklart'] == len(liste_):
        return ('<b>Halalstatusen er ikke bekreftet ennå.</b> Alle stedene på denne siden står som uavklart. '
                'Spør stedet før du bestiller.')
    deler = [f'{n[k]} {ord_}' for k, ord_ in (('verifisert', 'verifisert halal'), ('delvis', 'delvis halal'), ('uavklart', 'uavklart')) if n[k]]
    return f'<b>Halalstatus:</b> {liste(deler)}. Er et sted uavklart, bør du spørre før du bestiller.'


for o in sider:
    l = sorted(o['steder'], key=lambda s: s['name'].lower())
    antall = defaultdict(int)
    for s in l:
        for c in s.get('cuisines') or []:
            if c not in ('Restaurant', 'Takeaway', 'Hurtigmat'):
                antall[c] += 1
    mat = [c.lower() for c, _ in sorted(antall.items(), key=lambda p: (-p[1], p[0]))[:4]]
    mattekst = f' Mest vanlig: {liste(mat)}.' if len(mat) > 1 else ''
    er_oslo = o['sti'] == '/oslo/'
    innhold = (f'<h1>Halal mat {e(o["hvor"])}</h1>\n<p class="ingress">Halalkartet har {flertall(len(l))} {e(o["hvor"])}.{e(mattekst)}</p>\n'
               f'<p class="merknad">{statustekst(l)}</p>\n<p><a class="knapp" href="/">Åpne kartet</a></p>\n')
    if er_oslo:
        innhold += '<h2>Bydeler og områder i Oslo</h2>\n' + omradeliste(alle_bydeler) + '\n'
    innhold += f'<h2>{"Alle steder" if er_oslo else "Stedene"} {e(o["hvor"])}</h2>\n<ul class="steder">\n' + '\n'.join(map(kort, l)) + '\n</ul>\n'
    andre = [x for x in (alle_bydeler if o['oslo'] else alle_byer) if har_side(x) and x is not o]
    innhold += f'<h2>{"Andre områder i Oslo" if o["oslo"] else "Andre byer og steder"}</h2>\n' + omradeliste(andre)
    smuler = [('Steder', '/steder/')] + ([('Oslo', '/oslo/')] if o['oslo'] else []) + [(o['navn'], o['sti'])]
    side(f'Halal mat {o["hvor"]}: {flertall(len(l))} | Halalkartet',
         f'Se {flertall(len(l))} {o["hvor"]} på Halalkartet, med adresse, type mat og hvor sikker halalstatusen er.',
         o['sti'], innhold, smuler,
         data({'@context': 'https://schema.org', '@type': 'ItemList', 'name': f'Steder {o["hvor"]} på Halalkartet',
               'numberOfItems': len(l), 'itemListElement': [
                   {'@type': 'ListItem', 'position': i + 1, 'item': {'@type': 'Restaurant', 'name': s['name'],
                    'address': s.get('address') or s['bydel'],
                    'geo': {'@type': 'GeoCoordinates', 'latitude': s['lat'], 'longitude': s['lng']}}}
                   for i, s in enumerate(l)]}))

side('Halal mat i Norge, by for by | Halalkartet',
     f'Finn halal mat i Oslo og resten av Norge. Halalkartet har {len(steder)} steder, sortert etter by og bydel.',
     '/steder/',
     f'<h1>Halal mat i Norge, by for by</h1>\n<p class="ingress">Halalkartet har {len(steder)} steder. Velg en by eller en bydel, eller åpne kartet og se alle.</p>\n'
     f'<p class="merknad">{statustekst(steder)}</p>\n<p><a class="knapp" href="/">Åpne kartet</a></p>\n'
     f'<h2>Byer og steder</h2>\n{omradeliste(alle_byer)}\n<h2>Bydeler og områder i Oslo</h2>\n{omradeliste(alle_bydeler)}',
     [('Steder', '/steder/')])

side('Fant ikke siden | Halalkartet', 'Siden finnes ikke.', None,
     '<h1>Vi fant ikke siden</h1>\n<p class="ingress">Lenken kan være gammel, eller adressen kan være skrevet feil.</p>\n'
     '<p><a class="knapp" href="/">Åpne kartet</a></p>\n<h2>Eller velg et område</h2>\n'
     + omradeliste([o for o in alle_byer if har_side(o)]))

(UT / 'sider.css').write_text(CSS, encoding='utf-8')
(UT / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{NETT}{p}</loc></url>\n' for p in ['/', '/steder/'] + [o['sti'] for o in sider])
    + '</urlset>\n', encoding='utf-8')

# Forsiden får canonical og nettstedsnavn her og ikke i index.html, for appen bygges av den fila og skal ikke ha dem.
if forside.count('</title>') != 1:
    sys.exit('Fant ikke tittelen i index.html')
if 'rel="canonical"' not in forside:
    (UT / 'index.html').write_text(forside.replace('</title>', f'</title>\n<link rel="canonical" href="{NETT}/">\n' + data(
        {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Halalkartet', 'url': NETT + '/'}).rstrip(), 1), encoding='utf-8')

print(f'{len(sider)} områdesider, /steder/, 404.html og sitemap.xml er laget av {len(steder)} steder.')
