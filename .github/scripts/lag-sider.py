#!/usr/bin/env python3
"""Lager sidene søkemotorer kan finne, pluss 404.html og sitemap.xml:

  halalkartet.no/mr-bowl-storgata/          ett sted. Adressen er id-en i spots.json
  halalkartet.no/steder/                    alle byer
  halalkartet.no/steder/oslo/               én by
  halalkartet.no/steder/oslo/grunerlokka/   én bydel

Kjøres av .github/workflows/static.yml ved hver publisering, etter at filene er kopiert til _site.
Alt hentes fra spots.json, så nye og fjernede steder følger med av seg selv.
Prøv selv:  python3 .github/scripts/lag-sider.py _site
"""
import html, json, math, pathlib, re, sys, unicodedata
from collections import defaultdict
from urllib.parse import quote

UT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '_site')
NETT = 'https://halalkartet.no'

# Byene som har egen side. Andre steder står på /steder/ med lenke rett til hvert spisested.
BYER = ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Drammen', 'Fredrikstad', 'Sarpsborg', 'Sandnes',
        'Lillestrøm', 'Ski', 'Lørenskog']
# Oslo sentrum er ikke en bydel, men har flest steder og får side på linje med de 15 bydelene.
# Hver bydel har strøkene som hører til, skrevet som i «bydel» i spots.json.
OSLO = {
    'Sentrum': ['Sentrum'],
    'Gamle Oslo': ['Grønland', 'Tøyen', 'Vålerenga', 'Bjørvika', 'Sørenga', 'Ekeberg', 'Kampen', 'Ensjø', 'Gamlebyen', 'Helsfyr'],
    'Grünerløkka': ['Grünerløkka', 'Løren', 'Hasle', 'Rosenhoff', 'Carl Berner', 'Sinsen', 'Sofienberg'],
    'Sagene': ['Sagene', 'Torshov', 'Sandaker', 'Bjølsen'],
    'St. Hanshaugen': ['St. Hanshaugen', 'Bislett', 'Fredensborg', 'Adamstuen', 'Ila'],
    'Frogner': ['Frogner', 'Majorstuen', 'Vika', 'Homansbyen', 'Aker Brygge', 'Tjuvholmen', 'Skillebekk'],
    'Ullern': ['Ullern', 'Skøyen', 'Lysaker', 'Lilleaker'],
    'Vestre Aker': ['Vestre Aker', 'Røa', 'Vinderen', 'Holmenkollen'],
    'Nordre Aker': ['Nordre Aker', 'Nydalen', 'Storo', 'Grefsen', 'Kjelsås', 'Frysja', 'Ullevål'],
    'Bjerke': ['Bjerke', 'Linderud', 'Økern', 'Risløkka', 'Veitvet'],
    'Grorud': ['Grorud', 'Kalbakken', 'Ammerud', 'Romsås', 'Rødtvet'],
    'Stovner': ['Stovner', 'Vestli', 'Haugenstua', 'Høybråten'],
    'Alna': ['Alna', 'Tveita', 'Lindeberg', 'Furuset', 'Ellingsrud', 'Alnabru'],
    'Østensjø': ['Østensjø', 'Bryn', 'Manglerud', 'Oppsal', 'Bøler', 'Skullerud'],
    'Nordstrand': ['Nordstrand', 'Lambertseter', 'Bekkelaget', 'Sæter'],
    'Søndre Nordstrand': ['Søndre Nordstrand', 'Holmlia', 'Prinsdal', 'Klemetsrud', 'Mortensrud'],
}
# Man sier «på Frogner», men «i Bergen». Her står alle som får «på».
PAA = {'Grünerløkka', 'Sagene', 'St. Hanshaugen', 'Frogner', 'Ullern', 'Bjerke', 'Grorud', 'Stovner', 'Alna',
       'Østensjø', 'Nordstrand', 'Ski', 'Strømmen'}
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

bydel_til = {strok: b for b, alle in OSLO.items() for strok in alle}
byer, bydeler, i_bydel = defaultdict(list), {b: [] for b in OSLO}, {}
for s in steder:
    b = bydel_til.get(s['bydel'])
    if b:
        byer['Oslo'].append(s)
        bydeler[b].append(s)
        i_bydel[s['id']] = b
    else:
        byer[s['bydel']].append(s)
        if re.search(r'\bOslo$', s.get('address') or ''):
            print(f"::warning::{s['name']} ligger i Oslo, men strøket «{s['bydel']}» står ikke i OSLO i lag-sider.py")


def omrade(navn, liste_, bydel=False):
    visning = 'Oslo sentrum' if bydel and navn == 'Sentrum' else navn
    har = bool(liste_) and (bydel or navn in BYER)
    return {'navn': visning, 'hvor': ('på ' if navn in PAA else 'i ') + visning, 'steder': liste_, 'bydel': bydel,
            'sti': (f'/steder/oslo/{slug(navn)}/' if bydel else f'/steder/{slug(navn)}/') if har else None}


sorter = lambda d: sorted(d.items(), key=lambda p: (-len(p[1]), p[0]))
alle_byer = [omrade(n, l) for n, l in sorter(byer)]
alle_bydeler = [omrade(n, l, True) for n, l in sorter(bydeler)]
smaa_steder = [o for o in alle_byer if not o['sti']]
sider = [o for o in alle_byer + alle_bydeler if o['sti']]
omrade_for = {s['id']: o for o in alle_byer + alle_bydeler for s in o['steder']}   # bydelen vinner over Oslo
if len({o['sti'] for o in sider}) != len(sider):
    sys.exit('To områder fikk samme adresse')
for s in steder:
    if not re.fullmatch(r'[a-z0-9-]+', s['id']) or s['id'] == 'steder' or (UT / s['id']).exists():
        sys.exit(f"Id-en {s['id']} kan ikke brukes som adresse")
if len({s['id'] for s in steder}) != len(steder):
    sys.exit('To steder har samme id')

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
.knapper{display:flex;flex-wrap:wrap;gap:10px}
.rute{max-width:340px;margin-top:10px}
.rute summary{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 20px;border-radius:12px;background:var(--kort);color:var(--gronn);box-shadow:inset 0 0 0 1.5px var(--gronn);font-weight:700;cursor:pointer;list-style:none}
.rute summary::-webkit-details-marker{display:none}
.rute summary::after{content:"";width:7px;height:7px;margin-top:-4px;border:solid var(--gulltekst);border-width:0 2px 2px 0;transform:rotate(45deg)}
.rute[open] summary::after{margin-top:4px;transform:rotate(225deg)}
.rute summary:focus-visible{outline:3px solid var(--gull);outline-offset:2px}
.rute p{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 0}
.rute a{display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border:1px solid var(--strek);border-radius:12px;background:var(--kort);font-weight:700}
.fakta{margin:26px 0 0;border-top:1px solid var(--strek)}
.fakta div{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px;padding:12px 0;border-bottom:1px solid var(--strek)}
.fakta dt{color:var(--dempet)}
.fakta dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.knapp{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:12px;background:var(--gronn);color:#F2ECDE;font-weight:700;text-decoration:none}
.steder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;margin:0;padding:0;list-style:none}
.steder li{min-width:0;padding:15px 16px;border:1px solid var(--strek);border-radius:14px;background:var(--kort)}
.steder h3{margin:0 0 3px;font-size:17px;line-height:1.3;overflow-wrap:anywhere}
.steder p{margin:0;font-size:14.5px;color:var(--dempet)}
.steder .status{margin-top:7px;font-weight:700;color:var(--tekst)}
.steder li{position:relative}
.steder h3 a::after{content:"";position:absolute;inset:0;border-radius:14px}
.steder h3 a:focus-visible{outline:none}
.steder li:focus-within{outline:3px solid var(--gull);outline-offset:2px}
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
        f'<li><a href="{o["sti"]}">{e(o["navn"])} ({len(o["steder"])})</a></li>' if o['sti']
        else f'<li><span>{e(o["navn"])} ({len(o["steder"])})</span></li>' for o in omrader) + '</ul>'


def kort(s):
    linjer = [f'<h3><a href="/{s["id"]}/">{e(s["name"])}</a></h3>', f'<p>{e(" · ".join(s.get("cuisines") or []))}</p>',
              f'<p>{e(s.get("address") or s["bydel"])}</p>',
              f'<p class="status">Halalstatus: {STATUS[s["halalStatus"]].lower()}</p>']
    return '<li>' + ''.join(linjer) + '</li>'


def kortliste(l):
    return '<ul class="steder">\n' + '\n'.join(map(kort, l)) + '\n</ul>\n'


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
    # strøkene i bydelen nevnes, for det er dem folk søker etter
    strok = defaultdict(int)
    for s in l:
        if o['bydel'] and s['bydel'].lower() not in o['navn'].lower():
            strok[s['bydel']] += 1
    stroktekst = f' Bydelen dekker blant annet {liste([k for k, _ in sorted(strok.items(), key=lambda p: (-p[1], p[0]))])}.' if strok else ''
    er_oslo = o['sti'] == '/steder/oslo/'
    innhold = (f'<h1>Halal mat {e(o["hvor"])}</h1>\n<p class="ingress">Halalkartet har {flertall(len(l))} {e(o["hvor"])}.{e(mattekst)}{e(stroktekst)}</p>\n'
               f'<p class="merknad">{statustekst(l)}</p>\n<p><a class="knapp" href="/">Åpne kartet</a></p>\n')
    if er_oslo:
        innhold += '<h2>Bydeler i Oslo</h2>\n' + omradeliste(alle_bydeler) + '\n'
    innhold += f'<h2>{"Alle steder" if er_oslo else "Stedene"} {e(o["hvor"])}</h2>\n' + kortliste(l)
    andre = [x for x in (alle_bydeler if o['bydel'] else alle_byer) if x['sti'] and x is not o]
    innhold += f'<h2>{"Andre bydeler i Oslo" if o["bydel"] else "Andre byer"}</h2>\n' + omradeliste(andre)
    smuler = [('Steder', '/steder/')] + ([('Oslo', '/steder/oslo/')] if o['bydel'] else []) + [(o['navn'], o['sti'])]
    side(f'Halal mat {o["hvor"]}: {flertall(len(l))} | Halalkartet',
         f'Se {flertall(len(l))} {o["hvor"]} på Halalkartet, med adresse, type mat og hvor sikker halalstatusen er.',
         o['sti'], innhold, smuler,
         data({'@context': 'https://schema.org', '@type': 'ItemList', 'name': f'Steder {o["hvor"]} på Halalkartet',
               'numberOfItems': len(l), 'itemListElement': [
                   {'@type': 'ListItem', 'position': i + 1, 'name': s['name'], 'url': f"{NETT}/{s['id']}/"}
                   for i, s in enumerate(l)]}))



def avstand(a, b_):
    """Omtrentlig avstand i km, godt nok til å finne de nærmeste."""
    return math.hypot((a['lat'] - b_['lat']) * 111.2, (a['lng'] - b_['lng']) * 111.2 * math.cos(math.radians(a['lat'])))


OM_STATUS = {
    'verifisert': '<b>Verifisert halal.</b> Halalkartet har sjekket stedet.',
    'delvis': '<b>Delvis halal.</b> Noe på menyen er ikke halal. Spør stedet hva som er halal.',
    'uavklart': '<b>Halalstatusen er uavklart.</b> Den er ikke bekreftet ennå, så spør stedet før du bestiller.'}
navneteller = defaultdict(int)
for s in steder:
    navneteller[s['name'].lower()] += 1

for s in steder:
    o, navn = omrade_for[s['id']], s['name']
    by = 'Oslo' if o['bydel'] else s['bydel']
    # stedsnavnet tas med i tittelen når det ikke alt står i navnet
    tittel = navn if by.lower() in navn.lower() and navneteller[navn.lower()] == 1 else \
        f"{navn}, {s['bydel']}" if navneteller[navn.lower()] > 1 else f'{navn}, {by}'
    mat = s.get('cuisines') or []
    omlenke = f'<a href="{o["sti"]}">{e(o["navn"])}</a>' if o['sti'] else e(o['navn'])
    if o['bydel']:
        omlenke += '' if o['navn'] == 'Oslo sentrum' else ', <a href="/steder/oslo/">Oslo</a>'
    rader = [('Adresse', e(s['address']) if s.get('address') else 'Ikke lagt inn ennå'), ('Område', omlenke)]
    if mat:
        rader.append(('Type mat', e(', '.join(mat))))
    rader.append(('Pris', ['Rimelig', 'Middels', 'Dyrere'][s['price'] - 1]) if s.get('price') in (1, 2, 3) else ('Pris', 'Ikke lagt inn ennå'))
    if s.get('phone'):
        rader.append(('Telefon', f'<a href="tel:{re.sub("[^0-9+]", "", s["phone"])}">{e(s["phone"])}</a>'))
    if re.match(r'https?://', s.get('website') or ''):
        rader.append(('Nettside', f'<a href="{e(s["website"])}" rel="noopener nofollow">{e(re.sub(r"^https?://(www[.])?|/$", "", s["website"]))}</a>'))
    status = OM_STATUS[s['halalStatus']]
    kilder = [v['tekst'] + (f" ({v['dato']})" if v.get('dato') else '') for v in s.get('verification') or [] if v.get('tekst')]
    if s['halalStatus'] != 'uavklart' and kilder:
        status += ' ' + e(' '.join(kilder))
    naer = sorted((x for x in steder if x is not s), key=lambda x: avstand(s, x))[:4]
    naer = [x for x in naer if avstand(s, x) < 15]
    rute = 'https://www.google.com/maps/dir/?api=1&destination=' + quote(f"{navn}, {s['address']}" if s.get('address') else f"{s['lat']},{s['lng']}")
    apple = f"https://maps.apple.com/?daddr={s['lat']},{s['lng']}"
    innhold = (f'<h1>{e(navn)}</h1>\n'
               + (f'<p class="ingress">{e(s["description"])}</p>\n' if s.get('description') else '')
               + f'<p class="merknad">{status}</p>\n<p class="knapper"><a class="knapp" href="/#{s["id"]}">Se på kartet</a>'
               f'</p>\n<details class="rute"><summary>Veibeskrivelse</summary><p><a href="{e(apple)}" rel="noopener">Apple Kart</a>'
               f'<a href="{e(rute)}" rel="noopener">Google Kart</a></p></details>\n<dl class="fakta">'
               + ''.join(f'<div><dt>{a}</dt><dd>{b_}</dd></div>' for a, b_ in rader) + '</dl>\n'
               f'<p>Eier du stedet? <a href="/#erdueier/{s["id"]}">Bekreft halalstatusen</a>.</p>')
    if naer:
        innhold += '\n<h2>I nærheten</h2>\n' + kortliste(naer)
    smuler = [('Steder', '/steder/')] + ([('Oslo', '/steder/oslo/')] if o['bydel'] else []) \
        + ([(o['navn'], o['sti'])] if o['sti'] else []) + [(navn, f"/{s['id']}/")]
    sted = {'@context': 'https://schema.org', '@type': 'Restaurant', 'name': navn, 'url': f"{NETT}/{s['id']}/",
            'geo': {'@type': 'GeoCoordinates', 'latitude': s['lat'], 'longitude': s['lng']}}
    if s.get('address'):
        sted['address'] = s['address']
    if mat:
        sted['servesCuisine'] = mat
    if s.get('phone'):
        sted['telephone'] = '+47 ' + s['phone'] if not s['phone'].startswith('+') else s['phone']
    side(f'{tittel}: er det halal? | Halalkartet',
         f"{tittel}. Halalstatus: {STATUS[s['halalStatus']].lower()}. "
         + (f"{', '.join(mat)}. " if mat else '') + (f"{s['address']}. " if s.get('address') else '') + 'Se stedet på Halalkartet.',
         f"/{s['id']}/", innhold, smuler, data(sted))

side('Halal mat i Norge, by for by | Halalkartet',
     f'Finn halal mat i Oslo og resten av Norge. Halalkartet har {len(steder)} steder, sortert etter by og bydel.',
     '/steder/',
     f'<h1>Halal mat i Norge, by for by</h1>\n<p class="ingress">Halalkartet har {len(steder)} steder. Velg en by eller en bydel i Oslo, eller åpne kartet og se alle.</p>\n'
     f'<p class="merknad">{statustekst(steder)}</p>\n<p><a class="knapp" href="/">Åpne kartet</a></p>\n'
     f'<h2>Byer</h2>\n{omradeliste([o for o in alle_byer if o["sti"]])}\n<h2>Bydeler i Oslo</h2>\n{omradeliste(alle_bydeler)}\n'
     f'<h2>Andre steder i landet</h2>\n{kortliste(sorted((s for o in smaa_steder for s in o["steder"]), key=lambda s: (s["bydel"], s["name"].lower())))}',
     [('Steder', '/steder/')])

side('Fant ikke siden | Halalkartet', 'Siden finnes ikke.', None,
     '<h1>Vi fant ikke siden</h1>\n<p class="ingress">Lenken kan være gammel, eller adressen kan være skrevet feil.</p>\n'
     '<p><a class="knapp" href="/">Åpne kartet</a></p>\n<h2>Eller velg et område</h2>\n'
     + omradeliste([o for o in alle_byer if o['sti']]))

(UT / 'sider.css').write_text(CSS, encoding='utf-8')
(UT / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{NETT}{p}</loc></url>\n' for p in ['/', '/steder/'] + [o['sti'] for o in sider] + [f"/{s['id']}/" for s in steder])
    + '</urlset>\n', encoding='utf-8')

# Forsiden får canonical og nettstedsnavn her og ikke i index.html, for appen bygges av den fila og skal ikke ha dem.
if forside.count('</title>') != 1:
    sys.exit('Fant ikke tittelen i index.html')
if 'rel="canonical"' not in forside:
    (UT / 'index.html').write_text(forside.replace('</title>', f'</title>\n<link rel="canonical" href="{NETT}/">\n' + data(
        {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Halalkartet', 'url': NETT + '/'}).rstrip(), 1), encoding='utf-8')

print(f'{len(steder)} stedssider, {len(sider)} by- og bydelssider, /steder/, 404.html og sitemap.xml er laget.')
