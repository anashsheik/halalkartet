#!/usr/bin/env python3
"""Lager sidene søkemotorer kan finne, pluss 404.html og sitemap.xml:

  halalkartet.no/mr-bowl-storgata/          ett sted. Adressen er id-en i spots.json
  halalkartet.no/steder/                    alle byer
  halalkartet.no/steder/oslo/               én by
  halalkartet.no/steder/oslo/grunerlokka/   én bydel

Kjøres av .github/workflows/static.yml ved hver publisering, etter at filene er kopiert til _site.
Alt hentes fra spots.json, så nye og fjernede steder følger med av seg selv.
Stilen og tegningene fra Claude Design ligger i mappa sider/ ved siden av dette skriptet.
Prøv selv:  python3 .github/scripts/lag-sider.py _site
"""
import hashlib, html, json, math, pathlib, re, sys, unicodedata
from collections import defaultdict
from urllib.parse import quote

UT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '_site')
NETT = 'https://halalkartet.no'
APPEN = 'https://apps.apple.com/no/app/id6836842627'
DELER = pathlib.Path(__file__).resolve().parent / 'sider'
SVG = {f.stem: f.read_text(encoding='utf-8').strip() for f in DELER.glob('*.svg')}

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

KARTKNAPP = ('<p class="knapper"><a class="knapp stor" href="{}">' + SVG['monster-knapp'] + SVG['ikon-kart']
             + 'Se på det offisielle kartet her</a></p>')
APPBOKS = ('<aside class="app" aria-label="Appen">' + SVG['monster-app']
           + '<img class="ikon" src="/apple-touch-icon.png?v=3" alt="" width="52" height="52">'
           '<div><p class="tittel">Halalkartet har app</p><p class="under">Alt i lomma. Gratis for iPhone.</p></div>'
           f'<a class="knapp" href="{APPEN}" rel="noopener">{SVG["ikon-mobil"]}Last ned appen</a></aside>')

# «Hamburger · Hurtigmat» blir «Hamburger»: hva slags sted det er, vises bare når vi ikke vet hva slags mat det har
STEDSTYPER = ['Restaurant', 'Hurtigmat', 'Takeaway']


def norsk_dato(d):
    m = re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)', str(d))
    maaneder = 'januar februar mars april mai juni juli august september oktober november desember'.split()
    return f'{int(m[3])}. {maaneder[int(m[2]) - 1]} {m[1]}' if m and 1 <= int(m[2]) <= 12 else str(d)


def typer(s):
    mat = [c for c in s.get('cuisines') or [] if c not in STEDSTYPER]
    return mat or [c for c in STEDSTYPER if c in (s.get('cuisines') or [])][:1]


def type_mat(s):
    t = ['Bakst' if c == 'Bakeri' else c for c in typer(s)]
    return liste([t[0]] + [c if c == 'Midtøsten' else c.lower() for c in t[1:]]) if t else ''


CSP = ("default-src 'self'; script-src 'self' https://plausible.io; connect-src 'self' https://plausible.io; "
       "style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; "
       "base-uri 'self'; form-action 'none'; object-src 'none'")


def data(d):
    # «<» skrives om, så ingen tekst fra spots.json kan avslutte script-taggen
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n'


css = (DELER / 'sider.css').read_text(encoding='utf-8')
css_versjon = hashlib.sha1(css.encode()).hexdigest()[:8]


def side(tittel, beskrivelse, sti, topp, innhold, smuler=(), ekstra=''):
    """Skriver én side. topp står i det grønne feltet. sti=None gir 404.html, som søkemotorer ikke skal ta med."""
    adresse = NETT + sti if sti else None
    brod = '<nav class="smuler" aria-label="Forsiden"><ol><li><a href="/">Halalkartet</a></li></ol></nav>'
    if smuler:
        ledd = [('Halalkartet', '/')] + list(smuler)
        brod = '<nav class="smuler" aria-label="Du er her"><ol>' + ''.join(
            f'<li><a href="{e(h)}">{e(n)}</a></li>' if i < len(ledd) - 1 else f'<li aria-current="page">{e(n)}</li>'
            for i, (n, h) in enumerate(ledd)) + '</ol></nav>'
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
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=3">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&amp;family=Manrope:wght@500;600;700&amp;display=swap">
<link rel="stylesheet" href="/sider.css?v={css_versjon}">
{telling}{ekstra}</head>
<body>
<div class="gronnflate">{SVG['monster']}
<header class="topp"><div>{brod}</div></header>
<div class="{'helt' if sti else 'helt fant-ikke'}"><div>
{topp}
</div></div>
</div>
<main>
{innhold}
{APPBOKS}
</main>
<footer><div><a class="navn" href="/">Halalkartet</a><p>Skriv til <a href="mailto:post@halalkartet.no">post@halalkartet.no</a>.</p></div></footer>
</body>
</html>
'''
    fil = UT / '404.html' if sti is None else UT / sti.strip('/') / 'index.html'
    fil.parent.mkdir(parents=True, exist_ok=True)
    fil.write_text(ut, encoding='utf-8')


def omradeliste(omrader):
    """Byer og bydeler med egen side. De to første bokstavene har gullstreken under seg."""
    return '<ul class="omrader">' + ''.join(
        f'<li><a href="{o["sti"]}"><span class="navn"><span class="strek">{e(o["navn"][:2])}</span>{e(o["navn"][2:])}</span> '
        f'<span class="tall"><span class="skjult">(</span>{len(o["steder"])}<span class="skjult">)</span></span></a></li>'
        for o in omrader if o['sti']) + '</ul>'


def kort(s):
    # statusen står som skjult tekst for skjermlesere, slik designet ber om
    return (f'<li><h3><a href="/{s["id"]}/">{e(s["name"])}</a></h3><p class="type">{e(type_mat(s))}</p>'
            f'<p>{e(s.get("address") or s["bydel"])}</p><p class="skjult">Halalstatus: {STATUS[s["halalStatus"]].lower()}</p></li>')


def kortliste(l, faa=False):
    return f'<ul class="steder{" faa" if faa else ""}">\n' + '\n'.join(map(kort, l)) + '\n</ul>'


def overskrift(tekst, antall):
    return f'<h2>{e(tekst)} <span class="tall">{antall}</span></h2>\n'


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
    topp = f'<h1>Halal mat {e(o["hvor"])}</h1>'
    if er_oslo or o['bydel']:
        topp += f'\n<p class="ingress">Halalkartet har {flertall(len(l))} {e(o["hvor"])}.{e(mattekst)}{e(stroktekst)}</p>'
    innhold = '<div class="liste-topp">' + KARTKNAPP.format('/') + '</div>\n'
    if er_oslo:
        innhold += '<h2>Bydeler i Oslo</h2>\n' + omradeliste(alle_bydeler) + '\n'
    innhold += overskrift(('Alle steder ' if er_oslo else 'Stedene ') + o['hvor'], len(l)) + kortliste(l, len(l) <= 3) + '\n'
    andre = [x for x in (alle_bydeler if o['bydel'] else alle_byer) if x is not o]
    innhold += f'<h2>{"Andre bydeler i Oslo" if o["bydel"] else "Andre byer"}</h2>\n' + omradeliste(andre)
    smuler = [('Steder', '/steder/')] + ([('Oslo', '/steder/oslo/')] if o['bydel'] else []) + [(o['navn'], o['sti'])]
    side(f'Halal mat {o["hvor"]}: {flertall(len(l))} | Halalkartet',
         f'Se {flertall(len(l))} {o["hvor"]} på Halalkartet, med adresse, type mat og hvor sikker halalstatusen er.',
         o['sti'], topp, innhold, smuler,
         data({'@context': 'https://schema.org', '@type': 'ItemList', 'name': f'Steder {o["hvor"]} på Halalkartet',
               'numberOfItems': len(l), 'itemListElement': [
                   {'@type': 'ListItem', 'position': i + 1, 'name': s['name'], 'url': f"{NETT}/{s['id']}/"}
                   for i, s in enumerate(l)]}))



def avstand(a, b_):
    """Omtrentlig avstand i km, godt nok til å finne de nærmeste."""
    return math.hypot((a['lat'] - b_['lat']) * 111.2, (a['lng'] - b_['lng']) * 111.2 * math.cos(math.radians(a['lat'])))


OM_STATUS = {
    'verifisert': ('Halalstatusen er verifisert.', 'Stedet har bekreftet at maten er halal.'),
    'delvis': ('Stedet er delvis halal.', 'Noe av maten er halal, men ikke alt. Spør hvilke retter som er halal før du bestiller.'),
    'uavklart': ('Halalstatusen er uavklart.', 'Den er ikke bekreftet ennå, så spør stedet før du bestiller.')}
PRIS = {1: 'Lav', 2: 'Middels', 3: 'Høy'}
navneteller = defaultdict(int)
for s in steder:
    navneteller[s['name'].lower()] += 1

for s in steder:
    o, navn = omrade_for[s['id']], s['name']
    by = 'Oslo' if o['bydel'] else s['bydel']
    # stedsnavnet tas med i tittelen når det ikke alt står i navnet
    tittel = navn if by.lower() in navn.lower() and navneteller[navn.lower()] == 1 else \
        f"{navn}, {s['bydel']}" if navneteller[navn.lower()] > 1 else f'{navn}, {by}'
    mat, st = typer(s), s['halalStatus']
    omlenke = f'<a href="{o["sti"]}">{e(o["navn"])}</a>' if o['sti'] else e(o['navn'])
    rader = [('Adresse', e(s['address']) if s.get('address') else 'Ikke lagt inn ennå'), ('Område', omlenke)]
    if mat:
        rader.append(('Type mat', e(type_mat(s))))
    if s.get('price') in PRIS:
        rader.append(('Pris', PRIS[s['price']]))
    if s.get('phone'):
        rader.append(('Telefon', f'<a href="tel:{re.sub("[^0-9+]", "", s["phone"])}">{e(s["phone"])}</a>'))
    if re.match(r'https?://', s.get('website') or ''):
        rader.append(('Nettside', f'<a href="{e(s["website"])}" rel="noopener nofollow">{e(re.sub(r"^https?://(www[.])?|/$", "", s["website"]))}</a>'))
    kilder = [v['tekst'] + (f" ({norsk_dato(v['dato'])})" if v.get('dato') else '') for v in s.get('verification') or [] if v.get('tekst')]
    vet = ' '.join(kilder) if st != 'uavklart' and kilder else 'Stedet har ikke bekreftet halalstatusen til oss ennå.' if st == 'uavklart' else 'Statusen er lagt inn av Halalkartet.'
    naer = sorted((x for x in steder if x is not s), key=lambda x: avstand(s, x))[:4]
    naer = [x for x in naer if avstand(s, x) < 15]
    rute = 'https://www.google.com/maps/dir/?api=1&destination=' + quote(f"{navn}, {s['address']}" if s.get('address') else f"{s['lat']},{s['lng']}")
    apple = f"https://maps.apple.com/?daddr={s['lat']},{s['lng']}"
    meta = [e(m) for m in [type_mat(s), o['navn'], PRIS[s['price']].lower() + ' pris' if s.get('price') in PRIS else ''] if m]
    topp = (f'<div class="rad"><div><h1>{e(navn)}</h1><p class="meta">' + ', '.join(f'<span>{m}</span>' for m in meta)
            + f'</p></div>{SVG["stempel-" + st]}</div>')
    innhold = ('<div class="sted">\n<div class="handling">' + KARTKNAPP.format('/#' + s['id'])
               + f'<button class="rute-knapp" type="button" popovertarget="rutevalg" aria-haspopup="dialog">{SVG["ikon-rute"]}Veibeskrivelse</button>'
               '<div class="rutevalg" id="rutevalg" popover role="dialog" aria-label="Veibeskrivelse"><div class="rutevalg-topp">'
               f'<button class="lukk" type="button" popovertarget="rutevalg" popovertargetaction="hide" aria-label="Lukk">{SVG["ikon-lukk"]}</button></div>'
               f'<p class="rutevalg-liste"><a href="{e(apple)}" rel="noopener"><span>Apple Kart</span>{SVG["ikon-ut"]}</a>'
               f'<a href="{e(rute)}" rel="noopener"><span>Google Kart</span>{SVG["ikon-ut"]}</a></p></div></div>\n'
               f'<section class="status-kort {st}" aria-labelledby="om-status"><div class="hode"><h2 id="om-status">Om halalstatusen</h2>{SVG.get("skjold-" + st, "")}</div>\n'
               f'<p class="merknad dom"><b>{OM_STATUS[st][0]}</b> {OM_STATUS[st][1]}</p>\n'
               f'<div class="boks"><span class="etikett">Dette vet vi</span><p>{e(vet)}</p></div>\n'
               '<p class="liten">Halalkartet sertifiserer ikke selv. Vi viser det stedet har bekreftet.</p></section>\n'
               '<div class="om"><h2 class="skjult">Om stedet</h2>\n<dl class="fakta">'
               + ''.join(f'<div><dt>{a}</dt><dd>{b_}</dd></div>' for a, b_ in rader) + '</dl></div>\n</div>')
    if naer:
        innhold += '\n<h2>I nærheten</h2>\n' + kortliste(naer)
    smuler = [('Steder', '/steder/')] + ([('Oslo', '/steder/oslo/')] if o['bydel'] else []) \
        + ([(o['navn'], o['sti'])] if o['sti'] else []) + [(navn, f"/{s['id']}/")]
    sted = {'@context': 'https://schema.org', '@type': 'Restaurant', 'name': navn, 'url': f"{NETT}/{s['id']}/",
            'geo': {'@type': 'GeoCoordinates', 'latitude': s['lat'], 'longitude': s['lng']}}
    if s.get('address'):
        sted['address'] = s['address']
    if mat and mat[0] not in STEDSTYPER:
        sted['servesCuisine'] = mat
    if s.get('phone'):
        sted['telephone'] = '+47 ' + s['phone'] if not s['phone'].startswith('+') else s['phone']
    side(f'{tittel}: er det halal? | Halalkartet',
         f"{tittel}. Halalstatus: {STATUS[s['halalStatus']].lower()}. "
         + (f"{type_mat(s)}. " if mat else '') + (f"{s['address']}. " if s.get('address') else '') + 'Se stedet på Halalkartet.',
         f"/{s['id']}/", topp, innhold, smuler, data(sted))

side('Halal mat i Norge, by for by | Halalkartet',
     f'Finn halal mat i Oslo og resten av Norge. Halalkartet har {len(steder)} steder, sortert etter by og bydel.',
     '/steder/', '<h1>Halal mat i Norge, <span class="linje">by for by</span></h1>',
     '<div class="liste-topp">' + KARTKNAPP.format('/') + '</div>\n<h2>Byer</h2>\n' + omradeliste(alle_byer)
     + '\n<h2>Bydeler i Oslo</h2>\n' + omradeliste(alle_bydeler) + '\n'
     + overskrift('Andre steder i landet', sum(len(o['steder']) for o in smaa_steder))
     + kortliste(sorted((s for o in smaa_steder for s in o['steder']), key=lambda s: (s['bydel'], s['name'].lower()))),
     [('Steder', '/steder/')])

side('Fant ikke siden | Halalkartet', 'Siden finnes ikke.', None,
     '<h1>Vi fant ikke siden</h1>\n<p class="ingress">Lenken kan være gammel, eller adressen kan være skrevet feil. Dobbeltsjekk adressen.</p>',
     '<div class="liste-topp">' + KARTKNAPP.format('/') + '</div>\n<h2>Eller velg et område</h2>\n' + omradeliste(alle_byer))

(UT / 'sider.css').write_text(css, encoding='utf-8')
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
