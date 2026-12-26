const STATUS_ORDER = ['verifisert', 'delvis', 'uavklart'];
const TEGN = {
  verifisert: '<span class="tegn-ar">حلال</span>',
  delvis:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M12 5v8.5"/><circle cx="12" cy="19" r=".5"/></svg>',
  uavklart:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 8.8a3.5 3.5 0 016.8 1.1c0 2.3-3.4 2.9-3.4 5.1"/><circle cx="12" cy="19.2" r=".6" fill="currentColor"/></svg>'
};
const STATUS = {
  'verifisert': { label: 'Verifisert halal', color: '#2E7D4F', pin: 'pin-verifisert',
                  shape: '50%', kort: 'Verifisert', tegn: TEGN.verifisert },
  'delvis':     { label: 'Delvis halal',     color: '#D9600F', pin: 'pin-delvis',
                  shape: '50%', kort: 'Delvis',     tegn: TEGN.delvis },
  'uavklart':   { label: 'Uavklart',         color: '#636B67', pin: 'pin-uavklart',
                  shape: '50%', kort: 'Uavklart',   tegn: TEGN.uavklart }
};
const priceLabel = p => '<span class="price pris-' + p + '">' + '$'.repeat(p) + '</span>';
const el = id => document.getElementById(id);
const erMobil = () => window.innerWidth <= 720;

// Appen
// Inne i iPhone-appen har halalkartet-app lagt inn window.HalalNative før denne fila kjører. Da brukes telefonens
// egen posisjon, deling, statuslinje og vibrasjon, og stedene hentes ferske fra halalkartet.no.
// På nettsiden finnes den ikke. Da er APP null, og alt er som før.
const APP = window.HalalNative || null;
if (APP) document.documentElement.classList.add('i-app');

// Språk: norsk er grunnspråket, engelsk slås opp her. Nøkkelen er den norske teksten.
// Nettsiden og appen starter på norsk. Engelsk får man ved å velge det selv, og valget huskes.
const SPRAK_NOKKEL = 'halalkartet-sprak';
let sprak = (function () {
  try { const valgt = localStorage.getItem(SPRAK_NOKKEL); if (valgt === 'en' || valgt === 'nb') return valgt; } catch (e) {}
  return 'nb';
})();
const MANGLER = new Set();
const ENGELSK = {
  // toppen, menyen og lista
  'Meny': 'Menu', 'Nær meg': 'Near me', 'Tips oss': 'Suggest a place', 'Tips oss (fane)': 'Suggest', 'Lagrede steder': 'Saved places', 'Søk': 'Search',
  'Finn halal nær deg': 'Find halal near you', 'Filtre': 'Filters', 'Sorter listen': 'Sort the list',
  'Anbefalt': 'Recommended', 'Nærmest': 'Nearest', 'Navn A–Å': 'Name A–Z', 'Pris lav–høy': 'Price low–high',
  'Lukk menyen': 'Close menu', 'Tips oss om et sted': 'Suggest a place', 'Si ifra om feil': 'Report an error', 'FAQ': 'FAQ',
  'Personvern': 'Privacy', 'Vilkår': 'Terms', 'Om oss': 'About us', 'Kontakt oss': 'Contact us', 'Kontakt': 'Contact',
  'Finn steder nær meg': 'Find places near me', 'Hva har du lyst på? Søk sted, cuisine eller adresse': 'What are you craving? Search place, cuisine or address',
  'Halalkartet, start på nytt': 'Halalkartet, start over', 'Hurtigfiltre': 'Quick filters', 'Åpne filtrene': 'Open filters',
  'Åpne filtrene, {n} på': 'Open filters, {n} on', 'Lukk filtrene': 'Close filters', 'Nullstill': 'Reset', 'Vis steder': 'Show places',
  'Steder på kartet': 'Places on the map', 'Vis liste': 'Show list', 'Steder': 'Places', 'Steder i {b}': 'Places in {b}',
  'Sorter:': 'Sort:', 'Kart': 'Map', 'Hovedmeny': 'Main menu', 'Lagret': 'Saved', 'Mer': 'More', 'Lukk': 'Close', 'Informasjon': 'Information',
  'Si ifra eller kontakt oss': 'Report an error or contact us', 'Ofte stilte spørsmål': 'Frequently asked questions',
  'Utvalgte steder': 'Featured places', 'Fem utvalgte steder som vi mener du burde prøve.': 'Five featured places we think you should try.',
  'Mat det er verdt å ta turen for. Sveip deg gjennom og finn ditt neste favorittmåltid.': 'Food worth the trip. Swipe through and find your next favourite meal.',
  
  'sted': 'place', 'steder': 'places', '1 sted': '1 place', '{n} steder': '{n} places', 'av {n} steder': 'of {n} places',
  'Alle steder': 'All places', 'Utforsk andre steder': 'Explore other places', '{n} steder · {o}': '{n} places · {o}', ' og ': ' and ', '{n} områder': '{n} areas',
  'Ingen treff': 'No results', 'Prøv å fjerne et filter eller søk på noe annet.': 'Try removing a filter or searching for something else.',
  'Ingen lagrede steder ennå': 'No saved places yet',
  '{navn} er ikke lenger på kartet.': '{navn} is no longer on the map.', 'Et sted du hadde lagret, er ikke lenger på kartet.': 'A place you had saved is no longer on the map.',
  'Det kan ha stengt.': 'It may have closed.', 'Skjønner': 'Got it', 'Avbryt': 'Cancel',
  '{n} steder du hadde lagret, er ikke lenger på kartet': '{n} places you had saved are no longer on the map',
  'Trykk på hjertet ved et sted for å lagre det. Lagrede steder ligger bare på denne enheten.': 'Tap the heart on a place to save it. Saved places are only stored on this device.',
  'Trykk på hjertet på et sted for å lagre det her.': 'Tap the heart on a place to save it here.',
  'Fant ikke dataene': 'Could not load the data', 'Prøv å laste siden på nytt.': 'Try reloading the page.',
  'Kartet venter på data': 'The map is waiting for data',
  'Appen fikk ikke lastet stedene. Lukk appen og åpne den igjen.': 'The app could not load the places. Close the app and open it again.',
  'Lukk appen og åpne den igjen.': 'Close the app and open it again.',
  'Du er uten nett. Kartet og nye steder kommer når du er på nett igjen.': 'You are offline. The map and new places will load when you are back online.',
  'Appen fikk ikke lastet {f}. Prøv å laste siden på nytt. Hjelper ikke det, står feilen i nettleserkonsollen.': 'The app could not load {f}. Try reloading the page. If that does not help, the error is shown in the browser console.',
  // status og filtre
  'Verifisert halal': 'Verified halal', 'Delvis halal': 'Partly halal', 'Dette vet vi': 'What we know', 'Kilde: {k}': 'Source: {k}', 'Denne restauranten er': 'This restaurant is', 'delvis halal': 'partly halal', 'uavklart': 'unconfirmed', 'Uavklart': 'Unconfirmed', 'Verifisert': 'Verified', 'Delvis': 'Partly',
  'Halal-status': 'Halal status', 'Kun verifisert': 'Verified only', '+ delvis': '+ partly', '+ uavklart': '+ unconfirmed', '+ Delvis': '+ Partly', 'Alle': 'All',
  'Bare steder vi har bekreftet som helt halal.': 'Only places we have confirmed as fully halal.',
  'Også steder der bare deler av menyen er halal.': 'Also places where only part of the menu is halal.',
  'Alt vi kjenner til, også steder vi ikke har rukket å sjekke ennå.': 'Everything we know of, including places we have not checked yet.',
  'Et eget utvalg av statuser.': 'A custom selection of statuses.', '{s}, {n} steder': '{s}, {n} places',
  'Pris': 'Price', 'Område': 'Area', 'Åpningstider': 'Opening hours', 'Se på Google': 'See on Google', 'Se åpningstider': 'See opening hours',
  'Åpningstider for {navn} på Google Kart': 'Opening hours for {navn} on Google Maps',
  'Uten alkohol': 'No alcohol', 'Skjul steder som serverer alkohol': 'Hide places that serve alcohol', 'Uten kjent alkoholservering': 'No known alcohol service',
  'Alkohol': 'Alcohol', 'Rimelig': 'Inexpensive', 'Middels': 'Moderate', 'Dyrere': 'Pricier', 'Ingen kjent': 'None known', 'Serverer': 'Serves',
  '«Ingen kjent» betyr at vi ikke vet om stedet serverer alkohol.': '“None known” means we do not know whether the place serves alcohol.',
  'Sortering': 'Sorting', 'Sorter': 'Sort', 'Ingen grupper': 'No groups', 'Grupper listen': 'Group the list', 'Finn de nærmeste stedene': 'Find the nearest places', 'Standard': 'Default', 'A–Å': 'A–Z', 'Vis færre': 'Show fewer', 'Vis alle {n}': 'Show all {n}',
  'Ingen steder passer': 'No places match', 'Vis alle {n} steder': 'Show all {n} places', 'Vis {n} steder': 'Show {n} places', 'Vis 1 sted': 'Show 1 place',
  'Fjern filteret {t}': 'Remove filter {t}', '{t}, åpner filtrene': '{t}, opens filters', '{n} filtre': '{n} filters',
  'kun verifisert': 'verified only', 'av {n} steder som er': 'of {n} places that are', 'uten uavklarte': 'without unconfirmed', 'utvalgte statuser': 'selected statuses',
  'serverer alkohol': 'serves alcohol', 'uten kjent alkohol': 'no known alcohol',
  'Filtrer på område': 'Filter by area', 'Alle områder': 'All areas', 'Filtrer på cuisine': 'Filter by cuisine',
  'Filtrer på prisnivå': 'Filter by price', 'Alle priser': 'All prices', '$ · Rimelig': '$ · Inexpensive', '$$ · Middels': '$$ · Moderate', '$$$ · Dyrere': '$$$ · Pricier',
  'Filtrer på alkoholservering': 'Filter by alcohol', 'Alkohol: alle steder': 'Alcohol: all places', 'Halal mat, serverer alkohol': 'Halal food, serves alcohol',
  'Ingen kjent alkoholservering': 'No known alcohol', 'Sorter etter': 'Sort by', 'Nærmest meg': 'Nearest me',
  // steder
  'Cuisine': 'Cuisine',
  'Bare steder vi selv har sjekket.': 'Only places we have checked ourselves.',
  'Steder vi har sjekket, og steder der deler av menyen er halal.': 'Places we have checked, and places where part of the menu is halal.',
  'Vis 1 verifisert sted': 'Show 1 verified place', 'Vis {n} verifiserte steder': 'Show {n} verified places', 'Filter': 'Filters',
  'Veibeskrivelse': 'Directions', 'Se stedet': 'View place', 'Se hele siden': 'View full page', 'Ring': 'Call', 'Nett': 'Website',
  'Fjern {navn} fra Lagret': 'Remove {navn} from Saved', 'Lagre {navn}': 'Save {navn}', 'Lagre': 'Save',
  'Kunne ikke lagre på denne enheten': 'Could not save on this device', 'Fjernet fra Lagret': 'Removed from Saved', 'Lagret på denne enheten': 'Saved on this device',
  'Vi har ikke skrevet ned hvordan statusen er bekreftet ennå.': 'We have not yet written down how the status was confirmed.',
  'Ikke bekreftet med dato': 'Not confirmed with a date', 'Sist bekreftet {d}': 'Last confirmed {d}', ', over et halvår siden': ', more than six months ago',
  'Adresse': 'Address', 'Telefon': 'Phone', 'Serveres': 'Served', 'Ingen kjent servering': 'None known',
  'Tilbake': 'Back', 'Del {navn}': 'Share {navn}', 'Del': 'Share', 'Send et tips til': 'Suggest another place', 'Om halal-statusen': 'Halal status',
  'Halalkartet sertifiserer ikke selv.': 'Halalkartet does not certify places itself.', 'Hva betyr statusene?': 'What do the statuses mean?',
  'Åpne i {app}': 'Open in {app}', 'Apple Kart': 'Apple Maps', 'Google Kart': 'Google Maps', 'Ser du noe som er feil?': 'Something wrong?', 'Si ifra, så sjekker vi stedet på nytt.': 'Let us know, and we will check the place again.',
  'Si ifra': 'Report', 'Si ifra!': 'Report it!', 'Om {navn}: ': 'About {navn}: ',
  'Lenke kopiert': 'Link copied', 'Kunne ikke kopiere lenken': 'Could not copy the link', 'Kopier lenken fra adressefeltet': 'Copy the link from the address bar',
  'Nettleseren din støtter ikke posisjon.': 'Your browser does not support location.',
  'Fant ikke posisjonen din. Sjekk at nettleseren har tilgang til posisjon.': 'Could not find your location. Check that the browser has access to location.',
  'Halalkartet har ikke tilgang til posisjonen din. Trykk her for å åpne Innstillinger.': 'Halalkartet does not have access to your location. Tap here to open Settings.',
  'Stedstjenester er slått av på telefonen. Slå dem på i Innstillinger for å se steder nær deg.': 'Location Services are turned off on your phone. Turn them on in Settings to see places near you.',
  'Posisjon er slått av på telefonen. Slå den på i Innstillinger for å se steder nær deg.': 'Location is turned off on your phone. Turn it on in Settings to see places near you.',
  'Ingen steder er bekreftet ennå. Vi kontakter alle stedene nå.': 'No places are confirmed yet. We are contacting every place now.',
  'Fant ikke posisjonen din akkurat nå. Prøv igjen om litt.': 'Could not find your location right now. Try again in a moment.',
  // skjemaene
  'Vi er i startfasen og bygger kartet sammen med dere. Tips oss om en restaurant du mener er halal, så sjekker vi den.': 'We are just getting started and are building the map together with you. Tell us about a restaurant you believe is halal, and we will check it.',
  'Restaurantens navn': 'Name of the restaurant', 'påkrevd': 'required', 'frivillig': 'optional', 'Adresse eller by/bydel': 'Address or city/area',
  'F.eks. Oslo eller Storgata 17': 'E.g. Oslo or Storgata 17', 'Hva vet du om stedet?': 'What do you know about the place?',
  'Velg ett': 'Choose one', 'Helt halal': 'Fully halal', 'Halal mat, men serverer alkohol som drikke': 'Halal food, but serves alcoholic drinks',
  'Delvis halal – deler av menyen er ikke halal': 'Partly halal – parts of the menu are not halal', 'Serverer svinekjøtt': 'Serves pork',
  'Usikker – vil gjerne at dere sjekker': 'Not sure – please check', 'Hvordan vet du det?': 'How do you know?',
  'Sertifikat i lokalet, personalet har sagt det, eller du spiser der ofte …': 'A certificate on the wall, the staff told you, or you eat there often …',
  'Telefon eller e-post': 'Phone or email', 'Takk. Vi ser på stedet og legger det inn når vi har sjekket det.': 'Thank you. We will look into the place and add it once we have checked it.',
  'Vennligst ikke send oss steder som ikke har noe halal på menyen, eller rene vegetar- og veganrestauranter.': 'Please do not send us places with nothing halal on the menu, or purely vegetarian and vegan restaurants.',
  'Send inn tips': 'Send tip', 'Send inn': 'Send', 'Navn': 'Name', 'Hvor kommer du fra? By eller bydel': 'Where are you from? City or area', 'Meldingen din': 'Your message',
  'Har du et tips om et sted, funnet en feil, eller vil du bare si hva du synes, så hører vi gjerne fra deg. Fyll ut skjemaet under.': 'Do you have a tip about a place, found an error, or just want to tell us what you think? We would love to hear from you. Fill in the form below.',
  'Navn og hvor du kommer fra er frivillig, men det hjelper oss mye. Skriver du inn telefon eller e-post, kan vi komme tilbake til deg.': 'Name and where you are from are optional, but they help us a lot. If you leave a phone number or email, we can get back to you.',
  'Ser du noe som er feil på et sted? Skriv hvilket sted det gjelder og hva som er feil, så sjekker vi det.': 'Is something wrong about a place? Tell us which place and what is wrong, and we will check it.',
  'Skriv en gyldig e-post (med én @ og et punktum) eller et telefonnummer, eller la feltet stå tomt.': 'Enter a valid email (with one @ and a dot) or a phone number, or leave the field empty.',
  'Takk for at du sier fra. Meldingen din er sendt, og vi svarer så snart vi kan.': 'Thank you for letting us know. Your message has been sent, and we will reply as soon as we can.',
  'Støtt Halalkartet': 'Support Halalkartet', 'Støtt oss': 'Support us', 'Velg beløp': 'Choose amount', 'Gi {b} kr med Vipps': 'Give {b} kr with Vipps',
  'Vipps er ikke koblet til ennå. Vi sier fra her når det er klart.': 'Vipps is not connected yet. We will say so here when it is ready.',
  'Sender': 'Sending', 'Vi får dessverre ikke tatt imot skjemaer akkurat nå. Teksten din står igjen.': 'Unfortunately we cannot receive forms right now. Your text is still here.',
  'Beklager, noe gikk galt. Prøv igjen om litt.': 'Sorry, something went wrong. Please try again shortly.',
  'Halalkartet · Utforsk halal mat over hele Norge': 'Halalkartet · Explore halal food across Norway',
  'Mangler vi et sted, kan du tipse oss.': 'If a place is missing, you can suggest it.', 'Finn steder på kartet': 'Find places on the map',
  'Vis på kartet': 'Show on map', '{i} av {n}': '{i} of {n}',
  // kjøkken
  'Arabisk': 'Arabic', 'Asiatisk': 'Asian', 'Bakeri': 'Bakery', 'Balkansk': 'Balkan', 'Dessert': 'Dessert', 'Falafel': 'Falafel', 'Gresk': 'Greek', 'Gyros': 'Gyros', 'Sandwich': 'Sandwiches', 'Somalisk': 'Somali',
  'Grill': 'Grill', 'Hamburger': 'Burgers', 'Hurtigmat': 'Fast food', 'Indisk': 'Indian', 'Kafé': 'Café', 'Kebab': 'Kebab', 'Koreansk': 'Korean',
  'Kylling': 'Chicken', 'Libanesisk': 'Lebanese', 'Marokkansk': 'Moroccan', 'Meksikansk': 'Mexican', 'Middelhavsk': 'Mediterranean',
  'Midtøsten': 'Middle Eastern', 'Pakistansk': 'Pakistani', 'Pizza': 'Pizza', 'Punjabi': 'Punjabi', 'Restaurant': 'Restaurant', 'Sushi': 'Sushi',
  'Syrisk': 'Syrian', 'Takeaway': 'Takeaway', 'Thai': 'Thai', 'Tyrkisk': 'Turkish', 'Usbekisk': 'Uzbek', 'Vegansk': 'Vegan', 'Østafrikansk': 'East African',
  // hvordan statusen er bekreftet
  'Registrert som helt halal.': 'Registered as fully halal.', 'Halal-status er ikke bekreftet ennå.': 'Halal status not confirmed yet.',
  'Menyen er halal, men stedet serverer også svin.': 'The menu is halal, but the place also serves pork.', 'Deler av menyen er ikke halal.': 'Parts of the menu are not halal.',
  'Alt unntatt én rett er halal.': 'Everything except one dish is halal.', 'Alt er halal bortsett fra and og reinsdyr.': 'Everything is halal except duck and reindeer.',
  'Kun kylling og biff er halal.': 'Only chicken and beef are halal.', 'Halal-retter finnes, men spør i disken.': 'Halal dishes are available, but ask at the counter.',
  'Registrert som helt halal mat. Serverer alkoholholdig drikke.': 'Registered as fully halal food. Serves alcoholic drinks.', 'Serverer alkoholholdig drikke.': 'Serves alcoholic drinks.',
  'Kun burgerne er halal.': 'Only the burgers are halal.', 'Må sjekkes – uavklart inntil videre.': 'Needs checking – unconfirmed for now.',
  'Alt er halal bortsett fra svinerettene.': 'Everything is halal except the pork dishes.',
  // beskrivelser
  'Klassisk indisk mat i flotte omgivelser.': 'Classic Indian food in lovely surroundings.', 'Restaurant med tradisjonell indisk mat.': 'Restaurant serving traditional Indian food.',
  'Indisk restaurant med tradisjonell mat.': 'Indian restaurant with traditional food.', 'Jemenittisk restaurant (mandi).': 'Yemeni restaurant (mandi).',
  'Stilig sted med vin og indiske retter.': 'Stylish place with wine and Indian dishes.', 'Klassisk thaimat i uformelle omgivelser.': 'Classic Thai food in a casual setting.',
  'Uformelt sted for indiske spesialiteter.': 'Casual place for Indian specialities.', 'Elegant restaurant for biff og vin.': 'Elegant restaurant for steak and wine.',
  'Trendy matområde med global mat og DJ-er.': 'Trendy food hall with global food and DJs.', 'Restaurant med tradisjonell koreansk mat.': 'Restaurant serving traditional Korean food.',
  'Restaurant med nordindiske spesialiteter.': 'Restaurant with North Indian specialities.',
  // ventebeskjeden
  'Vi kontakter alle stedene nå.': 'We are contacting every place now.', 'Vi kontakter resten av stedene nå.': 'We are contacting the rest of the places now.',
  'Bekreftet av stedet': 'Confirmed by the place', 'Eier': 'Owner', 'Daglig leder': 'Manager', 'Ansatt': 'Staff', 'Annet': 'Other',
  // eiersiden
  'Eier du stedet? Bekreft halalstatusen': 'Do you own this place? Confirm the halal status', 'Er du eier?': 'Do you own a place?',
  'Halalkartet viser hvor du finner halal mat i Norge, og hvor sikker halalstatusen er. Nå ber vi alle stedene på kartet om å bekrefte statusen sin selv. Det tar to minutter og er gratis.':
    'Halalkartet shows where to find halal food in Norway, and how certain the halal status is. We are now asking every place on the map to confirm its own status. It takes two minutes and is free.',
  'Merkene på kartet': 'The marks on the map', 'Slik gjør du': 'How it works', 'Bekreft halalstatusen': 'Confirm the halal status',
  'Verifisert halal.': 'Verified halal.', 'Stedet har bekreftet at all maten er halal.': 'The place has confirmed that all the food is halal.',
  'Delvis halal.': 'Partly halal.', 'Deler av menyen er halal. Stedssiden sier hva som gjelder.': 'Part of the menu is halal. The place page says which part.',
  'Uavklart.': 'Unconfirmed.', 'Statusen er ikke bekreftet ennå. Her står alle stedene i dag.': 'The status is not confirmed yet. Every place is here today.',
  'Fyll ut skjemaet under.': 'Fill in the form below.', 'Vi går gjennom svaret og tar kontakt hvis noe er uklart.': 'We go through your answer and get in touch if anything is unclear.',
  'Stedet får riktig merke, og stedssiden viser hvem som bekreftet og når. Verifiserte steder får et klistremerke til vinduet.':
    'The place gets the right mark, and its page shows who confirmed it and when. Verified places get a sticker for the window.',
  'Stedet': 'The place', 'Velg stedet ditt': 'Choose your place', 'Stedet står ikke på kartet (annet)': 'The place is not on the map (other)', 'Skriv hele navnet og adressen på stedet': 'Write the full name and address of the place',
  'Navnet ditt': 'Your name', 'Rollen din': 'Your role', 'Velg en': 'Choose one',
  'E-post': 'Email', 'Hvor mye av maten er halal?': 'How much of the food is halal?', 'All maten er halal': 'All the food is halal',
  'Deler av menyen er halal': 'Part of the menu is halal', 'Ingenting er halal': 'None of it is halal', 'Hva er ikke halal?': 'What is not halal?',
  'Hvordan sikrer dere at kjøttet er halal?': 'How do you make sure the meat is halal?', 'Leverandør, slakteri eller sertifikat': 'Supplier, slaughterhouse or certificate',
  'Serverer dere alkohol?': 'Do you serve alcohol?', 'Ja': 'Yes', 'Nei': 'No', 'Lenke til logoen': 'Link to your logo',
  'Lim inn en lenke her, last opp fila under, eller svar på e-posten fra oss med logoen som vedlegg. Helst kvadratisk, PNG eller SVG. Vi bruker bare logoer stedet har sendt oss selv.':
    'Paste a link here, upload the file below, or reply to our email with the logo attached. Square if possible, PNG or SVG. We only use logos the place has sent us itself.',
  'Jeg bekrefter at opplysningene stemmer, og at Halalkartet kan vise rollen min og datoen på stedssiden.':
    'I confirm that the information is correct, and that Halalkartet may show my role and the date on the place page.',
  'Send bekreftelsen': 'Send confirmation',
  'Du trenger ikke ta med +47.': 'You do not need to include +47.', 'Skriv navnet på stedet': 'Type the name of the place', 'Skriv navnet og velg stedet fra lista.': 'Type the name and choose the place from the list.',
  'Last opp logoen': 'Upload your logo', 'Velg en PNG- eller SVG-fil': 'Choose a PNG or SVG file', 'Bare PNG eller SVG, høyst 5 MB': 'PNG or SVG only, up to 5 MB',
  'Fjern fila': 'Remove file', 'Fila må være PNG eller SVG.': 'The file must be PNG or SVG.', 'Fila er større enn 5 MB.': 'The file is larger than 5 MB.',
  'Logoen kom ikke med. Svar på e-posten fra oss med logoen som vedlegg.': 'The logo did not come through. Please reply to our email with the logo attached.',
  'Takk! Vi går gjennom svaret og oppdaterer stedet på kartet. Er noe uklart, tar vi kontakt.': 'Thank you! We will go through your answer and update the place on the map. If anything is unclear, we will get in touch.',
  'Vi bruker opplysningene bare til å oppdatere stedet og til å kontakte deg om det.': 'We only use this information to update the place and to contact you about it.',
  'Lim inn en lenke her, eller svar på e-posten fra oss med logoen som vedlegg. Helst kvadratisk, PNG eller SVG. Vi bruker bare logoer stedet har sendt oss selv.':
    'Paste a link here, or reply to our email with the logo attached. Square if possible, PNG or SVG. We only use logos the place has sent us itself.',
  'Statusen er ikke bekreftet ennå.': 'The status is not confirmed yet.',
  // Ramadan
  'Iftar': 'Iftar', 'Ramadan': 'Ramadan', 'Åpningstider i Ramadan': 'Opening hours in Ramadan', 'Fra stedet': 'From the place',
  'Har iftar-tilbud i Ramadan': 'Has an iftar offer in Ramadan', 'Vis bare steder som har lagt inn iftar-meny eller buffet': 'Only show places that have added an iftar menu or buffet',
  'med iftar': 'with iftar', 'Iftar-tilbud': 'Iftar offer', 'Har iftar-tilbud': 'Has an iftar offer',
  'Ingen steder har lagt inn iftar-tilbud ennå.': 'No places have added an iftar offer yet.',
  'Har dere iftar-meny eller buffet i Ramadan?': 'Do you have an iftar menu or buffet in Ramadan?', 'Vet ikke ennå': 'Not sure yet',
  'Fortell kort om iftar-tilbudet': 'Tell us briefly about the iftar offer', 'F.eks. iftar-buffet 349 kr': 'E.g. iftar buffet 349 kr',
  'Har dere andre åpningstider i Ramadan?': 'Do you have different opening hours in Ramadan?', 'F.eks. åpent til kl. 02': 'E.g. open until 2 am',
  'Høyst 80 tegn. Teksten vises på stedssiden i Ramadan.': 'Up to 80 characters. The text is shown on the place page in Ramadan.',
  // Ramadan-skjemaet (halalkartet.no/#ramadan)
  'Ramadan på Halalkartet': 'Ramadan on Halalkartet',
  'Har dere Ramadan-kampanjer, buffet eller egne åpningstider i Ramadan? Fyll ut skjemaet, så vises det på restauranten i Halalkartet.':
    'Do you have Ramadan offers, a buffet or different opening hours in Ramadan? Fill in the form and it will be shown on your restaurant in Halalkartet.',
  'Har dere kampanje eller buffet, får restauranten Ramadan-merket på kartet, så flere finner dere.': 'If you have an offer or a buffet, your restaurant gets the Ramadan mark on the map, so more people find you.',
  'Ramadan-skjemaet': 'The Ramadan form', 'Fyll ut skjemaet': 'Fill in the form', 'Kampanje': 'Offer',
  'Har dere Ramadan-kampanjer eller buffet?': 'Do you have Ramadan offers or a buffet?',
  'Fortell kort om kampanjen': 'Tell us briefly about the offer', 'F.eks. Ramadan-buffet 349 kr': 'E.g. Ramadan buffet 349 kr',
  'Høyst 80 tegn. Teksten vises på stedssiden.': 'Up to 80 characters. The text is shown on the place page.',
  'Må man bestille bord?': 'Do guests need to book a table?', 'Anbefales': 'Recommended',
  'Serverer dere suhur, maten før soloppgang?': 'Do you serve suhur, the meal before dawn?',
  'Noe mer vi bør vite?': 'Anything else we should know?',
  'Jeg bekrefter at opplysningene stemmer, og at Halalkartet kan vise dem på stedssiden i Ramadan.':
    'I confirm that the information is correct, and that Halalkartet may show it on the place page in Ramadan.',
  'Send Ramadan-skjemaet': 'Send the Ramadan form',
  'Takk! Vi legger inn opplysningene og viser dem på kartet i Ramadan. Er noe uklart, tar vi kontakt.':
    'Thank you! We will add the information and show it on the map in Ramadan. If anything is unclear, we will get in touch.',
  'Vi bruker opplysningene bare til å vise Ramadan-tilbudet på stedet og til å kontakte deg om det.':
    'We only use this information to show the Ramadan offer on the place and to contact you about it.',
  'Har dere Ramadan-kampanjer eller egne åpningstider i Ramadan?': 'Do you have Ramadan offers or different opening hours in Ramadan?',
  'Fyll ut Ramadan-skjemaet': 'Fill in the Ramadan form'
};
// tekster med markup, slått opp med en egen nøkkel
const ENGELSK_HTML = {
  tipsLead: 'We would most like restaurants and other places to eat in <strong>the big cities</strong>, but you are also welcome to suggest a place anywhere in the country.',
  kontaktEpost: 'You can also email us at <a href="mailto:post@halalkartet.no">post@halalkartet.no</a>.'
};
function T(nb, verdier) {
  let s = nb;
  if (sprak === 'en') {
    if (ENGELSK[nb] !== undefined) s = ENGELSK[nb]; else MANGLER.add(nb);
  }
  return verdier ? s.replace(/\{(\w+)\}/g, function (m, k) { return verdier[k]; }) : s;
}
// Teksten til et valg i de skjulte filterlistene. Områder er stedsnavn og står som de er.
function valgtTekst(x, o) {
  o = o || x.options[x.selectedIndex];
  return x.id === 'fBydel' ? o.text : T(o.text);
}
const GLOBUS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 010 18 15 15 0 010-18z"/></svg>';
// Knappen viser språket du bytter til, og navnet står på det språket
function sprakknapp(kls, attr) {
  const til = sprak === 'en' ? { kort: 'NO', lang: 'no', navn: 'Bytt til norsk' } : { kort: 'EN', lang: 'en', navn: 'Switch to English' };
  return '<button type="button" class="' + kls + '" ' + attr + ' lang="' + til.lang + '">' + GLOBUS + '<span>' + til.kort + '</span><span class="vh">, ' + til.navn + '</span></button>';
}

// Faste tekster i index.html: data-t er teksten, data-ta lister attributter, data-th slår opp markup,
// og data-sprak="nb"/"en" er hele blokker som byttes ut (de lange infosidene)
function oversettStatisk() {
  const en = sprak === 'en';
  document.documentElement.lang = en ? 'en' : 'no';
  document.title = T('Halalkartet · Utforsk halal mat over hele Norge');
  document.querySelectorAll('[data-t]').forEach(function (x) {
    if (x.dataset.nb === undefined) x.dataset.nb = x.textContent;
    // data-t="nøkkel" gir en egen oversettelse når samme norske ord trenger kortere engelsk
    x.textContent = en ? T(x.dataset.t || x.dataset.nb) : x.dataset.nb;
  });
  document.querySelectorAll('[data-ta]').forEach(function (x) {
    x.dataset.ta.split(',').forEach(function (a) {
      const k = 'nb' + a.replace(/(^|-)([a-z])/g, function (m, s, c) { return c.toUpperCase(); });
      if (x.dataset[k] === undefined) x.dataset[k] = x.getAttribute(a) || '';
      x.setAttribute(a, T(x.dataset[k]));
    });
  });
  document.querySelectorAll('[data-th]').forEach(function (x) {
    if (x.dataset.nbHtml === undefined) x.dataset.nbHtml = x.innerHTML;
    x.innerHTML = en && ENGELSK_HTML[x.dataset.th] ? ENGELSK_HTML[x.dataset.th] : x.dataset.nbHtml;
  });
  document.querySelectorAll('[data-sprak]').forEach(function (x) { x.hidden = x.dataset.sprak !== (en ? 'en' : 'nb'); });
  const sprakFane = el('faneSprak');
  if (sprakFane) sprakFane.outerHTML = sprakknapp('fane-sprak', 'data-fane="sprak" id="faneSprak"');
}

function byttSprak() {
  sprak = sprak === 'en' ? 'nb' : 'en';
  try { localStorage.setItem(SPRAK_NOKKEL, sprak); } catch (e) {}
  track('sprak', { sprak: sprak });
  const fokusFane = document.activeElement && document.activeElement.id === 'faneSprak';
  oversettStatisk();
  plasserSok();
  if (el('kontaktTittel')) showInfo(el('kontaktTittel').dataset.feil === 'ja' ? 'feil' : document.querySelector('.info-section.active').dataset.section);
  render();
  if (!el('detalj').hidden && detaljId && byId(detaljId)) {
    if (detaljKart) { detaljKart.remove(); detaljKart = null; }
    el('detalj').innerHTML = detaljHtml(byId(detaljId));
    tegnDetaljKart(byId(detaljId));
  }
  if (fokusFane) el('faneSprak').focus({ preventScroll: true });
}

const esc = v => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function safeUrl(u) {
  if (!u) return null;
  try {
    const p = new URL(u, location.href);
    return (p.protocol === 'http:' || p.protocol === 'https:') ? p.href : null;
  } catch (e) { return null; }
}

// Datoen i Oslo, til Utvalgte steder og «sist bekreftet»
// Å lage en ny formatterer for hvert sted tok over et halvt sekund på en treg telefon.
// Nå finnes det én, og svaret gjenbrukes i ett sekund.
const OSLO_TID = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Oslo', hour12: false,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit'
});
let osloSist = 0, osloSvar = null;
function osloNow() {
  const naa = Date.now();
  if (osloSvar && naa - osloSist < 1000 && naa >= osloSist) return osloSvar;
  const p = {};
  OSLO_TID.formatToParts(new Date(naa)).forEach(function (x) { p[x.type] = x.value; });
  osloSist = naa;
  osloSvar = { y: +p.year, m: +p.month, d: +p.day, min: (+p.hour % 24) * 60 + (+p.minute) };
  return osloSvar;
}
// Utvalgte steder
// Skrudd av inntil videre. Sett til true for å hente siden fram igjen i menyene og i Spørsmål og svar.
const UTVALGTE_PA = false;
if (UTVALGTE_PA) document.documentElement.classList.add('med-utvalgte');
const ROTATION_DAYS = 5;
const HIGHLIGHT_COUNT = 5;
const HIGHLIGHT_SEED = 20260829;

function seededOrder(list) {
  const a = list.slice();
  let s = HIGHLIGHT_SEED >>> 0;
  const rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1)), t = a[i];
    a[i] = a[j]; a[j] = t;
  }
  return a;
}
function osloDayNumber() {
  const n = osloNow();
  return Math.floor(Date.UTC(n.y, n.m - 1, n.d) / 86400000);
}
function daysUntilRotation() { return ROTATION_DAYS - (osloDayNumber() % ROTATION_DAYS); }
function highlightPool() {
  return HALAL_SPOTS.filter(function (s) { return s.halalStatus === 'verifisert'; });
}
function currentHighlights() {
  const bekreftet = highlightPool();
  if (!bekreftet.length) return [];
  const pool = seededOrder(bekreftet);
  const n = Math.min(HIGHLIGHT_COUNT, pool.length);
  const start = (Math.floor(osloDayNumber() / ROTATION_DAYS) * n) % pool.length;
  const out = [];
  for (let i = 0; i < n; i++) out.push(pool[(start + i) % pool.length]);
  return out;
}

const map = L.map('map', { zoomControl: false, scrollWheelZoom: true, maxZoom: 20 }).setView([59.9139, 10.7522], 13.5);
L.control.zoom({ position: 'topright' }).addTo(map);

// Kartlag
// Bakgrunnskartet er vektorfliser fra OpenFreeMap: gratis, uten nøkkel og uten grense.
// MapLibre tegner dem og hentes først når pinnene står, så siden ikke venter på det.
// Lastes ikke MapLibre eller stilen, brukes OpenStreetMaps egne fliser i stedet.
// Stilen er Halalkartets egen: kartstil.json, bygget på OpenFreeMaps «Bright». Den ligger ved siden av index.html,
// også i appen som reserve, og har fargene, de norske navnene og symbolene selv.
const KART_STIL = 'kartstil.json';
// Appen henter stilen fra halalkartet.no når den starter, så et nytt kartdesign når appen uten ny versjon i App Store.
// Svarer ikke nettet innen tre sekunder, eller ser fila feil ut, brukes stilen fra forrige gang,
// og har appen aldri hentet den, stilen som fulgte med appen. Nettsiden bruker alltid sin egen kartstil.json.
const KART_STIL_URL = 'https://halalkartet.no/kartstil.json';
const KART_STIL_NOKKEL = 'halalkartet-kartstil';
const KART_STIL_VENT = 3000;
const gyldigStil = function (s) { return !!s && s.version === 8 && !!s.sources && Array.isArray(s.layers) && s.layers.length >= 50; };
let kartStilHentet = null;   // teksten i kartstil.json fra halalkartet.no, når den er hentet i denne økten
// Hvert kart får sin egen kopi av stilen, så hovedkartet og kartet på stedssiden ikke deler den.
function hentKartStil() {
  if (!APP) return Promise.resolve(KART_STIL);
  if (kartStilHentet) return Promise.resolve(JSON.parse(kartStilHentet));
  const forrige = function () {
    try { const s = JSON.parse(localStorage.getItem(KART_STIL_NOKKEL)); if (gyldigStil(s)) return s; } catch (e) {}
    return KART_STIL;
  };
  const avbryt = typeof AbortController === 'function' ? new AbortController() : null;
  const tid = setTimeout(function () { if (avbryt) avbryt.abort(); }, KART_STIL_VENT);
  return fetch(KART_STIL_URL, { cache: 'no-cache', signal: avbryt ? avbryt.signal : undefined })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.text(); })
    .then(function (tekst) {
      const s = JSON.parse(tekst);
      if (!gyldigStil(s)) throw new Error('kartstil.json ser ikke riktig ut');
      kartStilHentet = tekst;
      try { localStorage.setItem(KART_STIL_NOKKEL, tekst); } catch (e) {}
      return s;
    })
    .catch(forrige)
    .finally(function () { clearTimeout(tid); });
}
// I appen ligger MapLibre i appen selv, i de samme versjonene, så kartet ikke venter på en ekstra nedlasting.
const MAPLIBRE = APP ? [
  ['link', 'vendor/maplibre-gl.css'],
  ['script', 'vendor/maplibre-gl.js'],
  ['script', 'vendor/leaflet-maplibre-gl.js']
] : [
  ['link', 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css', 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK'],
  ['script', 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js', 'sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL'],
  ['script', 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js', 'sha384-tXYNKOHx4T02jMP7YYCtBxPIv1B5gaA5mcVPBzqMp6d7VzWzxJgI2aWF/nJLrQdS']
];
const KART_KILDE = '<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const RESERVE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const RESERVE_KILDE = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

let maplibreLastes = null;
function lastMaplibre() {
  if (!maplibreLastes) maplibreLastes = MAPLIBRE.reduce(function (forrige, [tag, url, sri]) {
    return forrige.then(function () {
      return new Promise(function (ok, feil) {
        const e = document.createElement(tag);
        if (tag === 'link') { e.rel = 'stylesheet'; e.href = url; } else e.src = url;
        if (sri) { e.integrity = sri; e.crossOrigin = 'anonymous'; }
        // stilarket trengs ikke for å tegne, så vi venter bare på skriptene
        if (tag === 'link') ok(); else { e.onload = ok; e.onerror = feil; }
        document.head.appendChild(e);
      });
    });
  }, Promise.resolve()).then(function () { if (!window.maplibregl || !L.maplibreGL) throw new Error('MapLibre mangler'); });
  return maplibreLastes;
}
// Halalkartets egne kartsymboler, retning A fra Claude Design. kartstil.json viser til dem med navn som begynner på «hk-».
// Symbolene tegnes fra SVG her, så kartet henter ingenting utenfor tiles.openfreemap.org.
// MapLibre spør etter et symbol når det trengs (styleimagemissing) og må få det med en gang,
// så symbolene tegnes ferdig på forhånd, samtidig som MapLibre lastes.
const KARTIKONER = {
 "hk-sykehus": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#E5484D\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z\"/></g></svg>",
 "hk-universitet": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#A97B4F\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M12 4 1 9.5l11 5.5 9-4.5V17h2V9.5z\"/><path d=\"M6 13.2v3.3c0 1.7 2.7 3.5 6 3.5s6-1.8 6-3.5v-3.3l-6 3z\"/></g></svg>",
 "hk-kjopesenter": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#E05A98\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M5.5 8h13l1 13h-15z\"/><path d=\"M9 9V6.5a3 3 0 0 1 6 0V9\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2\"/></g></svg>",
 "hk-kultur": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#9B59C9\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M12 3l9 5v1.5H3V8z\"/><path d=\"M5 11h2.5v7H5zM10.75 11h2.5v7h-2.5zM16.5 11H19v7h-2.5zM3 19.5h18V21H3z\"/></g></svg>",
 "hk-severdighet": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#8E8E93\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z\"/></g></svg>",
 "hk-stadion": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#5B7896\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><ellipse cx=\"12\" cy=\"12\" rx=\"8.5\" ry=\"6\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.4\"/><ellipse cx=\"12\" cy=\"12\" rx=\"3.6\" ry=\"2.2\"/></g></svg>",
 "hk-moske": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#4E5BB8\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M4 21v-6.2a8 8 0 0 1 16 0V21z\"/><path d=\"M12 2.6a2.4 2.4 0 1 0 2.3 3.1 1.9 1.9 0 1 1-2.3-3.1z\"/></g></svg>",
 "hk-fly": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"9\" fill=\"#8E8E93\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(4.00 4.00) scale(0.50)\"><path d=\"M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z\"/></g></svg>",
 "hk-stasjon": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 18 18\"><rect x=\"0.75\" y=\"0.75\" width=\"16.5\" height=\"16.5\" rx=\"4\" fill=\"#2F6DB5\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(3.48 3.48) scale(0.46)\"><path d=\"M12 2c-4 0-7 .5-7 4v9.5A3.5 3.5 0 0 0 8.5 19L7 20.5v.5h2l2-2h2l2 2h2v-.5L15.5 19a3.5 3.5 0 0 0 3.5-3.5V6c0-3.5-3-4-7-4zM7.5 17a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3.5-7H7V6h4zm2 0V6h4v4zm3.5 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z\"/></g></svg>",
 "hk-tbane": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 18 18\"><rect x=\"0.75\" y=\"0.75\" width=\"16.5\" height=\"16.5\" rx=\"4\" fill=\"#2F6DB5\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(3.48 3.48) scale(0.46)\"><path d=\"M4.5 3.5h15v4h-5.5V21h-4V7.5H4.5z\"/></g></svg>",
 "hk-trikk": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 18 18\"><rect x=\"0.75\" y=\"0.75\" width=\"16.5\" height=\"16.5\" rx=\"4\" fill=\"#2F6DB5\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(3.48 3.48) scale(0.46)\"><path d=\"M19 16.94V8.5c0-2.79-2.61-3.4-6.01-3.49l.76-1.51H17V2H7v1.5h4.75l-.76 1.52C7.86 5.11 5 5.73 5 8.5v8.44c0 1.45 1.19 2.66 2.59 2.97L6 21.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 20h-.08c1.69 0 2.58-1.37 2.58-3.06zM12 18.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5-4.5H7V9h10z\"/></g></svg>",
 "hk-buss": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 18 18\"><rect x=\"0.75\" y=\"0.75\" width=\"16.5\" height=\"16.5\" rx=\"4\" fill=\"#2F6DB5\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(3.48 3.48) scale(0.46)\"><path d=\"M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm1.5-6H6V6h12z\"/></g></svg>",
 "hk-ferje": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 18 18\"><rect x=\"0.75\" y=\"0.75\" width=\"16.5\" height=\"16.5\" rx=\"4\" fill=\"#2F6DB5\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><g fill=\"#FFFFFF\" transform=\"translate(3.48 3.48) scale(0.46)\"><path d=\"M20 21c-1.39 0-2.78-.47-4-1.32a6.97 6.97 0 0 1-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99a8.75 8.75 0 0 0 8 0c1.26.65 2.62.99 4 .99h2v-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68a1 1 0 0 0-.66-1.28L20 10.62V6a2 2 0 0 0-2-2h-3V1H9v3H6a2 2 0 0 0-2 2v4.62l-1.29.42a1 1 0 0 0-.66 1.28zM6 6h12v3.97L12 8 6 9.97z\"/></g></svg>",
 "hk-by": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"10\" viewBox=\"0 0 10 10\"><circle cx=\"5\" cy=\"5\" r=\"3.6\" fill=\"#3A3A3E\" stroke=\"#FFFFFF\" stroke-width=\"1.6\"/></svg>"
};
const KARTIKON_SKALA = 2;   // dobbel oppløsning, så de er skarpe på mobil
const ferdigeKartikoner = {};
let kartikonerLastes = null;
function lastKartikoner() {
  if (!kartikonerLastes) kartikonerLastes = Promise.all(Object.keys(KARTIKONER).map(function (navn) {
    return new Promise(function (ok) {
      const img = new Image();
      img.onload = function () {
        const c = document.createElement('canvas');
        c.width = img.width * KARTIKON_SKALA; c.height = img.height * KARTIKON_SKALA;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        ferdigeKartikoner[navn] = ctx.getImageData(0, 0, c.width, c.height);
        ok();
      };
      img.onerror = ok;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(KARTIKONER[navn]);
    });
  }));
  // hk-hindre er en usynlig firkant på 32 punkter. Laget med samme navn skalerer den etter størrelsen på pinnen.
  if (!ferdigeKartikoner['hk-hindre']) ferdigeKartikoner['hk-hindre'] = document.createElement('canvas').getContext('2d').createImageData(32 * KARTIKON_SKALA, 32 * KARTIKON_SKALA);
  return kartikonerLastes;
}
function brukKartikoner(gl) {
  gl.on('styleimagemissing', function (e) {
    const data = ferdigeKartikoner[e.id];
    if (data && !gl.hasImage(e.id)) gl.addImage(e.id, data, { pixelRatio: KARTIKON_SKALA });
  });
}
// Navnene i kartet skal ikke havne under pinnene og tallsirklene. MapLibre tegner under Leaflet og vet ikke hvor de står,
// så posisjonene legges i det usynlige laget hk-hindre i kartstil.json. Navn som ville truffet dem, tegnes ikke.
// En kartstil uten hk-hindre, for eksempel en eldre en appen har husket, virker som før.
let hindreGl = null;
let hindreTid = null;
function planleggHindre() { clearTimeout(hindreTid); hindreTid = setTimeout(oppdaterHindre, 60); }
function oppdaterHindre() {
  if (!hindreGl) return;
  let kilde = null;
  try { kilde = hindreGl.getSource('hk-hindre'); } catch (e) { return; }
  if (!kilde) return;
  const str = map.getSize(), luft = 80, synlige = new Set(), punkter = [];
  Object.keys(markers).forEach(function (id) {
    const m = markers[id];
    if (klynge.hasLayer(m)) { const f = klynge.getVisibleParent(m); if (f) synlige.add(f); }
    else if (map.hasLayer(m)) synlige.add(m);
  });
  synlige.forEach(function (m) {
    // tallsirklene er 50 punkter med midten på stedet. Pinnene står på spissen, så midten deres ligger over stedet.
    const ikon = m.getChildCount ? null : m.options.icon && m.options.icon.options;
    const st = ikon && ikon.iconSize ? L.point(ikon.iconSize) : L.point(50, 50);
    const anker = ikon && ikon.iconAnchor ? L.point(ikon.iconAnchor) : st.divideBy(2);
    const midt = map.latLngToContainerPoint(m.getLatLng()).add(st.divideBy(2)).subtract(anker);
    if (midt.x < -luft || midt.y < -luft || midt.x > str.x + luft || midt.y > str.y + luft) return;
    const ll = map.containerPointToLatLng(midt);
    punkter.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [ll.lng, ll.lat] },
      properties: { storrelse: Math.max(st.x, st.y) + 10 } });
  });
  try { kilde.setData({ type: 'FeatureCollection', features: punkter }); } catch (e) {}
}
const RESERVER = new WeakMap();
function leggTilBakgrunn(kart) {
  const reserve = function () {
    if (kart.getContainer().isConnected) RESERVER.set(kart, L.tileLayer(RESERVE_URL, { attribution: RESERVE_KILDE, maxZoom: 19 }).addTo(kart));
  };
  Promise.all([lastMaplibre(), lastKartikoner(), hentKartStil()]).then(function (svar) {
    if (!kart.getContainer().isConnected) return;
    const stil = svar[2];
    let lag, klar = false, stilInne = false, vakt;
    const gaOver = function () { if (klar) return; klar = true; clearTimeout(vakt); if (kart === map) hindreGl = null; if (lag) kart.removeLayer(lag); reserve(); };
    vakt = setTimeout(gaOver, 10000);
    try {
      lag = L.maplibreGL({ style: stil, attributionControl: { customAttribution: KART_KILDE } }).addTo(kart);
    } catch (e) { lag = null; gaOver(); return; }
    const gl = lag.getMaplibreMap();
    brukKartikoner(gl);
    if (kart === map) { hindreGl = gl; gl.on('style.load', planleggHindre); }
    // Stilen ligger hos oss og kommer alltid, så den sier ikke om kartserveren svarer. Kartet er først på plass når
    // den første flisa er kommet. Feiler kartdataene før det, eller tar det mer enn ti sekunder, brukes reserveflisene.
    // Andre feil etter at stilen er inne, for eksempel et ikonark som ikke kommer, stopper ikke kartet.
    gl.once('style.load', function () { if (klar) return; stilInne = true; clearTimeout(vakt); vakt = setTimeout(gaOver, 10000); });
    gl.on('sourcedata', function (e) { if (!klar && e.tile) { klar = true; clearTimeout(vakt); } });
    gl.on('error', function (e) { if (!klar && (!stilInne || (e && e.sourceId))) gaOver(); });
  }).catch(reserve);
}
// Appen kan bli åpnet uten nett. Da står kartet på reserveflisene, og det riktige kartet prøves igjen når nettet er tilbake.
function provBakgrunnIgjen(kart) {
  const lag = RESERVER.get(kart);
  if (!lag) return;
  kart.removeLayer(lag);
  RESERVER.delete(kart);
  leggTilBakgrunn(kart);
}
leggTilBakgrunn(map);
map.attributionControl.setPrefix('<a href="https://leafletjs.com/" target="_blank" rel="noopener">Leaflet</a> ·');

const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function goTo(lat, lng, zoom) {
  if (reduceMotion) map.setView([lat, lng], zoom);
  else map.flyTo([lat, lng], zoom, { duration: .6 });
}

// Klynger
const klynge = L.markerClusterGroup({
  maxClusterRadius: 45,
  showCoverageOnHover: false,
  spiderfyOnMaxZoom: true,
  chunkedLoading: true,
  animate: !reduceMotion,
  iconCreateFunction: function (c) {
    const n = c.getChildCount();
    // rund mørkegrønn sirkel med gullkant og tallet inni, uten bestikk
    return L.divIcon({ className: '', iconSize: [50, 50], iconAnchor: [25, 25],
      html: '<div class="rklynge' + (n >= 10 ? ' stor' : '') + '"><span>' + n + '</span></div>' });
  }
});
map.addLayer(klynge);
map.on('moveend zoomend resize', planleggHindre);
klynge.on('animationend', planleggHindre);

let HALAL_SPOTS = [];
const markers = {};
let activeId = null;
let userLoc = null, userMarker = null;
// når posisjonen sist ble funnet, og hvor lenge den regnes som fersk nok til å flytte kartet uten å vente
let posisjonTid = 0;
const POSISJON_FERSK = 2 * 60 * 1000;
let lastFocus = null;
// Strenghet
const STRICT_STEPS = [
  { label: 'Kun verifisert', tillat: ['verifisert'],
    note: 'Bare steder vi selv har sjekket.' },
  { label: '+ delvis',       tillat: ['verifisert', 'delvis'],
    note: 'Steder vi har sjekket, og steder der deler av menyen er halal.' },
  { label: '+ uavklart',     tillat: ['verifisert', 'delvis', 'uavklart'],
    note: 'Alt vi kjenner til, også steder vi ikke har rukket å sjekke ennå.' }
];
let strict = 2;
const layerOn = { 'verifisert': true, 'delvis': true, 'uavklart': true };
function applyStrict() {
  const t = STRICT_STEPS[strict].tillat;
  STATUS_ORDER.forEach(st => { layerOn[st] = t.indexOf(st) >= 0; });
}
const alleStatuser = () => STATUS_ORDER.every(st => layerOn[st]);
// Et trinn i Halal-status som ikke har noen steder å vise ennå. Knappen står der, men gjør ingenting
// før stedene er bekreftet. Ellers ville «Kun verifisert» gitt et tomt kart.
function finnesStatus(st) { return HALAL_SPOTS.some(function (s) { return s.halalStatus === st; }); }
function trinnTomt(trinn) { return !STRICT_STEPS[trinn].tillat.some(finnesStatus); }
// Trykker man på et slikt trinn, forklarer en beskjed hvorfor ingenting skjer. Klokka foran sier «kommer», ikke «feil»,
// og beskjeden står i 4 sekunder, så de tolv ordene rekker å bli lest.
function trinnTomtBeskjed() { toast(T('Ingen steder er bekreftet ennå. Vi kontakter alle stedene nå.'), null, 4000, IKON.klokke); }
// Steder som har bekreftet statusen sin selv: alle som ikke lenger står som uavklart
function antallBekreftet() { return HALAL_SPOTS.filter(function (s) { return s.halalStatus !== 'uavklart'; }).length; }
// Beskjeden øverst i lista og i PC-lista så lenge noen steder ikke har bekreftet statusen sin.
// Tallet og stolpen vises ikke til brukerne.
function fremdriftHtml(hvor) {
  const n = antallBekreftet(), tot = HALAL_SPOTS.length;
  if (n >= tot) return '';
  return '<div class="fremdrift fr-' + hvor + '"><p class="fr-note">' + IKON.klokke + '<span>' +
    esc(T(n ? 'Vi kontakter resten av stedene nå.' : 'Vi kontakter alle stedene nå.')) + '</span></p></div>';
}
const byId = id => HALAL_SPOTS.find(s => s.id === id);

// Sporing
// Hendelser telles i Plausible, se analytics.js
function track(name, props) {
  try { if (typeof window.plausible === 'function') window.plausible(name, props ? { props: props } : undefined); } catch (e) {}
}

// Stedene
// Et sted må ha det kartet trenger. Mangler noe, eller har stedet en status denne utgaven ikke kjenner,
// hoppes det over i stedet for at hele kartet stopper. Appen kan få nyere data enn den selv er laget for.
function gyldigSted(s) {
  return !!s && typeof s.id === 'string' && !!s.id && typeof s.name === 'string' && !!s.name &&
    Number.isFinite(s.lat) && Number.isFinite(s.lng) && Object.prototype.hasOwnProperty.call(STATUS, s.halalStatus) &&
    typeof s.bydel === 'string' && Array.isArray(s.cuisines) && s.cuisines.every(c => typeof c === 'string') &&
    (s.address == null || typeof s.address === 'string') &&
    (s.price == null || (Number.isInteger(s.price) && s.price >= 0 && s.price <= 5));
}
async function hentFil(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

// Appen henter stedene ferske fra halalkartet.no hver gang den åpnes, så et sted som mister statusen sin
// ikke blir stående til appen oppdateres. Svarer ikke nettet fort nok, brukes lista fra forrige gang,
// og har appen aldri vært på nett, lista som fulgte med den.
const STEDER_URL = 'https://halalkartet.no/spots.json';
const STEDER_NOKKEL = 'halalkartet-steder';
const APNE_NOKKEL = 'halalkartet-apne';
const STEDER_VENT = 2500;              // så lenge venter appen på ferske steder før den starter med dem den har
const STEDER_PAUSE = 30 * 60 * 1000;   // så lenge etter forrige sjekk ser appen etter nye steder
let stederVist = '', stederSjekket = 0, nyeStederVenter = false;
// Id-ene til alle steder i lista, og om lista er dagens. Uten nett kan den være gammel, og da vet vi ikke om et sted er fjernet.
let alleIder = new Set(), listeFersk = !APP;

// En liste appen kan stole på: nok steder, og de aller fleste hele
function gyldigListe(liste) {
  if (!Array.isArray(liste)) return false;
  const hele = liste.filter(gyldigSted).length;
  return hele >= 50 && hele >= liste.length * 0.8;
}
// Gir null når nettet ikke svarer, eller når lista ikke er til å stole på.
// Går ikke den vanlige forespørselen gjennom, prøves det én gang til med en adresse ingen mellomlagre har sett før.
function hentFerske() {
  const hent = function (url, valg) { return fetch(url, valg).then(function (r) { return r.ok ? r.json() : null; }); };
  return hent(STEDER_URL, { cache: 'no-cache' })
    .catch(function () { return hent(STEDER_URL + '?t=' + Date.now()); })
    .then(function (liste) {
      if (!gyldigListe(liste)) return null;
      stederSjekket = Date.now();
      try { localStorage.setItem(STEDER_NOKKEL, JSON.stringify({ hentet: stederSjekket, steder: liste })); } catch (e) {}
      return liste;
    })
    .catch(function () { return null; });
}
function lagredeSteder() {
  try {
    const lagret = JSON.parse(localStorage.getItem(STEDER_NOKKEL));
    // etter en oppdatering av appen er lista som fulgte med, nyere enn den som ble hentet før
    if (lagret && lagret.hentet > (APP.bygget || 0) && gyldigListe(lagret.steder)) return lagret.steder;
  } catch (e) {}
  return null;
}
async function hentSteder() {
  if (!APP) return hentFil('spots.json');
  const ferske = hentFerske();
  let liste = navigator.onLine === false ? null
    : await Promise.race([ferske, new Promise(function (ok) { setTimeout(ok, STEDER_VENT, null); })]);
  listeFersk = !!liste;
  if (!liste) liste = lagredeSteder() || await hentFil('spots.json');
  stederVist = JSON.stringify(liste);
  // kom de ferske stedene for sent til starten, vises de neste gang appen hentes fram
  ferske.then(function (sene) { if (sene && JSON.stringify(sene) !== stederVist) nyeStederVenter = true; });
  return liste;
}

(async function boot() {
  try {
    const alle = await hentSteder();
    if (!Array.isArray(alle)) throw new Error('ikke en liste');
    alleIder = new Set(alle.map(function (s) { return s && s.id; }));
    HALAL_SPOTS = alle.filter(gyldigSted);
    if (HALAL_SPOTS.length < alle.length) console.warn('Halalkartet: hopper over ' + (alle.length - HALAL_SPOTS.length) + ' steder som mangler noe');
    if (!HALAL_SPOTS.length) throw new Error('tomt');
  } catch (e) { showLoadError(e); if (APP) APP.klar(); return; }
  initApp();
  // oppstartsbildet i appen blir stående til kartet og stedene er tegnet
  if (APP) APP.klar();
})();

function showLoadError(err) {
  if (err && window.console) console.error('Halalkartet: klarte ikke å laste spots.json –', err);
  el('bunnTall').textContent = '0';
  el('bunnTekst').textContent = T('Fant ikke dataene');
  const overlay = document.createElement('div');
  overlay.className = 'map-overlay';
  overlay.innerHTML = APP
    ? '<div class="box"><h2>' + T('Kartet venter på data') + '</h2><p>' + T('Appen fikk ikke lastet stedene. Lukk appen og åpne den igjen.') + '</p></div>'
    : '<div class="box"><h2>' + T('Kartet venter på data') + '</h2>' +
    '<p>' + T('Appen fikk ikke lastet {f}. Prøv å laste siden på nytt. Hjelper ikke det, står feilen i nettleserkonsollen.', { f: '<code>spots.json</code>' }) + '</p>' +
    '<p>Utvikler du lokalt, husk at filen må serveres over http. Nettlesere blokkerer henting av lokale filer:</p>' +
    '<p><code>python3 -m http.server</code></p>' +
    '<p>Gå så til <code>http://localhost:8000</code>.</p></div>';
  el('map').appendChild(overlay);
  if (el('pcListeInnhold')) el('pcListeInnhold').innerHTML = '<div class="pc-tom"><b>' + T('Fant ikke dataene') + '</b>' + T(APP ? 'Lukk appen og åpne den igjen.' : 'Prøv å laste siden på nytt.') + '</div>';
}

function initApp() {
  [...new Set(HALAL_SPOTS.map(s => s.bydel))].sort((a, b) => a.localeCompare(b, 'nb'))
    .forEach(b => el('fBydel').add(new Option(b, b)));
  [...new Set(HALAL_SPOTS.flatMap(s => s.cuisines))].sort((a, b) => a.localeCompare(b, 'nb'))
    .forEach(c => el('fCuisine').add(new Option(c, c)));

  HALAL_SPOTS.forEach(s => {
    const m = L.marker([s.lat, s.lng], { icon: makeIcon(s.halalStatus, false, s.name) });
    m.on('click', () => {
      setActive(s.id, false);
      if (erMobil()) etterKortet(function () { holdPunktFritt(s.id); });
    });
    markers[s.id] = m;
  });
  kobleKort();

  ['search', 'fBydel', 'fCuisine', 'fPrice', 'fAlkohol', 'fIftar', 'fSort'].forEach(id => {
    const x = el(id);
    if (x) x.addEventListener('input', render);
  });
  ['fBydel', 'fCuisine', 'fPrice', 'fAlkohol', 'fIftar'].forEach(function (id) {
    const x = el(id);
    if (x) x.addEventListener('change', foelgFilter);
  });
  let sokPause = null;
  el('search').addEventListener('input', function () {
    clearTimeout(sokPause);
    sokPause = setTimeout(foelgFilter, 650);
  });
  el('fBydel').addEventListener('change', () => { if (el('fBydel').value) track('filter_bydel', { bydel: el('fBydel').value }); });
  el('fCuisine').addEventListener('change', () => { if (el('fCuisine').value) track('filter_kjokken', { kjokken: el('fCuisine').value }); });
  if (el('fPrice')) el('fPrice').addEventListener('change', () => { if (el('fPrice').value) track('filter_pris', { pris: el('fPrice').value }); });
  if (el('fSort')) el('fSort').addEventListener('change', () => {
    const v = el('fSort').value;
    if (v) track('sortering', { modus: v });
    if (v === 'avstand' && !userLoc) locateUser();
  });
  leggTilNaermest();
  oversettStatisk();
  document.addEventListener('touchstart', function () {}, { passive: true });
  wireMobilskall();
  wirePc();
  wireMobil();
  wireNearMe();
  wireInfo();
  wireContactForm();
  wireStott();
  wireTipsForm();
  wireEierForm();
  wireRamadanForm();
  merkSkjemaUtenMottak();
  wirePopupActions();
  wireShortcuts();
  wireApp();
  render();
  applyHash();
  window.addEventListener('hashchange', function () { if (location.hash.slice(1) !== encodeURIComponent(activeId || '')) applyHash(); });
  apneIgjen();
  sjekkFjernede();
  ramadanTegnet = true;

}

// Appen: statuslinje, vibrasjon, nye steder og nett som kommer og går
// Statuslinja øverst får mørk tekst over lyse flater (filterarket og Lagret) og lys tekst over grønt
let statusLys = null;
function oppdaterStatuslinje() {
  const lyst = !el('filterark').hidden || (document.body.classList.contains('fane-lagret') && el('detalj').hidden);
  if (lyst === statusLys) return;
  statusLys = lyst;
  APP.statuslinje(lyst ? 'mork' : 'lys');
}
// teksten «Om stedet: » som appen selv legger inn i Si ifra om feil, teller ikke som påbegynt
function skjemaPabegynt() {
  return [...document.querySelectorAll('.kf-field input, .kf-field textarea')].some(function (x) { return x.value.trim() && x.value !== x.dataset.forslag; });
}
// Laster appen på nytt med de nye stedene. Stedssiden du har oppe åpnes igjen, og et skjema du har begynt på får stå i fred.
function visNyeSteder() {
  if (skjemaPabegynt()) { nyeStederVenter = true; return; }
  try { if (!el('detalj').hidden && detaljId) sessionStorage.setItem(APNE_NOKKEL, detaljId); } catch (e) {}
  location.reload();
}
// straks: bytt med en gang. Ellers venter de nye stedene til neste gang appen hentes fram.
function sjekkNyeSteder(straks) {
  hentInnstillinger();
  hentFerske().then(function (liste) {
    if (!liste || JSON.stringify(liste) === stederVist) return;
    if (straks) visNyeSteder(); else nyeStederVenter = true;
  });
}
function apneIgjen() {
  if (!APP) return;
  let id = null;
  try { id = sessionStorage.getItem(APNE_NOKKEL); sessionStorage.removeItem(APNE_NOKKEL); } catch (e) {}
  if (id && byId(id)) apneDetalj(id);
}
function utenNett() { toast(T('Du er uten nett. Kartet og nye steder kommer når du er på nett igjen.')); }
function wireApp() {
  if (!APP) return;
  const obs = new MutationObserver(oppdaterStatuslinje);
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  ['filterark', 'detalj'].forEach(function (id) { obs.observe(el(id), { attributes: true, attributeFilter: ['hidden'] }); });
  oppdaterStatuslinje();

  // et lite dunk i hånda når man lagrer et sted eller slår et filter av og på
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-lagre], .hbrikke, .bryter, .segment button, .fa-brikker button, .fa-pris button')) APP.vibrer();
  });

  // Når appen hentes fram igjen, ser den etter nye steder hvis det er en stund siden sist.
  // Telefonen sier fra på to måter, så «borte» sørger for at det bare skjer én gang.
  let borte = false;
  const gikkBort = function () { borte = true; };
  const komTilbake = function () {
    if (!borte) return;
    borte = false;
    if (nyeStederVenter) { nyeStederVenter = false; visNyeSteder(); }
    else if (Date.now() - stederSjekket >= STEDER_PAUSE) sjekkNyeSteder(true);
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) gikkBort(); else komTilbake(); });
  document.addEventListener('pause', gikkBort);
  document.addEventListener('resume', komTilbake);

  window.addEventListener('online', function () {
    provBakgrunnIgjen(map);
    if (Date.now() - stederSjekket >= STEDER_PAUSE) sjekkNyeSteder(false);
  });
  window.addEventListener('offline', utenNett);
  if (navigator.onLine === false) utenNett();
}

// Nullstill tar alt tilbake til start uten å laste siden på nytt; kartet blir stående der det er
function nullstill() {
  el('search').value = '';
  FILTERFELT.concat('fSort').forEach(function (id) { el(id).value = ''; });
  pcGruppe = true; el('pcSort').value = 'bydel';
  pcVisLagret = false; pcApen = null;
  Object.keys(kjedeApen).forEach(function (k) { delete kjedeApen[k]; });
  faVisAlle = { kjokken: false, omrade: false };
  strict = 2; applyStrict();
  if (activeId) setActive(null);
  render();
  if (el('pcListeInnhold')) el('pcListeInnhold').scrollTop = 0;
  if (el('listeKort')) el('liste').scrollTop = 0;
  track('nullstill');
  el('search').focus();
}

const BESTIKK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.8-3.5 7.5 0 1.8 1 3 3.5 3"/></svg>';
// merket i hjørnet: حلال for verifisert, ! og ? for de andre
const PINMERKE = { verifisert: 'حلال', delvis: '!', uavklart: '?' };

// Rund pinne med kniv og gaffel og et lite merke i hjørnet, på mobil og PC. Valgt sted blir større, med gullkant og navnet under.
function makeIcon(status, stor, navn) {
  const st = STATUS[status];
  // navnet og statusen står skjult i pinnen, så en skjermleser kan lese dem opp. Synlig er de bare på den valgte pinnen.
  const lest = navn ? '<span class="vh">' + esc(navn + ', ' + T(st.label)) + '</span>' : '';
  return L.divIcon({
    className: '', iconSize: stor ? [50, 58] : [34, 40], iconAnchor: stor ? [25, 57] : [17, 39],
    html: '<div class="rpin ' + st.pin + (stor ? ' stor' : '') + '" data-s="' + status + '">' +
      '<span class="rpin-sirkel">' + BESTIKK + '</span>' +
      '<span class="rpin-merke" aria-hidden="true">' + PINMERKE[status] + '</span>' + (stor ? '' : lest) + '</div>' +
      (stor && navn ? '<span class="rpin-navn">' + esc(navn) + '</span><span class="vh">, ' + esc(T(st.label)) + '</span>' : '')
  });
}
// Minikartet på stedssiden: en gullprikk med mørk ring
const STEDSPRIKK = L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17], html: '<div class="d-punkt"></div>' });

const MND = ['januar','februar','mars','april','mai','juni',
             'juli','august','september','oktober','november','desember'];
const MND_EN = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
function fmtDato(iso) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!d) return '';
  return sprak === 'en' ? (+d[3]) + ' ' + MND_EN[+d[2] - 1] + ' ' + d[1] : (+d[3]) + '. ' + MND[+d[2] - 1] + ' ' + d[1];
}
function dagerSiden(iso) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!d) return null;
  const da = Date.UTC(+d[1], +d[2] - 1, +d[3]);
  const n = osloNow();
  return Math.floor((Date.UTC(n.y, n.m - 1, n.d) - da) / 86400000);
}
function foldeTegn(t) {
  return t.toLowerCase()
    .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/aa/g, 'a');
}

// ---------- Ramadan ----------
// Bryteren ligger i innstillinger.json ved siden av index.html: "ramadan" er "av", "skjema" eller "på".
//   av:     ingenting om Ramadan vises, og Ramadan-skjemaet kan ikke åpnes
//   skjema: bare Ramadan-skjemaet og lenken til det i eierskjemaet er åpne, til restaurantene før Ramadan
//   på:     alt vises: Ramadan-filteret, merket og boksen på stedssiden, og skjemaet
// Nettsiden og appen henter fila hver gang de starter, så bryteren virker uten ny versjon av appen.
// Det siste valget huskes og gjelder når fila ikke kan hentes. Finnes ikke fila, er Ramadan av.
// ?ramadan=1 viser alt for å teste, ?ramadan=0 skjuler alt.
const INNSTILLINGER_URL = APP ? 'https://halalkartet.no/innstillinger.json' : 'innstillinger.json';
const RAMADAN_NOKKEL = 'halalkartet-ramadan';
const ramadanValg = function (v) {
  v = String(v === true ? 'på' : v == null ? '' : v).trim().toLowerCase();
  return v === 'på' || v === 'pa' ? 'på' : v === 'skjema' ? 'skjema' : 'av';
};
let ramadanModus = (function () { try { return ramadanValg(localStorage.getItem(RAMADAN_NOKKEL)); } catch (e) { return 'av'; } })();
let ramadanTegnet = false;   // sann når siden har tegnet seg første gang
const ramadanTving = (function () {
  try { const v = new URLSearchParams(location.search).get('ramadan'); return v === '1' ? true : v === '0' ? false : null; } catch (e) { return null; }
})();
const erRamadan = function () { return ramadanTving !== null ? ramadanTving : ramadanModus === 'på'; };
const ramadanSkjemaApent = function () { return ramadanTving !== null ? ramadanTving : ramadanModus !== 'av'; };
// lenken til Ramadan-skjemaet i eierskjemaet vises bare når skjemaet er åpent
function merkRamadan() { document.documentElement.classList.toggle('ramadan-skjema', ramadanSkjemaApent()); }
function settRamadan(valg) {
  const nytt = ramadanValg(valg), endret = nytt !== ramadanModus;
  ramadanModus = nytt;
  try { localStorage.setItem(RAMADAN_NOKKEL, nytt); } catch (e) {}
  merkRamadan();
  if (!endret || !ramadanTegnet) return;
  // bryteren er slått av eller på etter at siden ble tegnet: det som avhenger av den, tegnes på nytt
  render();
  if (!el('detalj').hidden && detaljId && byId(detaljId)) {
    if (detaljKart) { detaljKart.remove(); detaljKart = null; }
    el('detalj').innerHTML = detaljHtml(byId(detaljId));
    tegnDetaljKart(byId(detaljId));
  }
  // en eier som kom inn med lenken til skjemaet før svaret var kommet, får det opp nå
  if (/^#ramadan/.test(location.hash) && ramadanSkjemaApent() && !el('infoScrim').classList.contains('open')) applyHash();
}
function hentInnstillinger() {
  return fetch(INNSTILLINGER_URL, { cache: 'no-cache' })
    .then(function (r) { if (r.ok) return r.json(); if (r.status === 404) return { ramadan: 'av' }; throw new Error('HTTP ' + r.status); })
    .then(function (d) { settRamadan(d && d.ramadan); })
    .catch(function () {});
}
merkRamadan();
hentInnstillinger();
// "ramadan": { "iftar": "ja", "tekst": "...", "tekst_en": "...", "apningstider": "...", "apningstider_en": "..." } i spots.json
const harIftar = s => !!(s.ramadan && s.ramadan.iftar === 'ja');
const ramadanFelt = function (s, felt) {
  const r = s.ramadan || {};
  return String((sprak === 'en' && r[felt + '_en']) || r[felt] || '').trim().slice(0, 120);
};
function iftarMerke(s) {
  return erRamadan() && harIftar(s) ? '<span class="iftar-merke">' + IKON.maane + '<span>' + T('Ramadan') + '</span></span>' : '';
}

function currentFilters() {
  return {
    q: el('search').value.trim().toLowerCase(),
    bydel: el('fBydel').value,
    cuisine: el('fCuisine').value,
    price: el('fPrice') ? el('fPrice').value : '',
    alkohol: el('fAlkohol') ? el('fAlkohol').value : '',
    iftar: el('fIftar') && erRamadan() ? el('fIftar').value : '',
    sort: el('fSort') ? el('fSort').value : ''
  };
}
function passes(s, f) {
  if (f.bydel && s.bydel !== f.bydel) return false;
  if (f.cuisine && !s.cuisines.includes(f.cuisine)) return false;
  if (f.price && String(s.price) !== f.price) return false;
  if (f.alkohol === 'uten' && s.alcohol) return false;
  if (f.iftar === 'ja' && !harIftar(s)) return false;
  if (f.q) {
    const raa = s.name + ' ' + s.cuisines.join(' ') + ' ' + s.cuisines.map(function (c) { return ENGELSK[c] || ''; }).join(' ') + ' ' + s.bydel + ' ' + (s.address || '');
    const bokstavrett = /[æøå]/.test(f.q);
    const hay = bokstavrett ? raa.toLowerCase() : foldeTegn(raa);
    if (!hay.includes(bokstavrett ? f.q : foldeTegn(f.q))) return false;
  }
  return true;
}

function sortItems(items, mode) {
  const arr = items.slice();
  const byName = (a, b) => a.name.localeCompare(b.name, 'nb');
  if (mode === 'avstand' && userLoc) return arr.sort((a, b) => dist(a) - dist(b));
  if (mode === 'navn') return arr.sort(byName);
  if (mode === 'pris') return arr.sort((a, b) => a.price - b.price || byName(a, b));
  if (userLoc) return arr.sort((a, b) => dist(a) - dist(b));
  return arr;
}

function render() {
  const f = currentFilters();
  const filtered = HALAL_SPOTS.filter(s => passes(s, f));
  const shown = new Set(filtered.map(s => s.id));

  // det valgte stedet står utenfor klyngene, så det alltid synes.
  // Bare pinnene som endrer seg flyttes; å tømme og fylle alle klyngene på nytt var tregt.
  const inn = [], ut = [];
  HALAL_SPOTS.forEach(function (s) {
    const m = markers[s.id], skal = shown.has(s.id) && layerOn[s.halalStatus] && s.id !== activeId, er = klynge.hasLayer(m);
    if (skal && !er) inn.push(m); else if (!skal && er) ut.push(m);
  });
  if (ut.length) klynge.removeLayers(ut);
  if (inn.length) klynge.addLayers(inn);
  planleggHindre();

  oppdaterSkall();
  tegnMobil();
  tegnPc();
}

// Mobil: toppfelt og hurtigbrikker

function plasserSok() {
  const sok = document.querySelector('.search-wrap');
  const kort = el('sokekort'), pc = el('pcSok');
  if (!sok || !kort || !pc) return;
  if (erMobil()) { if (sok.parentElement !== kort) kort.appendChild(sok); }
  else if (sok.parentElement !== pc) pc.insertBefore(sok, pc.firstChild);
  el('search').placeholder = erMobil() ? T('Søk') : T('Hva har du lyst på? Søk sted, cuisine eller adresse');
  el('search').setAttribute('aria-label', T('Søk'));
  const t = el('toppfelt');
  if (t && erMobil()) document.documentElement.style.setProperty('--toppfelt-h', Math.round(t.getBoundingClientRect().height + 6) + 'px');
}

// Kjøkken heter «Cuisine», også på norsk
const kjokkenOrd = () => 'Cuisine';

function antallAktive() {
  return FILTERFELT.filter(function (id) { return el(id) && el(id).value; }).length + (alleStatuser() ? 0 : 1);
}

const IKON = {
  hake:   '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12.5 10 17.5 19 7.5"/></svg>',
  pil:    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  x:      '<svg class="x" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  klokke: '<svg class="klokke" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
  maane:  '<svg class="maane" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 13.6A8.6 8.6 0 1 1 10.4 3.5a6.7 6.7 0 0 0 10.1 10.1z"/></svg>'
};

function byggHurtigrad() {
  const rad = el('hurtigrad');
  if (!rad) return;
  const brikke = function (html, valg) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hbrikke' + (valg.satt ? ' satt' : '') + (valg.av ? ' venter' : '');
    if (valg.trykket !== undefined) b.setAttribute('aria-pressed', String(valg.trykket));
    if (valg.etikett) b.setAttribute('aria-label', valg.etikett);
    if (valg.av) b.setAttribute('aria-disabled', 'true');
    b.dataset.hurtig = valg.hurtig;
    b.innerHTML = html;
    b.addEventListener('click', valg.klikk);
    rad.appendChild(b);
  };
  const scroll = rad.scrollLeft;
  rad.innerHTML = '';

  brikke((trinnTomt(0) ? IKON.klokke : IKON.hake) + esc(T('Kun verifisert')), { hurtig: 'verifisert', trykket: strict === 0, av: trinnTomt(0), klikk: function () {
    if (trinnTomt(0)) { trinnTomtBeskjed(); track('hurtigfilter_venter'); return; }
    strict = strict === 0 ? 2 : 0; applyStrict(); track('hurtigfilter', { filter: 'kun_verifisert' }); render();
  } });
  if (erRamadan()) {
    const ingen = !HALAL_SPOTS.some(harIftar), pa = el('fIftar').value === 'ja';
    brikke(IKON.maane + esc(T('Ramadan')), { hurtig: 'iftar', trykket: pa, av: ingen && !pa, etikett: T('Har iftar-tilbud i Ramadan'), klikk: function () {
      if (ingen && !pa) { toast(T('Ingen steder har lagt inn iftar-tilbud ennå.'), null, 4000, IKON.maane); return; }
      el('fIftar').value = pa ? '' : 'ja'; track('hurtigfilter', { filter: 'iftar' }); render();
    } });
  }
  const felt = [['fCuisine', kjokkenOrd(), 'kjokken'], ['fPrice', 'Pris', 'pris'], ['fBydel', 'Område', 'omrade']];
  felt.filter(function (d) { return el(d[0]).value; }).concat(felt.filter(function (d) { return !el(d[0]).value; }))
    .forEach(function (d) {
      const x = el(d[0]);
      if (x.value) {
        const tekst = valgtTekst(x);
        brikke(esc(tekst) + IKON.x, { hurtig: d[2], satt: true, etikett: T('Fjern filteret {t}', { t: tekst }), klikk: function () {
          x.value = ''; track('filter_fjernet', { filter: d[0] }); render();
        } });
      } else {
        brikke(esc(T(d[1])) + IKON.pil, { hurtig: d[2], etikett: T('{t}, åpner filtrene', { t: T(d[1]) }), klikk: function () { apneFilterark(d[2]); } });
      }
    });
  rad.scrollLeft = scroll;
}

function filterTekst() {
  const deler = [];
  const sok = el('search').value.trim();
  if (sok) deler.push('«' + sok + '»');
  if (el('fAlkohol').value) deler.push(T('uten kjent alkohol'));
  if (erRamadan() && el('fIftar').value) deler.push(T('med iftar'));
  if (!alleStatuser()) deler.push(T(strict === 0 ? 'kun verifisert' : strict === 1 ? 'uten uavklarte' : 'utvalgte statuser'));
  if (el('fCuisine').value) deler.push(sprak === 'en' ? T(el('fCuisine').value) : el('fCuisine').value.toLowerCase());
  if (el('fBydel').value) deler.push(el('fBydel').value);
  if (el('fPrice').value) deler.push('$'.repeat(+el('fPrice').value));
  if (!deler.length) return '';
  return ' · ' + (deler.length === 1 ? deler[0] : T('{n} filtre', { n: deler.length }));
}

function oppdaterSkall() {
  const f = currentFilters();
  const n = HALAL_SPOTS.filter(function (s) { return passes(s, f) && layerOn[s.halalStatus]; }).length;
  el('bunnTall').textContent = n;
  // Bare «kun verifisert» på: «av 188 steder som er kun verifisert», med de to siste ordene uthevet
  const bareKun = strict === 0 && !alleStatuser() && filterTekst() === ' · ' + T('kun verifisert');
  if (n < HALAL_SPOTS.length && bareKun) {
    el('bunnTekst').innerHTML = esc(T('av {n} steder som er', { n: HALAL_SPOTS.length })) + ' <em class="bunn-kun">' + esc(T('kun verifisert')) + '</em>';
  } else {
    el('bunnTekst').textContent = n < HALAL_SPOTS.length
      ? T('av {n} steder', { n: HALAL_SPOTS.length }) + filterTekst() : T(n === 1 ? 'sted' : 'steder');
  }
  tegnBunnHode();
  const a = antallAktive(), t = el('filterTeller');
  if (t) { t.hidden = !a; t.textContent = a; }
  if (el('filterknapp')) el('filterknapp').setAttribute('aria-label', a ? T('Åpne filtrene, {n} på', { n: a }) : T('Åpne filtrene'));
  byggHurtigrad();
  maalToppfelt();
  if (el('filterark') && !el('filterark').hidden) tegnFilterark(n);
}

// Filterarket
const BAKGRUNN = ['map', 'pcTopp', 'pcFilter', 'pcListe', 'toppfelt', 'nearme', 'bunnark', 'liste', 'visKart', 'fane'];
let faApnetFra = null, faVisAlle = { kjokken: false, omrade: false };

function velgEn(id, verdi) {
  const x = el(id);
  x.value = x.value === verdi ? '' : verdi;
  track('filter_ark', { filter: id });
  render();
}

function tegnFilterark(antall) {
  const k = el('faKropp');
  const segment = function (navn, valg, aktiv, klikk, av) {
    return '<div class="segment" role="radiogroup" aria-label="' + esc(T(navn)) + '">' + valg.map(function (v) {
      const venter = av && av(v[0]);
      return '<button type="button" role="radio" aria-checked="' + (v[0] === aktiv) + '"' + (venter ? ' aria-disabled="true" class="venter"' : '') + ' data-v="' + esc(v[0]) + '" data-seg="' + klikk + '">' + (venter ? IKON.klokke : '') + esc(T(v[1])) + '</button>';
    }).join('') + '</div>';
  };
  const brikker = function (id, del, verdier, antall) {
    const valgt = el(id).value;
    const vis = faVisAlle[del] ? verdier : verdier.slice(0, antall);
    if (valgt && vis.indexOf(valgt) < 0) vis.push(valgt);
    return '<div class="fa-brikker">' + vis.map(function (v) {
      return '<button type="button" aria-pressed="' + (v === valgt) + '" data-velg="' + id + '" data-v="' + esc(v) + '">' + esc(id === 'fCuisine' ? T(v) : v) + '</button>';
    }).join('') + (verdier.length > antall ? '<button type="button" class="fa-flere" data-flere="' + del + '">' +
      (faVisAlle[del] ? T('Vis færre') : T('Vis alle {n}', { n: verdier.length })) + '</button>' : '') + '</div>';
  };
  const telling = function (felt) {
    const c = {};
    HALAL_SPOTS.forEach(function (s) { (felt === 'cuisines' ? s.cuisines : [s[felt]]).forEach(function (v) { c[v] = (c[v] || 0) + 1; }); });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b, 'nb'); });
  };

  const f = document.activeElement, nokkel = f && k.contains(f)
    ? ['velg', 'seg', 'bryter', 'flere'].filter(function (a) { return f.dataset[a] !== undefined; })
        .map(function (a) { return '[data-' + a + '="' + CSS.escape(f.dataset[a]) + '"]'; }).join('') +
      (f.dataset.v !== undefined ? '[data-v="' + CSS.escape(f.dataset.v) + '"]' : '')
    : null;
  const rull = k.scrollTop;

  k.innerHTML =
    '<section class="fa-del" data-del="status"><h3>' + T('Halal-status') + '</h3>' +
      segment('Halal-status', [['0', 'Verifisert'], ['1', '+ Delvis'], ['2', 'Alle']], String(strict), 'strict', function (v) { return trinnTomt(+v); }) +
      '<p class="fa-note">' + esc(T(trinnTomt(0) ? 'Vi kontakter alle stedene nå.' : strict >= 0 ? STRICT_STEPS[strict].note : 'Et eget utvalg av statuser.')) + '</p></section>' +
    '<section class="fa-del" data-del="alkohol"><div class="fa-rad"><div><h3>' + T('Uten alkohol') + '</h3>' +
      '<p>' + T('Skjul steder som serverer alkohol') + '</p></div>' +
      '<button type="button" class="bryter" role="switch" aria-label="' + T('Uten alkohol') + '" aria-checked="' + (el('fAlkohol').value === 'uten') + '" data-bryter="alkohol"></button></div></section>' +
    (erRamadan() ? '<section class="fa-del fa-ramadan" data-del="iftar"><div class="fa-rad"><div><h3>' + IKON.maane + T('Ramadan') + '</h3>' +
      '<p>' + T('Vis bare steder som har lagt inn iftar-meny eller buffet') + '</p></div>' +
      '<button type="button" class="bryter" role="switch" aria-label="' + T('Har iftar-tilbud i Ramadan') + '" aria-checked="' + (el('fIftar').value === 'ja') + '" data-bryter="iftar"></button></div></section>' : '') +
    '<section class="fa-del" data-del="kjokken"><h3>' + T(kjokkenOrd()) + '</h3>' + brikker('fCuisine', 'kjokken', telling('cuisines'), 6) + '</section>' +
    '<section class="fa-del" data-del="omrade"><h3>' + T('Område') + '</h3>' + brikker('fBydel', 'omrade', telling('bydel'), 8) + '</section>' +
    '<section class="fa-del" data-del="pris"><h3>' + T('Pris') + '</h3><div class="fa-pris">' + ['1', '2', '3'].map(function (v) {
      return '<button type="button" aria-pressed="' + (el('fPrice').value === v) + '" data-velg="fPrice" data-v="' + v + '" aria-label="' +
        T(['Rimelig', 'Middels', 'Dyrere'][v - 1]) + '">' + '$'.repeat(+v) + '</button>'; }).join('') + '</div></section>' +
    '<section class="fa-del" data-del="sorter"><h3>' + T('Sortering') + '</h3>' +
      segment('Sortering', [['', 'Anbefalt'], ['avstand', 'Nærmest'], ['navn', 'A–Å'], ['pris', 'Pris']], el('fSort').value, 'fSort') + '</section>';

  k.scrollTop = rull;
  if (nokkel) {
    let ny = null;
    try { ny = k.querySelector(nokkel); } catch (err) {}
    if (ny) ny.focus({ preventScroll: true });
  }

  const a = antallAktive();
  el('faNull').disabled = !a;
  el('faVis').innerHTML = '<span>' + (!antall ? T('Ingen steder passer')
    : strict === 0 ? (antall === 1 ? T('Vis 1 verifisert sted') : T('Vis {n} verifiserte steder', { n: antall }))
    : antall === HALAL_SPOTS.length ? T('Vis alle {n} steder', { n: antall })
    : antall === 1 ? T('Vis 1 sted') : T('Vis {n} steder', { n: antall })) + '</span>' + (antall ? IKON2.pil : '');
  el('faVis').disabled = !antall;
}

function apneFilterark(del) {
  const ark = el('filterark');
  faApnetFra = document.activeElement;
  ark.hidden = false;
  oppdaterSkall();
  BAKGRUNN.forEach(function (id) { if (el(id)) el(id).inert = true; });
  requestAnimationFrame(function () {
    ark.classList.add('apen');
    const kropp = el('faKropp');
    const mal = del && kropp.querySelector('[data-del="' + del + '"]');
    kropp.scrollTop = mal ? mal.offsetTop - kropp.offsetTop : 0;
    el('faLukk').focus({ preventScroll: true });
  });
  track('filterark_apnet', { fra: del || 'knapp' });
}

function lukkFilterark() {
  const ark = el('filterark');
  if (ark.hidden) return;
  ark.classList.remove('apen');
  BAKGRUNN.forEach(function (id) { if (el(id)) el(id).inert = false; });
  setTimeout(function () { if (!ark.classList.contains('apen')) ark.hidden = true; }, reduceMotion ? 220 : 360);
  if (faApnetFra && faApnetFra.focus && document.contains(faApnetFra)) faApnetFra.focus();
  else el('filterknapp').focus();
  foelgFilter();
}

function wireMobilskall() {
  plasserSok();
  window.addEventListener('resize', plasserSok);
  el('filterknapp').addEventListener('click', function () { apneFilterark(); });
  el('faLukk').addEventListener('click', lukkFilterark);
  el('faVis').addEventListener('click', lukkFilterark);
  el('faNull').addEventListener('click', function () { nullstill(); el('faLukk').focus(); });
  el('faKropp').addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.velg) velgEn(b.dataset.velg, b.dataset.v);
    else if (b.dataset.flere) { faVisAlle[b.dataset.flere] = !faVisAlle[b.dataset.flere]; oppdaterSkall(); }
    else if (b.dataset.bryter === 'alkohol') { el('fAlkohol').value = el('fAlkohol').value ? '' : 'uten'; track('filter_ark', { filter: 'fAlkohol' }); render(); }
    else if (b.dataset.bryter === 'iftar') { el('fIftar').value = el('fIftar').value ? '' : 'ja'; track('filter_ark', { filter: 'fIftar' }); render(); }
    else if (b.dataset.seg === 'strict') { if (trinnTomt(+b.dataset.v)) { trinnTomtBeskjed(); return; } strict = +b.dataset.v; applyStrict(); track('strenghet', { trinn: STRICT_STEPS[strict].label }); render(); }
    else if (b.dataset.seg) {
      el(b.dataset.seg).value = b.dataset.v;
      if (b.dataset.seg === 'fSort' && b.dataset.v === 'avstand' && !userLoc) locateUser();
      render();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (el('filterark').hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); lukkFilterark(); return; }
    if (e.key !== 'Tab') return;
    if (!el('filterark').contains(document.activeElement)) { e.preventDefault(); el('faLukk').focus(); return; }
    const f = [...el('filterark').querySelectorAll('button:not([disabled])')];
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  el('search').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && erMobil()) { e.preventDefault(); el('search').blur(); settVisning('liste'); }
  });
}

// Mobil: kart, liste, lagret og detaljer
const SVG = (w, sti, ekstra) => '<svg width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (ekstra || '') + '>' + sti + '</svg>';
const IKON2 = {
  kniv:    w => SVG(w, '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.8-3.5 7.5 0 1.8 1 3 3.5 3"/>'),
  hjerte:  SVG(22, '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z"/>'),
  rute:    SVG(20, '<path d="M3 11l19-9-9 19-2-8-8-2z"/>'),
  liste:   SVG(20, '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'),
  kart:    SVG(20, '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
  telefon: SVG(22, '<path d="M5 4h4l2 5-3 2a11 11 0 005 5l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'),
  globus:  SVG(22, '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 010 18 15 15 0 010-18z"/>'),
  del:     SVG(20, '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>'),
  tilbake: SVG(22, '<polyline points="15 18 9 12 15 6"/>'),
  skjold:  SVG(22, '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><polyline points="9 12 11 14 15 10"/>'),
  sted:    SVG(22, '<path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  glass:   SVG(22, '<path d="M8 3h8l-1 7a3 3 0 01-6 0L8 3zM12 13v8M9 21h6"/>'),
  pil:     SVG(18, '<path d="M5 12h14M13 6l6 6-6 6"/>'),
  utpil:   SVG(16, '<path d="M7 17L17 7M9 7h8v8"/>')
};

let visning = 'kart', fane = 'utforsk', kortModus = null;
let detaljFra = null, detaljKart = null, merFra = null, detaljId = null;

function kobleKort() {
  const mobil = erMobil();
  if (mobil === kortModus) return;
  kortModus = mobil;
  const aktiv = activeId;
  if (!mobil) { visning = 'kart'; fane = 'utforsk'; document.body.classList.remove('vis-liste', 'fane-lagret'); }
  if (aktiv) setActive(aktiv, false);
}

const erApple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function ruteUrl(s) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' +
    encodeURIComponent(s.address ? s.name + ', ' + s.address : s.lat + ',' + s.lng);
}
// På iPhone, iPad og Mac kan man velge mellom Apple Maps og Google Maps når man trykker Veibeskrivelse.
// Andre har ikke Apple Maps og går rett til Google Maps. Gir usann når valget ikke kan vises, så lenken virker som vanlig.
const harAppleKart = erApple || /Mac/.test(navigator.platform || '');
function velgRute(s) {
  if (!harAppleKart || typeof HTMLDialogElement !== 'function' || !HTMLDialogElement.prototype.showModal) return false;
  let d = el('rutevalg');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'rutevalg'; d.className = 'rutevalg';
    d.setAttribute('aria-labelledby', 'rutevalgTittel');
    // trykk på et valg, på Avbryt eller utenfor boksen lukker den
    d.addEventListener('click', function (e) {
      const a = e.target.closest('a');
      if (a) track('veibeskrivelse', { navn: d.dataset.navn, app: a.dataset.app });
      if (a || e.target === d || e.target.closest('button')) setTimeout(function () { d.close(); }, 0);
    });
    document.body.appendChild(d);
  }
  d.dataset.navn = s.name;
  const valg = function (url, app, navn) {
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener" data-app="' + app + '">' + esc(navn) + '</a>';
  };
  d.innerHTML = '<div><h2 id="rutevalgTittel">' + T('Veibeskrivelse') + '</h2><p>' + esc(s.name) + '</p>' +
    valg('https://maps.apple.com/?daddr=' + s.lat + ',' + s.lng, 'Apple Maps', T('Apple Kart')) +
    valg(ruteUrl(s), 'Google Maps', T('Google Kart')) +
    '<button type="button">' + T('Avbryt') + '</button></div>';
  d.showModal();
  return true;
}
// Lenkene under kartet på stedssiden. Google Maps står for alle. På iPhone, iPad og Mac med berøring står Apple Maps ved siden av.
function kartLenker(s) {
  const lenke = function (url, navn) {
    return '<a class="d-kartlenke" href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="' + esc(T('Åpne i {app}', { app: navn })) + '">' + esc(navn) + IKON2.utpil + '</a>';
  };
  return '<div class="d-kartvalg">' +
    (erApple ? lenke('https://maps.apple.com/?q=' + encodeURIComponent(s.name) + '&ll=' + s.lat + ',' + s.lng, T('Apple Kart')) : '') +
    lenke('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.name + (s.address ? ', ' + s.address : '')), T('Google Kart')) + '</div>';
}

const SKJOLD = SVG(20, '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/>');
// Verifiserte steder: et takket merke med hake, i stedet for skjoldet
const MERKE_V = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="none" d="M12.00 0.60L14.38 3.11L17.70 2.13L18.51 5.49L21.87 6.30L20.89 9.62L23.40 12.00L20.89 14.38L21.87 17.70L18.51 18.51L17.70 21.87L14.38 20.89L12.00 23.40L9.62 20.89L6.30 21.87L5.49 18.51L2.13 17.70L3.11 14.38L0.60 12.00L3.11 9.62L2.13 6.30L5.49 5.49L6.30 2.13L9.62 3.11Z"/><path d="M7.7 12.5l2.9 2.7 5.7-6.4" fill="none" stroke="#C8A253" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function skjold(s, medTekst) {
  const st = STATUS[s.halalStatus];
  const merke = '<span class="skjold" data-s="' + esc(s.halalStatus) + '"' + (medTekst ? ' aria-hidden="true"' : ' role="img" aria-label="' + T(st.label) + '"') + '>' +
    (s.halalStatus === 'verifisert' ? MERKE_V : SKJOLD) + (s.halalStatus === 'verifisert' ? '' : '<span class="skjold-tegn" aria-hidden="true">' + st.tegn + '</span>') + '</span>';
  // med tekst: ordet først, så merket etter
  return medTekst ? '<span class="skjold-tekst" data-s="' + esc(s.halalStatus) + '">' + T(st.label) + '</span>' + merke : merke;
}
// Flisa følger statusen: mørk med gull bokstav for verifiserte steder, lys for de andre.
// I lista er alle fliser like (noyt), så lista ikke sier noe om statusen.
// Logoen er den stedet selv har sendt oss, lagt i mappa logoer/ og oppgitt som "logo" i spots.json.
// Mangler den, eller kan den ikke lastes, står forbokstaven der i stedet.
function logoSti(s) {
  if (typeof s.logo !== 'string' || !/^logoer\/[a-z0-9][a-z0-9._-]*\.(png|jpe?g|webp|svg)$/i.test(s.logo)) return '';
  // appen henter stedene ferske fra halalkartet.no, så logoene hentes derfra også
  return APP ? 'https://halalkartet.no/' + s.logo : s.logo;
}
function monogram(s, noyt) {
  const m = /[A-Za-zÀ-ÿÆØÅæøå0-9]/.exec(s.name);
  const kls = noyt || s.halalStatus === 'verifisert' ? 'mono-mork' : 'mono-lys', bokstav = m ? m[0].toUpperCase() : '?';
  const logo = logoSti(s);
  if (logo) return '<span class="mono mono-logo" data-bokstav="' + esc(bokstav) + '" data-kls="' + kls + '" aria-hidden="true"><img src="' + esc(logo) + '" alt="" loading="lazy" decoding="async"></span>';
  return '<span class="mono ' + kls + '"' + (noyt ? '' : ' data-s="' + esc(s.halalStatus) + '"') + ' aria-hidden="true">' + bokstav + '</span>';
}
// En logo som ikke lastes, byttes med forbokstaven. På stedssiden kommer mønsteret tilbake.
document.addEventListener('error', function (e) {
  const img = e.target, boks = img && img.parentNode;
  if (!img || img.tagName !== 'IMG' || !boks || !boks.classList) return;
  if (boks.classList.contains('mono-logo')) { boks.className = 'mono ' + (boks.dataset.kls || 'mono-mork'); boks.textContent = boks.dataset.bokstav || '?'; }
  else if (img.classList.contains('d-hero-logo')) { boks.classList.remove('har-logo'); img.remove(); }
}, true);
// Åpningstidene vises ikke i appen. Lenken åpner stedet i Google Maps, der står tidene restauranten selv har lagt inn.
function tiderUrl(s) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.name + ', ' + (s.address || s.bydel));
}
function tiderLenke(s, tekst, kls) {
  return '<a class="' + (kls || 'tider-lenke') + '" href="' + esc(tiderUrl(s)) + '" target="_blank" rel="noopener" data-act="tider" data-id="' + esc(s.id) + '"' +
    ' aria-label="' + esc(T('Åpningstider for {navn} på Google Kart', { navn: s.name })) + '">' + T(tekst) + IKON2.utpil + '</a>';
}
// Linja med avstand, mat, område og pris. Hver opplysning holdes samlet, og området og prisen følger hverandre.
// Stilarket skjuler skilletegnet foran den første opplysningen på hver linje, så linja aldri begynner eller slutter med et skilletegn.
function metaTekst(s, skille) {
  const sk = '<span class="skraa">' + (skille || ' / ') + '</span>';
  const deler = [];
  if (userLoc) deler.push('<b>' + esc(fmtDist(dist(s))) + '</b>');
  deler.push('<span class="fakta-mat">' + esc(s.cuisines.slice(0, 2).map(function (c) { return T(c); }).join(', ')) + '</span>');
  deler.push('<span>' + esc(s.bydel) + sk + priceLabel(s.price) + '</span>');
  return '<span class="fakta' + (skille ? ' prikk' : '') + '"><span>' + deler.join('') + '</span></span>';
}

// Lagret
const LAGRET_NOKKEL = 'halalkartet-lagret';
function lagrede() {
  try { const v = JSON.parse(localStorage.getItem(LAGRET_NOKKEL)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function erLagret(id) { return lagrede().indexOf(id) >= 0; }
// Navnene på det man har lagret huskes for seg, så vi kan si hvilket sted som er borte når det er fjernet fra kartet.
const LAGRET_NAVN_NOKKEL = 'halalkartet-lagret-navn';
function lagredeNavn() {
  try { const v = JSON.parse(localStorage.getItem(LAGRET_NAVN_NOKKEL)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
}
// steder som ble fjernet før navnene ble husket
const FJERNET_FOR = { 'coyo-meksikansk-restaurant-taquilla-bar-sorenga': 'Coyo', 'crispy-clubs': 'Crispy Clubs',
  'digg-burger-lokka-by-jack-donnys': 'DIGG Burger Løkka', 'hungry-birds': 'Hungry Birds på Grønland',
  'heavenly-strommen': 'Heavenly Strømmen', 'pele-pele': 'Pele Pele', 'soulcake-grunerlokka': 'Soulcake Grünerløkka' };
function fjernedeLagrede() {
  return listeFersk && alleIder.size ? lagrede().filter(function (id) { return typeof id === 'string' && !alleIder.has(id); }) : [];
}
function fjernetTekst(id) {
  const navn = lagredeNavn()[id] || (Object.prototype.hasOwnProperty.call(FJERNET_FOR, id) ? FJERNET_FOR[id] : '');
  return typeof navn === 'string' && navn ? T('{navn} er ikke lenger på kartet.', { navn: navn }) : T('Et sted du hadde lagret, er ikke lenger på kartet.');
}
// Beskjeden øverst i Lagret. Den blir stående til man trykker Skjønner.
function fjernetHtml() {
  return fjernedeLagrede().map(function (id) {
    return '<div class="fjernet"><p><b>' + esc(fjernetTekst(id)) + '</b> ' + T('Det kan ha stengt.') + '</p>' +
      '<button type="button" data-fjernet="' + esc(id) + '">' + T('Skjønner') + '</button></div>';
  }).join('');
}
function apneLagret() {
  if (erMobil()) settFane('lagret'); else { pcVisLagret = true; tegnPc(); }
}
// Når kartet åpnes: husk navnene, og si fra én gang om steder som er borte siden sist
function sjekkFjernede() {
  const navn = lagredeNavn(), lagret = lagrede();
  lagret.forEach(function (id) { const s = byId(id); if (s) navn[id] = s.name; });
  Object.keys(navn).forEach(function (id) { if (id !== '_varslet' && lagret.indexOf(id) < 0) delete navn[id]; });
  const borte = fjernedeLagrede();
  const varslet = Array.isArray(navn._varslet) ? navn._varslet : [];
  const nye = borte.filter(function (id) { return varslet.indexOf(id) < 0; });
  if (listeFersk) navn._varslet = borte;
  if (lagret.length || Object.keys(navn).length > 1) try { localStorage.setItem(LAGRET_NAVN_NOKKEL, JSON.stringify(navn)); } catch (e) {}
  if (!nye.length) return;
  const tekst = nye.length === 1 ? fjernetTekst(nye[0]) : T('{n} steder du hadde lagret, er ikke lenger på kartet', { n: nye.length });
  setTimeout(function () { toast(tekst, apneLagret, 6000); }, 1200);
}
document.addEventListener('click', function (e) {
  const b = e.target.closest && e.target.closest('[data-fjernet]');
  if (!b) return;
  try { localStorage.setItem(LAGRET_NOKKEL, JSON.stringify(lagrede().filter(function (id) { return id !== b.dataset.fjernet; }))); }
  catch (feil) { return; }
  if (erMobil()) tegnListe(); else tegnPc();
});
function hjerte(s, kls) {
  const p = erLagret(s.id);
  return '<button type="button" class="hjerte ' + (kls || '') + '" data-lagre="' + esc(s.id) + '" aria-pressed="' + p +
    '" aria-label="' + esc(p ? T('Fjern {navn} fra Lagret', { navn: s.name }) : T('Lagre {navn}', { navn: s.name })) + '">' + IKON2.hjerte + '</button>';
}
function oppdaterHjerte(b) {
  const s = byId(b.dataset.lagre);
  if (!s) return;
  const p = erLagret(s.id);
  b.setAttribute('aria-pressed', String(p));
  if (b.dataset.tekst) b.querySelector('span').textContent = T(p ? 'Lagret' : 'Lagre');
  else b.setAttribute('aria-label', p ? T('Fjern {navn} fra Lagret', { navn: s.name }) : T('Lagre {navn}', { navn: s.name }));
}
function byttLagret(id) {
  const l = lagrede(), i = l.indexOf(id), s = byId(id);
  if (i >= 0) l.splice(i, 1); else l.push(id);
  try { localStorage.setItem(LAGRET_NOKKEL, JSON.stringify(l)); }
  catch (e) { toast(T('Kunne ikke lagre på denne enheten')); return; }
  if (i < 0 && s) try { const navn = lagredeNavn(); navn[id] = s.name; localStorage.setItem(LAGRET_NAVN_NOKKEL, JSON.stringify(navn)); } catch (e) {}
  toast(T(i >= 0 ? 'Fjernet fra Lagret' : 'Lagret på denne enheten'));
  track(i >= 0 ? 'lagret_fjernet' : 'lagret', { navn: s ? s.name : id });
  document.querySelectorAll('[data-lagre]').forEach(function (b) { if (b.dataset.lagre === id) oppdaterHjerte(b); });
  if (fane === 'lagret') tegnListe();
  if (!erMobil()) tegnPc();
}

// Liste
function synligeSteder() {
  const f = currentFilters();
  return HALAL_SPOTS.filter(function (s) { return passes(s, f) && layerOn[s.halalStatus]; });
}
function anbefalt(liste, mode) {
  if (mode || userLoc) return sortItems(liste, mode);
  return STATUS_ORDER.flatMap(function (st) { return liste.filter(function (s) { return s.halalStatus === st; }); });
}
function listekortHtml(s, i) {
  return '<article class="lkort" data-id="' + esc(s.id) + '">' + monogram(s, true) +
    '<div class="lkort-tekst">' +
      '<h3><button type="button" class="lkort-navn" data-detalj="' + esc(s.id) + '">' + esc(s.name) + '</button></h3>' +
      '<p class="lkort-meta">' + metaTekst(s, ' · ') + '</p>' + iftarMerke(s) +
    '</div>' + hjerte(s) + '</article>';
}
function tegnListe() {
  const boks = el('listeKort');
  if (!boks) return;
  const lagretVis = fane === 'lagret';
  const liste = lagretVis ? lagrede().map(byId).filter(Boolean) : anbefalt(synligeSteder(), el('fSort').value);
  el('listeTall').innerHTML = lagretVis ? T('Lagret') : '<b>' + liste.length + '</b> ' + T(liste.length === 1 ? 'sted' : 'steder');
  el('listeSorter').hidden = lagretVis;
  el('listeSort').value = el('fSort').value;
  if (!liste.length) {
    boks.innerHTML = lagretVis
      ? fjernetHtml() + '<div class="tom">' + IKON2.hjerte + '<b>' + T('Ingen lagrede steder ennå') + '</b>' +
          '<p>' + T('Trykk på hjertet ved et sted for å lagre det. Lagrede steder ligger bare på denne enheten.') + '</p>' +
          '<button type="button" class="knapp primar" data-tom="kart">' + T('Finn steder på kartet') + '</button></div>'
      : '<div class="tom"><b>' + T('Ingen treff') + '</b>' +
          '<p>' + T('Prøv å fjerne et filter eller søk på noe annet.') + ' ' + T('Mangler vi et sted, kan du tipse oss.') + '</p>' +
          '<button type="button" class="knapp primar" data-tom="nullstill">' + T('Nullstill') + '</button>' +
          '<button type="button" class="knapp" data-tom="tips">' + T('Tips oss om et sted') + '</button></div>';
    return;
  }
  boks.innerHTML = (lagretVis ? fjernetHtml() : fremdriftHtml('liste')) + liste.map(function (s, i) { return listekortHtml(s, i); }).join('');
}

// Kortet i bunnarket
// Bunnarket har tre stillinger: lavt, midt og høyt.
// Uten valgt sted: lavt = linja med antall og «Vis liste», midt = lista over nedre halvdel, høyt = hele lista.
// Med valgt sted:  lavt = bare navnet, midt = kortet, høyt = stedssiden.
let listeHalv = false, kortLavt = false;
const MIDT = .5;   // lista i midtstilling begynner midt på skjermen
function bunnTopp() {
  const b = el('bunnark');
  if (b && b.getClientRects().length) return Math.round(window.innerHeight - b.getBoundingClientRect().top - (new DOMMatrixReadOnly(getComputedStyle(b).transform)).m42);
  if (document.body.classList.contains('liste-halv')) return Math.round(window.innerHeight * (1 - MIDT));
  const f = el('fane');
  return f && f.getClientRects().length ? Math.round(window.innerHeight - f.getBoundingClientRect().top) : 0;
}
function etterKortet(fn) {
  requestAnimationFrame(function () {
    document.documentElement.style.setProperty('--bunn-topp', bunnTopp() + 'px');
    if (fn) fn();
  });
}
function holdPunktFritt(id) {
  const m = markers[id];
  if (!m || !erMobil()) return;
  const p = map.latLngToContainerPoint(m.getLatLng()), o = trygtOmrade();
  const lapp = m.getElement() && m.getElement().querySelector('.rpin-navn');
  const halv = Math.max(60, lapp ? lapp.offsetWidth / 2 + 12 : 0);
  // pinnen er 58 px høy, og navnet står under spissen
  const topp = o.topp + 64, bunn = o.bunn - (lapp ? lapp.offsetHeight + 16 : 20);
  let dx = 0, dy = 0;
  if (p.y < topp) dy = p.y - topp; else if (p.y > bunn) dy = p.y - bunn;
  if (p.x < o.venstre + halv) dx = p.x - (o.venstre + halv); else if (p.x > o.hoyre - halv) dx = p.x - (o.hoyre - halv);
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1) map.panBy([Math.round(dx), Math.round(dy)], { animate: !reduceMotion, duration: .25 });
}
function tegnValgt() {
  const boks = el('valgt');
  if (!boks) return;
  const s = erMobil() && activeId ? byId(activeId) : null;
  boks.hidden = !s;
  tegnBunnHode();
  if (!s) { boks.innerHTML = ''; etterKortet(); return; }
  boks.innerHTML =
    '<article class="vkort" aria-labelledby="valgtNavn">' + monogram(s) +
      '<div class="lkort-tekst">' +
        '<h3 id="valgtNavn">' + esc(s.name) + '</h3>' +
        '<p class="lkort-meta">' + metaTekst(s) + '</p>' + iftarMerke(s) +
      '</div>' +
      '<p class="vkort-status">' + skjold(s, true) + '<span class="skille" aria-hidden="true"></span>' + tiderLenke(s, 'Se åpningstider') + '</p>' +
      '<div class="vkort-knapper">' +
        '<a class="knapp primar" href="' + esc(ruteUrl(s)) + '" target="_blank" rel="noopener" data-act="rute" data-id="' + esc(s.id) + '">' + IKON2.rute + T('Veibeskrivelse') + '</a>' +
        '<button type="button" class="knapp" data-detalj="' + esc(s.id) + '">' + T('Se stedet') + '</button>' +
        hjerte(s, 'knapp-hjerte') +
      '</div>' +
    '</article>';
  etterKortet();
}
function tegnBunnHode() {
  const valgt = erMobil() && !!activeId;
  const b = el('bunnark');
  if (!b) return;
  b.classList.toggle('har-valgt', valgt);
  b.classList.toggle('kort-lavt', valgt && kortLavt);
  el('visListe').innerHTML = (valgt ? T('Utforsk andre steder') : T('Vis liste')) + IKON2.pil;
}
function tegnMobil() {
  if (!erMobil() || !el('bunnark')) return;
  if (document.body.classList.contains('vis-liste')) tegnListe();
  tegnValgt();
}

function maalToppfelt() {
  const t = el('toppfelt');
  if (t && erMobil()) document.documentElement.style.setProperty('--toppfelt-h', Math.round(t.getBoundingClientRect().height + 6) + 'px');
}
function oppdaterVisning() {
  const liste = fane === 'lagret' || visning === 'liste';
  document.body.classList.toggle('vis-liste', liste);
  document.body.classList.toggle('liste-halv', liste && listeHalv && fane !== 'lagret');
  document.body.classList.toggle('fane-lagret', fane === 'lagret');
  document.querySelectorAll('#fane [data-fane]').forEach(function (b) {
    if (b.dataset.fane === fane) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (liste) tegnListe();
  requestAnimationFrame(function () { maalToppfelt(); etterKortet(); if (!liste) map.invalidateSize(); });
}
function settVisning(v, halv) {
  if (!erMobil()) return;
  visning = v; fane = 'utforsk'; listeHalv = v === 'liste' && halv === true;
  oppdaterVisning();
  track('visning', { visning: v });
}
function settFane(f) {
  fane = f;
  oppdaterVisning();
  if (f === 'lagret') el('liste').scrollTop = 0;
  track('fane', { fane: f });
}

// Detaljsiden
function adresseLinjer(s) {
  if (!s.address) return esc(s.bydel);
  const deler = s.address.split(',');
  const gate = deler[0].trim();
  const by = deler.length > 1 ? deler[deler.length - 1].replace(/\d+/g, '').trim() : '';
  const linje2 = !by || by === s.bydel ? s.bydel : s.bydel + ', ' + by;
  return esc(gate) + '<br>' + esc(linje2);
}
// Stempelet på stedssiden og i kortet på PC. Verifiserte steder har gullstempelet med حلال.
// Uavklarte steder har et grått stempel med spørsmålstegn på stedssiden. Delvis halal har ikke stempel.
// Begge kan stå på siden samtidig på PC, så sirkelen teksten følger, får eget navn per sted.
function stempel(hvor, status) {
  const uavklart = status === 'uavklart', delvis = status === 'delvis';
  const sti = 'stempelSti' + (hvor ? '-' + hvor : '');
  const navn = uavklart ? 'Uavklart' : delvis ? 'Delvis halal' : 'Verifisert halal';
  return '<svg class="stempel"' + (uavklart || delvis ? ' data-s="' + status + '"' : '') + ' role="img" aria-label="' + T(navn) + '" viewBox="0 0 100 100">' +
    '<defs><path id="' + sti + '" d="M50 50 m-34.5 0 a34.5 34.5 0 1 1 69 0 a34.5 34.5 0 1 1 -69 0"/></defs>' +
    '<g fill="none" stroke="currentColor"><path d="M94.40 50.00 A5.4 5.4 0 0 1 93.29 59.88 A5.4 5.4 0 0 1 90.00 69.26 A5.4 5.4 0 0 1 84.71 77.68 A5.4 5.4 0 0 1 77.68 84.71 A5.4 5.4 0 0 1 69.26 90.00 A5.4 5.4 0 0 1 59.88 93.29 A5.4 5.4 0 0 1 50.00 94.40 A5.4 5.4 0 0 1 40.12 93.29 A5.4 5.4 0 0 1 30.74 90.00 A5.4 5.4 0 0 1 22.32 84.71 A5.4 5.4 0 0 1 15.29 77.68 A5.4 5.4 0 0 1 10.00 69.26 A5.4 5.4 0 0 1 6.71 59.88 A5.4 5.4 0 0 1 5.60 50.00 A5.4 5.4 0 0 1 6.71 40.12 A5.4 5.4 0 0 1 10.00 30.74 A5.4 5.4 0 0 1 15.29 22.32 A5.4 5.4 0 0 1 22.32 15.29 A5.4 5.4 0 0 1 30.74 10.00 A5.4 5.4 0 0 1 40.12 6.71 A5.4 5.4 0 0 1 50.00 5.60 A5.4 5.4 0 0 1 59.88 6.71 A5.4 5.4 0 0 1 69.26 10.00 A5.4 5.4 0 0 1 77.68 15.29 A5.4 5.4 0 0 1 84.71 22.32 A5.4 5.4 0 0 1 90.00 30.74 A5.4 5.4 0 0 1 93.29 40.12 A5.4 5.4 0 0 1 94.40 50.00 Z" stroke-width="1.7" stroke-linejoin="round"/>' +
    '<circle cx="50" cy="50" r="40.6"/><circle cx="50" cy="50" r="27.6"/></g>' +
    '<text font-family="Manrope, sans-serif" font-weight="700" font-size="7.6" fill="currentColor"><textPath href="#' + sti + '" textLength="213" lengthAdjust="spacing">' +
      T(uavklart ? 'Uavklart' : delvis ? 'Delvis halal' : 'Verifisert').toUpperCase() + ' • HALALKARTET • </textPath></text>' +
    (uavklart || delvis
      ? '<text x="50" y="62.5" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="800" font-size="35" fill="currentColor">' + (delvis ? '!' : '?') + '</text>'
      : '<text x="50" y="57.5" text-anchor="middle" font-family="Amiri, serif" font-weight="700" font-size="24" fill="currentColor" direction="rtl">حلال</text>') + '</svg>';
}
// Ramadan: teksten stedet har skrevet i eierskjemaet, høyst rundt 80 tegn per linje
function ramadanBoks(s) {
  if (!erRamadan() || !s.ramadan) return '';
  const iftar = harIftar(s) ? (ramadanFelt(s, 'tekst') || T('Har iftar-tilbud')) : '';
  const tider = ramadanFelt(s, 'apningstider');
  if (!iftar && !tider) return '';
  return '<section class="d-ramadan" aria-labelledby="dRamadanTittel">' +
    '<h3 id="dRamadanTittel">' + IKON.maane + T('Ramadan') + '</h3><dl>' +
    (iftar ? '<div><dt>' + T('Iftar') + '</dt><dd>' + esc(iftar) + '</dd></div>' : '') +
    (tider ? '<div><dt>' + T('Åpningstider i Ramadan') + '</dt><dd>' + esc(tider) + '</dd></div>' : '') +
    '</dl><p class="d-ramadan-kilde">' + T('Fra stedet') + '</p></section>';
}
function detaljHtml(s) {
  const tel = s.phone ? String(s.phone).replace(/\s+/g, '') : '';
  const site = safeUrl(s.website);
  const knapper = [
    '<a class="dknapp primar" href="' + esc(ruteUrl(s)) + '" target="_blank" rel="noopener" data-act="rute" data-id="' + esc(s.id) + '">' + IKON2.rute + '<span>' + T('Veibeskrivelse') + '</span></a>',
    tel ? '<a class="dknapp" href="tel:' + esc(tel) + '">' + IKON2.telefon + '<span>' + T('Ring') + '</span></a>' : '',
    site ? '<a class="dknapp" href="' + esc(site) + '" target="_blank" rel="noopener">' + IKON2.globus + '<span>' + T('Nett') + '</span></a>' : ''
  ].filter(Boolean);

  const liste = Array.isArray(s.verification) ? s.verification : (s.verification ? [{ tekst: s.verification }] : []);
  // Det vi vet, som en liste: én setning per punkt, og kilden til slutt
  const punkter = [];
  liste.forEach(function (v) {
    const tekst = v.tekst ? T(v.tekst) : '';
    // delt etter punktum, utropstegn og spørsmålstegn. Skrevet uten «lookbehind», som eldre iPhone-er ikke forstår
    tekst.replace(/([.!?])\s+/g, '$1\u0001').split('\u0001').filter(Boolean).forEach(function (setning) { punkter.push(esc(setning)); });
    if (v.kilde) punkter.push(T('Kilde: {k}', { k: esc(v.kilde) }));
  });
  // Verifiserte steder har ikke boksen, unntatt de som serverer alkohol: der skal merknaden stå.
  // Sier ikke teksten om stedet noe om alkohol, legges setningen til, så merknaden alltid er der.
  const medAlkohol = s.halalStatus === 'verifisert' && !!s.alcohol;
  if (medAlkohol && !liste.some(function (v) { return /alkohol/i.test(v.tekst || ''); })) punkter.push(esc(T('Serverer alkoholholdig drikke.')));
  const bevis = s.halalStatus === 'verifisert' && !medAlkohol ? '' : '<div class="d-vet"><h4>' + T('Dette vet vi') + '</h4>' +
    (punkter.length ? '<ul>' + punkter.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'
      : '<p>' + T('Vi har ikke skrevet ned hvordan statusen er bekreftet ennå.') + '</p>') + '</div>';
  // Stedet har selv bekreftet statusen: rollen til den som bekreftet, og når. Navnet vises ikke.
  const bek = s.confirmed && typeof s.confirmed === 'object' && fmtDato(s.confirmed.date) ? s.confirmed : null;
  let bekreftet = '';
  if (bek) {
    const hvem = bek.role ? esc(T(bek.role)) : '';
    bekreftet = '<div class="d-bekreftet">' + MERKE_V +
      '<div><h4>' + T('Bekreftet av stedet') + '</h4>' + (hvem ? '<p>' + hvem + '</p>' : '') +
      '<p><time datetime="' + esc(bek.date) + '">' + fmtDato(bek.date) + '</time></p></div></div>';
  }
  const sist = s.lastVerified || (bek && bek.date) || null;
  const d = dagerSiden(sist);
  const naar = d === null ? T('Ikke bekreftet med dato') : T('Sist bekreftet {d}', { d: fmtDato(sist) }) + (d > 180 ? T(', over et halvår siden') : '');

  const rad = function (navn, verdi) { return '<div><dt>' + T(navn) + '</dt><dd>' + verdi + '</dd></div>'; };
  const rader = [
    rad('Adresse', adresseLinjer(s)),
    rad('Åpningstider', tiderLenke(s, 'Se åpningstider')),
    rad('Alkohol', T(s.alcohol ? 'Serveres' : 'Ingen kjent servering'))
  ];
  if (tel) rader.push(rad('Telefon', '<a href="tel:' + esc(tel) + '">' + esc(s.phone) + '</a>'));

  return '<div class="d-topp"><span class="d-grep" aria-hidden="true"></span>' +
      '<button type="button" class="d-rund" id="detaljTilbake" aria-label="' + T('Tilbake') + '">' + IKON2.tilbake + '</button>' +
      '<span class="d-luft"></span>' +
      '<button type="button" class="d-rund d-del" data-act="del" data-id="' + esc(s.id) + '" aria-label="' + esc(T('Del {navn}', { navn: s.name })) + '">' + IKON2.del + '<span>' + T('Del') + '</span></button>' +
      hjerte(s, 'd-rund') +
    '</div>' +
    '<header class="d-hero har-stempel' + (logoSti(s) ? ' har-logo' : '') + '">' +
      // Har stedet sendt oss logoen sin, fyller den hele toppen i stedet for mønsteret til Halalkartet.
      (logoSti(s) ? '<img class="d-hero-logo" src="' + esc(logoSti(s)) + '" alt="" decoding="async">' : '') +
      stempel('side', s.halalStatus) +
      '<h2 id="detaljNavn">' + esc(s.name) + '</h2>' +
      '<p class="d-meta">' + metaTekst(s) + '</p>' +
    '</header>' +
    '<div class="d-kropp">' +
      '<div class="d-knapper k' + knapper.length + '">' + knapper.join('') + '</div>' +
      '<section class="d-om" aria-labelledby="dOmTittel">' +
        '<div class="d-om-hode"><h3 id="dOmTittel">' + T('Om halal-statusen') + '</h3>' +
          (s.halalStatus === 'verifisert' ? '' : '<span class="d-om-status">' + skjold(s) + '</span>') + '</div>' +
        (s.halalStatus !== 'verifisert' ? '<p class="d-status-setning" data-s="' + esc(s.halalStatus) + '">' + T('Denne restauranten er') + ' <strong>' + T(s.halalStatus === 'delvis' ? 'delvis halal' : 'uavklart') + '</strong>.</p>' : '') +
        bekreftet + bevis +
        '<p class="d-forbehold">' + T('Halalkartet sertifiserer ikke selv.') + '</p>' +
        '<div class="d-om-fot"><span class="d-naar">' + naar + '</span><button type="button" class="d-lenke" data-faq>' + T('Hva betyr statusene?') + '</button></div>' +
      '</section>' +
      ramadanBoks(s) +
      '<dl class="d-info">' + rader.join('') + '</dl>' +
      '<div class="d-kartboks"><div class="d-kart" id="detaljKart"></div>' +
        kartLenker(s) + '</div>' +
      '<div class="d-feil"><div><h3>' + T('Ser du noe som er feil?') + '</h3><p>' + T('Si ifra, så sjekker vi stedet på nytt.') + '</p></div>' +
        '<button type="button" class="knapp" data-sifra="' + esc(s.id) + '">' + T('Si ifra!') + '</button></div>' +
      // eiersiden er bare på nettsiden
      (APP ? '' : '<p class="d-eier"><button type="button" class="d-lenke" data-eier="' + esc(s.id) + '">' + T('Eier du stedet? Bekreft halalstatusen') + '</button></p>') +
    '</div>';
}
function tegnDetaljKart(s) {
  const boks = el('detaljKart');
  if (!boks) return;
  detaljKart = L.map(boks, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
    boxZoom: false, keyboard: false, touchZoom: false, tap: false }).setView([s.lat, s.lng], 16);
  detaljKart.attributionControl.setPrefix(false);
  leggTilBakgrunn(detaljKart);
  L.marker([s.lat, s.lng], { icon: STEDSPRIKK, keyboard: false, interactive: false }).addTo(detaljKart);
}
function apneDetalj(id) {
  const s = byId(id), d = el('detalj');
  if (!s || !d) return;
  if (detaljKart) { detaljKart.remove(); detaljKart = null; }
  if (d.hidden) detaljFra = document.activeElement;
  d.innerHTML = detaljHtml(s);
  detaljId = id;
  d.hidden = false;
  if (!erMobil()) { el('pcSkjerm').hidden = false; el('pcSkjerm').classList.add('apen'); }
  d.scrollTop = 0;
  d.classList.remove('rullet');
  BAKGRUNN.forEach(function (x) { if (el(x)) el(x).inert = true; });
  if (!(history.state && history.state.detalj)) history.pushState({ detalj: id }, '', '#' + encodeURIComponent(id));
  else history.replaceState({ detalj: id }, '', '#' + encodeURIComponent(id));
  void d.offsetWidth;
  d.classList.add('apen');
  el('detaljTilbake').focus({ preventScroll: true });
  requestAnimationFrame(function () { tegnDetaljKart(s); });
  track('detaljer_apnet', { navn: s.name });
}
function lukkDetalj(fraHistorikk) {
  const d = el('detalj');
  if (!d || d.hidden) return;
  if (!fraHistorikk && history.state && history.state.detalj) { history.back(); return; }
  d.classList.remove('apen');
  d.hidden = true;
  if (el('pcSkuff').hidden) { el('pcSkjerm').classList.remove('apen'); el('pcSkjerm').hidden = true; }
  if (detaljKart) { detaljKart.remove(); detaljKart = null; }
  BAKGRUNN.forEach(function (x) { if (el(x)) el(x).inert = false; });
  if (detaljFra && document.contains(detaljFra) && detaljFra.getClientRects().length) detaljFra.focus({ preventScroll: true });
  detaljFra = null;
}

// Tilbakeknappen på Android. Lukker det som ligger øverst, og svarer true når noe ble lukket.
// Svarer den false, er det bare kartet igjen, og da legger telefonen appen ned.
function tilbakeKnapp() {
  if (el('infoScrim').classList.contains('open')) { closeInfo(); return true; }
  if (!el('filterark').hidden) { lukkFilterark(); return true; }
  if (el('mer') && !el('mer').hidden) { lukkMer(); return true; }
  if (el('pcSkuff') && !el('pcSkuff').hidden) { lukkSkuff(); return true; }
  if (!el('detalj').hidden) { lukkDetalj(); return true; }
  if (fane === 'lagret') { settFane('utforsk'); return true; }
  if (visning === 'liste') { settVisning('kart'); return true; }
  if (activeId) { setActive(null); return true; }
  return false;
}

// Mer
function apneMer() {
  const m = el('mer');
  merFra = document.activeElement;
  m.hidden = false;
  BAKGRUNN.forEach(function (x) { if (el(x)) el(x).inert = true; });
  void m.offsetWidth;
  m.classList.add('apen');
  el('merLukk').focus({ preventScroll: true });
  track('mer_apnet');
}
function lukkMer() {
  const m = el('mer');
  if (!m || m.hidden) return;
  m.classList.remove('apen');
  m.hidden = true;
  BAKGRUNN.forEach(function (x) { if (el(x)) el(x).inert = false; });
  if (merFra && document.contains(merFra)) merFra.focus({ preventScroll: true });
}

function fangTab(e, boks) {
  if (e.key !== 'Tab') return;
  const f = [...boks.querySelectorAll('a[href], button:not([disabled]), select')].filter(function (x) { return x.getClientRects().length; });
  if (!f.length) return;
  if (!boks.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); return; }
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
}

function wireMobil() {
  window.addEventListener('resize', function () { kobleKort(); tegnMobil(); maalToppfelt(); etterKortet(); });
  map.on('click', function () { if (erMobil() && activeId) setActive(null); });

  el('visListe').addEventListener('click', function () { settVisning('liste'); });
  el('visKart').addEventListener('click', function () { settVisning('kart'); });
  el('listeSort').addEventListener('change', function () {
    el('fSort').value = el('listeSort').value;
    el('fSort').dispatchEvent(new Event('change'));
    render();
  });

  el('fane').addEventListener('click', function (e) {
    const b = e.target.closest('[data-fane]');
    if (!b) return;
    const f = b.dataset.fane;
    if (f === 'tips') openInfo('tips');
    else if (f === 'sprak') byttSprak();
    else if (f === 'stott') openInfo('stott');
    else if (f === 'mer') apneMer();
    else if (f === 'lagret') settFane('lagret');
    else if (f === 'naer') { settVisning('kart'); locateUser(); }
    else settFane('utforsk');
  });

  document.addEventListener('click', function (e) {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const lagre = t.closest('[data-lagre]');
    if (lagre) { e.preventDefault(); byttLagret(lagre.dataset.lagre); return; }
    const det = t.closest('[data-detalj]');
    if (det) { e.preventDefault(); apneDetalj(det.dataset.detalj); return; }
    // knappene i tomme lister
    const tom = t.closest('[data-tom]');
    if (tom) {
      if (tom.dataset.tom === 'nullstill') { nullstill(); el('search').blur(); }
      else if (tom.dataset.tom === 'tips') openInfo('tips');
      else settVisning('kart');
      return;
    }
    if (t.closest('#detaljTilbake')) { lukkDetalj(); return; }
    if (t.closest('[data-faq]')) { openInfo('faq'); el('infoScrim').classList.add('over-side'); return; }
    const utv = t.closest('[data-utvalgt]');
    if (utv) { closeInfo(); lukkMer(); lukkSkuff(); setActive(utv.dataset.utvalgt, true); return; }
    const eier = t.closest('[data-eier]');
    if (eier) { const id = eier.dataset.eier; lukkDetalj(); setTimeout(function () { apneEier(id); }, 60); return; }
    const sifra = t.closest('[data-sifra]');
    if (sifra) {
      const sted = byId(sifra.dataset.sifra);
      lukkDetalj();
      setTimeout(function () {
        openInfo('feil');
        const felt = document.querySelector('#kontaktForm textarea[name="melding"]');
        if (felt && sted && !felt.value) { felt.value = T('Om {navn}: ', { navn: sted.name }); felt.dataset.forslag = felt.value; }
      }, 60);
    }
  });
  el('detalj').addEventListener('scroll', function () {
    const d = el('detalj'), hero = d.querySelector('.d-hero');
    d.classList.toggle('rullet', !!hero && d.scrollTop > hero.offsetHeight - 70);
  }, { passive: true });
  window.addEventListener('popstate', function () {
    if (!el('detalj').hidden && !(history.state && history.state.detalj)) lukkDetalj(true);
  });

  // Et drag flytter bare arket. Det følger fingeren opp og ned og stopper i én av tre stillinger når fingeren slipper.
  // Kartet står stille imens, og ingenting lukkes: et valgt sted lukkes med «Utforsk andre steder» eller et trykk på kartet.
  const bunn = el('bunnark'), listeEl = el('liste'), side = el('detalj');
  const STILLINGER = ['lav', 'midt', 'hoy'];
  let drag = null, sisteDrag = 0;
  const hoyTopp = function () { return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--toppfelt-h')) || 120) - 30; };
  const midtTopp = function () { return Math.round(window.innerHeight * MIDT); };
  const demp = function (v, min, maks) { return v < min ? min + (v - min) * .25 : v > maks ? maks + (v - maks) * .25 : v; };
  function dragStart(e, hva) {
    if (e.button || !erMobil() || fane === 'lagret') return;
    const elm = hva === 'liste' ? listeEl : hva === 'side' ? side : bunn;
    drag = { hva: hva, y0: e.clientY, spor: [[e.timeStamp, e.clientY]], fart: 0, iGang: false, topp0: elm.getBoundingClientRect().top,
             fra: hva === 'linje' ? 'lav' : hva === 'liste' ? (listeHalv ? 'midt' : 'hoy') : hva === 'side' ? 'hoy' : (kortLavt ? 'lav' : 'midt'),
             lav: window.innerHeight - el('fane').getBoundingClientRect().height - 62 };
  }
  bunn.addEventListener('pointerdown', function (e) { dragStart(e, activeId ? 'kort' : 'linje'); });
  listeEl.querySelector('.liste-hode').addEventListener('pointerdown', function (e) { if (!e.target.closest('select')) dragStart(e, 'liste'); });
  side.addEventListener('pointerdown', function (e) { if (e.target.closest('.d-grep') && side.scrollTop <= 0) dragStart(e, 'side'); });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    const dy = e.clientY - drag.y0;
    if (!drag.iGang) {
      if (Math.abs(dy) < 8 || (drag.hva === 'linje' && dy > 0) || (drag.hva === 'side' && dy < 0)) return;
      drag.iGang = true;
      document.body.classList.add('ark-drar');
      if (drag.hva === 'linje') {                       // lista kommer opp under fingeren
        visning = 'liste'; listeHalv = false;
        document.body.classList.add('vis-liste');
        tegnListe();
      }
    }
    drag.spor.push([e.timeStamp, e.clientY]);
    while (drag.spor.length > 2 && e.timeStamp - drag.spor[0][0] > 80) drag.spor.shift();
    drag.fart = (e.clientY - drag.spor[0][1]) / Math.max(1, e.timeStamp - drag.spor[0][0]);
    if (drag.hva === 'kort') bunn.style.transform = 'translateY(' + demp(dy, kortLavt ? -200 : -70, kortLavt ? 0 : 200) + 'px)';
    else if (drag.hva === 'side') side.style.transform = 'translateY(' + Math.max(0, dy) + 'px)';
    else listeEl.style.top = demp(drag.topp0 + dy, hoyTopp(), drag.lav) + 'px';
  });
  function slipp(e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.iGang) return;                               // et vanlig trykk
    sisteDrag = e.timeStamp;
    const dy = e.clientY - d.y0, rask = Math.abs(d.fart) > .5, opp = d.fart < 0;
    const etter = function (ms, fn) { setTimeout(fn, reduceMotion ? 0 : ms); };
    if (d.hva === 'kort') {
      // der arket står nå, så det glir derfra til den nye stillingen
      const naa = bunn.getBoundingClientRect().top;
      if (kortLavt) { if (dy < -40 || (rask && opp)) kortLavt = false; }
      else if (dy > 60 || (rask && !opp)) kortLavt = true;
      else if (dy < -50 || (rask && opp)) apneDetalj(activeId);
      bunn.style.transform = '';
      tegnBunnHode();
      bunn.style.transform = 'translateY(' + (naa - bunn.getBoundingClientRect().top) + 'px)';
      void bunn.offsetWidth;
      document.body.classList.remove('ark-drar');
      bunn.style.transform = '';
      etter(280, function () { etterKortet(function () { if (activeId) holdPunktFritt(activeId); }); });
    } else if (d.hva === 'side') {
      document.body.classList.remove('ark-drar');
      side.style.transform = '';
      if (dy > 110 || (rask && !opp)) lukkDetalj();
    } else {
      const y = listeEl.getBoundingClientRect().top;
      const stopp = { hoy: hoyTopp(), midt: midtTopp(), lav: d.lav };
      let til = STILLINGER.reduce(function (a, b) { return Math.abs(stopp[b] - y) < Math.abs(stopp[a] - y) ? b : a; });
      if (rask) til = STILLINGER[Math.max(0, Math.min(2, STILLINGER.indexOf(d.fra) + (opp ? 1 : -1)))];
      document.body.classList.remove('ark-drar');
      if (til === 'lav') {
        listeEl.style.top = d.lav + 'px';
        etter(260, function () { listeEl.style.top = ''; settVisning('kart'); });
      } else {
        listeEl.style.top = '';
        settVisning('liste', til === 'midt');
        etterKortet();
      }
    }
  }
  window.addEventListener('pointerup', slipp);
  window.addEventListener('pointercancel', slipp);
  // et drag skal ikke også bli et trykk på knappen som lå under fingeren
  [bunn, listeEl, side].forEach(function (x) {
    x.addEventListener('click', function (e) { if (e.timeStamp - sisteDrag < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  });

  el('merLukk').addEventListener('click', lukkMer);
  el('mer').addEventListener('click', function (e) {
    if (e.target === el('mer')) { lukkMer(); return; }
    const b = e.target.closest('[data-mer]');
    if (!b) return;
    lukkMer();
    el('faneMer').focus({ preventScroll: true });
    openInfo(b.dataset.mer);
  });

  document.addEventListener('keydown', function (e) {
    const d = el('detalj'), m = el('mer');
    if (!d.hidden && !el('infoScrim').classList.contains('over-side')) { if (e.key === 'Escape') { e.preventDefault(); lukkDetalj(); } else fangTab(e, d); return; }
    if (!m.hidden) { if (e.key === 'Escape') { e.preventDefault(); lukkMer(); } else fangTab(e, m); return; }
    if (e.key === 'Escape' && erMobil() && activeId) setActive(null);
  });

  oppdaterVisning();
}

// Kartet følger filteret
function foelgFilter() {
  const f = currentFilters();
  const treff = HALAL_SPOTS.filter(function (s) { return passes(s, f) && layerOn[s.halalStatus]; });
  if (!treff.length || treff.length === HALAL_SPOTS.length) return;
  const bb = map.getBounds();
  const synlige = treff.filter(function (s) { return bb.contains([s.lat, s.lng]); }).length;
  if (synlige >= Math.ceil(treff.length / 2)) return;
  const o = trygtOmrade();
  map.fitBounds(L.latLngBounds(treff.map(function (s) { return [s.lat, s.lng]; })), {
    paddingTopLeft: [o.venstre + 16, o.topp + 16],
    paddingBottomRight: [window.innerWidth - o.hoyre + 16, window.innerHeight - o.bunn + 16],
    maxZoom: 15,
    animate: !reduceMotion
  });
  track('kart_fulgte_filter', { treff: treff.length });
}

// Aktive filtre
const FILTERFELT = ['fBydel', 'fCuisine', 'fPrice', 'fAlkohol', 'fIftar'];


// Kjeder
const kjedeApen = {};

function grupperKjeder(items, nokkel) {
  const ut = [], sett = {};
  items.forEach(function (s) {
    if (!s.chain) { ut.push({ type: 'sted', sted: s }); return; }
    const k = nokkel ? nokkel(s) : s.chain;
    if (sett[k]) { sett[k].filialer.push(s); return; }
    const g = { type: 'kjede', navn: s.chain, filialer: [s] };
    sett[k] = g;
    ut.push(g);
  });
  return ut.map(function (x) {
    return (x.type === 'kjede' && x.filialer.length === 1)
      ? { type: 'sted', sted: x.filialer[0] } : x;
  });
}

function vises(s) { return passes(s, currentFilters()) && layerOn[s.halalStatus]; }
function setActive(id, fromList) {
  const forrige = activeId && byId(activeId);
  if (forrige && markers[forrige.id]) {
    const m = markers[forrige.id];
    m.setIcon(makeIcon(forrige.halalStatus, false, forrige.name));
    m.setZIndexOffset(0);
    if (forrige.id !== id) { map.removeLayer(m); if (vises(forrige)) klynge.addLayer(m); }
  }
  activeId = id;
  if (id) {
    kortLavt = false;                                   // et nytt valgt sted kommer alltid opp som kort, i midtstilling
    if (listeHalv && erMobil() && !fromList) settVisning('kart');
  }
  if (id && markers[id] && byId(id)) { klynge.removeLayer(markers[id]); markers[id].addTo(map); }
  planleggHindre();
  if (id) {
    const s = byId(id);
    if (!s) return;
    track('restaurant_klikk', { navn: s.name, bydel: s.bydel, status: s.halalStatus });
    markers[id].setIcon(makeIcon(s.halalStatus, true, s.name));
    markers[id].setZIndexOffset(1000);
    if (location.hash !== '#' + id) history.replaceState(history.state, '', '#' + encodeURIComponent(id));
    if (fromList) {
      if (erMobil()) settVisning('kart');
      let apnet = false;
      const naar = function () {
        if (apnet) return; apnet = true;
        visPopup(id, erMobil() ? function () { etterKortet(function () { holdPunktFritt(id); }); } : null);
      };
      map.once('moveend', naar);
      goTo(s.lat, s.lng, 15);
      setTimeout(naar, 900); // ingen moveend hvis kartet allerede står der
    }
  } else if (location.hash && !(history.state && history.state.detalj)) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  tegnValgt();
  if (!erMobil()) {
    const fraListe = el('pcListe').contains(document.activeElement);
    tegnPcListe(); rullTilValgt();
    const k = document.querySelector('#pcListeInnhold .pc-valgt');
    if (fraListe && k) k.focus({ preventScroll: true });
  }
}

// Plassering av kortet
function trygtOmrade() {
  const W = window.innerWidth, H = window.innerHeight;
  if (erMobil()) {
    const t = el('toppfelt');
    // over bunnarket og fargeforklaringen
    return { venstre: 10, hoyre: W - 10, topp: (t ? t.getBoundingClientRect().bottom : 0) + 10,
             bunn: H - bunnTopp() - 90 };
  }
  // regnet fra kartkortets hjørne: zoom øverst til høyre, Nærmest nede til venstre
  return { venstre: 0, hoyre: W - 60, topp: 20, bunn: H - 80 };
}
function visPopup(id, ferdig) {
  const m = markers[id];
  if (!m) return;
  const apne = ferdig || function () {};
  if (m.getElement() || !klynge.hasLayer(m)) { apne(); return; }

  const forsok = function (igjen) {
    if (m.getElement()) { apne(); return; }
    const forelder = klynge.getVisibleParent(m);
    if (!forelder) {
      if (igjen <= 0) { apne(); return; }
      map.setView(m.getLatLng(), Math.max(map.getZoom(), 15));
      setTimeout(function () { forsok(igjen - 1); }, 340);
      return;
    }
    if (forelder === m) { apne(); return; }
    if (igjen > 0 && map.getZoom() < map.getMaxZoom()) {
      const mal = forelder.getChildCount() <= 10
        ? map.getMaxZoom() : Math.min(map.getZoom() + 2, map.getMaxZoom());
      map.setView(m.getLatLng(), mal);
      setTimeout(function () { forsok(igjen - 1); }, 340);
      return;
    }
    if (forelder.spiderfy) { forelder.spiderfy(); setTimeout(apne, 300); }
    else apne();
  };
  forsok(4);
}

// Lenker rett til en infoside: halalkartet.no/#personvern åpner Personvern, og #kontakt åpner Kontakt oss.
// De engelske navnene bytter også til engelsk. Med -app bak vises teksten slik den står i appen,
// og det er den adressen App Store peker på.
const INFOLENKER = {
  'personvern': ['personvern'], 'vilkar': ['vilkar'], 'faq': ['faq'], 'om': ['om'], 'kontakt': ['kontakt'], 'tips': ['tips'],
  'privacy': ['personvern', 'en'], 'terms': ['vilkar', 'en'], 'about': ['om', 'en'], 'contact': ['kontakt', 'en'],
  'personvern-app': ['personvern', '', true], 'privacy-app': ['personvern', 'en', true],
  'eier': ['eier'], 'erdueier': ['eier'], 'owner': ['eier', 'en'],
  'ramadan': ['ramadan'], 'ramadan-skjema': ['ramadan']
};
// Eiersiden står ikke i menyene. Eiere får lenken halalkartet.no/#erdueier på e-post, og #eier/gazakjokken
// (eller #erdueier/gazakjokken) åpner den med stedet valgt. I appen finnes ikke eiersiden.
function infolenke(id) {
  id = String(id || '').split('/')[0];
  return Object.prototype.hasOwnProperty.call(INFOLENKER, id) ? INFOLENKER[id] : null;
}
function applyHash() {
  let id = '';
  try { id = decodeURIComponent((location.hash || '').replace(/^#/, '')); } catch (e) { return false; }
  if (id && byId(id)) { setActive(id, true); return true; }
  const side = infolenke(id);
  if (side) {
    if (side[1] === 'en' && sprak !== 'en') byttSprak();
    if (side[0] === 'eier') { if (APP) return false; apneEier(id.split('/')[1] || ''); return true; }
    // Ramadan-skjemaet er for eiere og finnes bare på nettsiden, som eiersiden
    if (side[0] === 'ramadan') { if (APP || !ramadanSkjemaApent()) return false; apneRamadan(id.split('/')[1] || ''); return true; }
    openInfo(side[0], side[2] === true);
    return true;
  }
  return false;
}

// Utvalgte steder: ett sted om gangen i en boks. Man sveiper sidelengs til neste, eller trykker på prikkene under.
function tegnUtvalgte() {
  const list = el('utvalgtListe');
  if (!list) return;
  const steder = currentHighlights();
  list.innerHTML =
    '<div class="utv-bane" id="utvBane" tabindex="0" role="group" aria-label="' + T('Utvalgte steder') + '">' +
    steder.map(function (s, i) {
      return '<article class="utv-kort" aria-label="' + esc(s.name + ', ' + T('{i} av {n}', { i: i + 1, n: steder.length })) + '">' +
        '<header class="utv-topp">' + stempel('utv' + i) +
          '<h3>' + esc(s.name).replace(/\//g, '/<wbr>') + '</h3>' +
          '<p class="utv-meta">' + metaTekst(s) + '</p>' +
        '</header>' +
        '<div class="utv-kropp">' +
          (s.description ? '<p class="utv-om">' + esc(T(s.description)) + '</p>' : '') +
          (s.address ? '<p class="utv-adr">' + esc(s.address) + '</p>' : '') +
          '<div class="utv-knapper">' +
            '<a class="knapp primar" href="' + esc(ruteUrl(s)) + '" target="_blank" rel="noopener" data-act="rute" data-id="' + esc(s.id) + '">' + T('Veibeskrivelse') + '</a>' +
            '<button type="button" class="knapp" data-utvalgt="' + esc(s.id) + '">' + T('Vis på kartet') + '</button>' +
          '</div>' +
        '</div></article>';
    }).join('') + '</div>' +
    '<div class="utv-prikker">' + steder.map(function (s, i) {
      return '<button type="button" data-utv="' + i + '" aria-label="' + esc(T('{i} av {n}', { i: i + 1, n: steder.length })) + '"' + (i ? '' : ' aria-current="true"') + '></button>';
    }).join('') + '</div>';
  el('utvalgtSub').textContent = T('Mat det er verdt å ta turen for. Sveip deg gjennom og finn ditt neste favorittmåltid.');
  // prikkene følger boksen som står fremme
  const bane = el('utvBane'), prikker = list.querySelectorAll('.utv-prikker button');
  let vent = 0;
  bane.addEventListener('scroll', function () {
    cancelAnimationFrame(vent);
    vent = requestAnimationFrame(function () {
      const midt = bane.scrollLeft + bane.clientWidth / 2;
      let naa = 0;
      Array.prototype.forEach.call(bane.children, function (k, i) { if (k.offsetLeft <= midt) naa = i; });
      prikker.forEach(function (p, i) { if (i === naa) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
    });
  }, { passive: true });
  list.querySelector('.utv-prikker').addEventListener('click', function (e) {
    const p = e.target.closest('[data-utv]');
    if (p) bane.children[+p.dataset.utv].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  });
}

// Deling
function wirePopupActions() {
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-act]');
    if (!b) return;
    const s = byId(b.dataset.id);
    if (!s) return;
    if (b.dataset.act === 'del') { e.preventDefault(); shareSpot(s); }
    else if (b.dataset.act === 'rute') { if (velgRute(s)) e.preventDefault(); else track('veibeskrivelse', { navn: s.name, app: 'Google Maps' }); }
    else if (b.dataset.act === 'tider') track('apningstider', { navn: s.name });
  });
}
function shareSpot(s) {
  // appen deler en lenke til nettsiden, så den virker også for dem som ikke har appen
  // hvert sted har sin egen side, som lages av .github/scripts/lag-sider.py når nettsiden publiseres
  const url = (APP ? 'https://halalkartet.no' : location.origin) + '/' + encodeURIComponent(s.id) + '/';
  track('del_sted', { navn: s.name });
  if (APP) {
    APP.del({ title: s.name, text: s.name + ' – ' + T(STATUS[s.halalStatus].label), url: url }).catch(function () {});
    return;
  }
  if (navigator.share) {
    navigator.share({ title: s.name, text: s.name + ' – ' + T(STATUS[s.halalStatus].label), url: url })
      .catch(function () {});
    return;
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url)
      .then(function () { toast(T('Lenke kopiert')); }, function () { toast(T('Kunne ikke kopiere lenken')); });
  } else {
    toast(T('Kopier lenken fra adressefeltet'));
  }
}

let toastTimer = null;
// handling: det som skjer når man trykker på meldingen. Da blir den stående lenger.
// ms: hvor lenge beskjeden står. Uten den står en vanlig beskjed i 2,6 sekunder, og en man kan trykke på, i 6.
// ikon: et lite ikon foran teksten, for eksempel klokka når noe ikke er klart ennå.
function toast(msg, handling, ms, ikon) {
  let t = el('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  if (ikon) t.innerHTML = '<span class="toast-ikon">' + ikon + '</span>' + esc(msg); else t.textContent = msg;
  t.onclick = handling || null;
  t.classList.toggle('trykk', !!handling);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || (handling ? 6000 : 2600));
}

// Tastatur
function wireShortcuts() {
  document.addEventListener('keydown', function (e) {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if (e.key === '/') {
      e.preventDefault();
      el('search').focus();
    }
  });
}

// Nær meg
function haversine(la1, lo1, la2, lo2) {
  const R = 6371, toR = x => x * Math.PI / 180;
  const dLa = toR(la2 - la1), dLo = toR(lo2 - lo1);
  const a = Math.sin(dLa/2)**2 + Math.cos(toR(la1)) * Math.cos(toR(la2)) * Math.sin(dLo/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function dist(s) { return userLoc ? haversine(userLoc.lat, userLoc.lng, s.lat, s.lng) : 0; }
function fmtDist(km) { return km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km'; }
function wireNearMe() { el('nearme').addEventListener('click', locateUser); }
function locateUser() {
  const knapper = [el('nearme'), el('faneNaer'), el('pcNaer'), el('pcNaermest')].filter(Boolean);
  const laster = paa => knapper.forEach(k => k.classList.toggle('loading', paa));
  track('naer_meg');
  if (!APP && !navigator.geolocation) { toast(T('Nettleseren din støtter ikke posisjon.')); return; }
  // Vet kartet allerede hvor du er, flytter det seg dit med en gang, og posisjonen friskes opp i bakgrunnen.
  // Ellers snurrer knappen til telefonen har svart.
  const kjent = !!userLoc && Date.now() - posisjonTid < POSISJON_FERSK;
  if (kjent) goTo(userLoc.lat, userLoc.lng, 14.5); else laster(true);
  // svarer man aldri på spørsmålet om posisjon, skal knappen ikke bli stående låst
  const slipp = setTimeout(() => laster(false), 15000);
  const utenfor = () => !map.getBounds().contains([userLoc.lat, userLoc.lng]);
  const funnet = pos => {
    clearTimeout(slipp);
    // knappen slippes først, så den aldri blir stående låst om noe under skulle gå galt
    laster(false);
    visPosisjon(pos);
    if (!kjent) goTo(userLoc.lat, userLoc.lng, 14.5);
    else if (utenfor()) goTo(userLoc.lat, userLoc.lng, map.getZoom());
    if (el('fSort') && !el('fSort').value) {
      el('fSort').value = 'avstand';
      pcGruppe = false; el('pcSort').value = '';
    }
    render();
  };
  // Appen svarer først raskt og så nøyaktigere. Da flyttes prikken, og kartet bare hvis prikken havnet utenfor bildet.
  const finere = pos => {
    visPosisjon(pos);
    if (utenfor()) goTo(userLoc.lat, userLoc.lng, map.getZoom());
    render();
  };
  const ikkeFunnet = feil => {
    clearTimeout(slipp);
    laster(false);
    // kartet står allerede på posisjonen fra i sted. Da sier vi bare fra hvis appen har mistet lov til å bruke posisjon.
    if (kjent && !(feil && (feil.grunn === 'nektet' || feil.grunn === 'av' || feil.code === 1))) return;
    track('naer_meg_avslag');
    if (el('fSort') && el('fSort').value === 'avstand') {
      el('fSort').value = '';
      pcGruppe = true; el('pcSort').value = 'bydel';
    }
    // appen vet hvorfor det ikke gikk, og kan sende deg rett til Innstillinger
    const grunn = APP && feil ? feil.grunn : null;
    if (grunn === 'nektet') toast(T('Halalkartet har ikke tilgang til posisjonen din. Trykk her for å åpne Innstillinger.'), APP.innstillinger);
    else if (grunn === 'av') toast(T(APP.plattform === 'android' ? 'Posisjon er slått av på telefonen. Slå den på i Innstillinger for å se steder nær deg.'
      : 'Stedstjenester er slått av på telefonen. Slå dem på i Innstillinger for å se steder nær deg.'));
    else if (APP) toast(T('Fant ikke posisjonen din akkurat nå. Prøv igjen om litt.'));
    else toast(T('Fant ikke posisjonen din. Sjekk at nettleseren har tilgang til posisjon.'));
  };
  // i appen spør telefonen selv om lov første gang, med appens egen forklaring
  if (APP) APP.posisjon(finere).then(funnet, ikkeFunnet);
  else navigator.geolocation.getCurrentPosition(funnet, ikkeFunnet, { enableHighAccuracy: true, timeout: 10000 });
}
// Setter den blå prikken der du står. Pila på knappen fylles, så det synes at kartet vet hvor du er.
function visPosisjon(pos) {
  userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  posisjonTid = Date.now();
  if (userMarker) map.removeLayer(userMarker);
  userMarker = L.marker([userLoc.lat, userLoc.lng], {
    icon: L.divIcon({ className: '', html: '<div class="userloc"></div>', iconSize: [16,16], iconAnchor: [8,8] }),
    zIndexOffset: 1000
  }).addTo(map);
  el('nearme').classList.add('aktiv');
  if (el('faneNaer')) el('faneNaer').classList.add('aktiv');
}

// Infovinduet
function wireInfo() {
  document.querySelectorAll('.info-tab').forEach(t =>
    t.addEventListener('click', () => showInfo(t.dataset.tab)));
  el('infoClose').addEventListener('click', closeInfo);
  el('infoScrim').addEventListener('click', e => { if (e.target === el('infoScrim')) closeInfo(); });
  // Esc med spørsmålsboblen over stedssiden: lukk bare boblen, ikke stedssiden under
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && el('infoScrim').classList.contains('over-side')) { e.stopPropagation(); closeInfo(); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeInfo(); return; }
    if (e.key === 'Tab') trapFocus(e);
  });
}
function openInfo(section, appTekst) {
  // Støtt oss er tatt ut av appen inntil videre
  if (APP && section === 'stott') return;
  if (!UTVALGTE_PA && section === 'utvalgte') return;
  // på nettsiden vises appens utgave av teksten bare når lenken ber om det
  document.documentElement.classList.toggle('app-tekst', appTekst === true);
  lastFocus = document.activeElement;
  track('apnet_side', { side: section });
  if (!el('tipsOk').hidden) nyttTips();
  if (!el('eierOk').hidden) nyEier();
  if (!el('ramadanOk').hidden) nyRamadan();
  el('kontaktOk').hidden = true;
  el('infoScrim').classList.add('open');
  showInfo(section);
  el('infoClose').focus();
}
function closeInfo() {
  const scrim = el('infoScrim');
  if (!scrim.classList.contains('open')) return;
  scrim.classList.remove('open', 'over-side');
  document.documentElement.classList.remove('app-tekst');
  // kom man hit med en lenke til infosiden, ryddes den bort fra adressen når vinduet lukkes
  let hash = '';
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  if (infolenke(hash)) history.replaceState(history.state, '', location.pathname + location.search);
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  lastFocus = null;
}
function showInfo(section) {
  const feil = section === 'feil';
  if (feil) section = 'kontakt';
  if (el('kontaktTittel')) {
    el('kontaktTittel').textContent = T(feil ? 'Si ifra om feil' : 'Kontakt oss');
    el('kontaktIntro').textContent = T(feil
      ? 'Ser du noe som er feil på et sted? Skriv hvilket sted det gjelder og hva som er feil, så sjekker vi det.'
      : 'Har du et tips om et sted, funnet en feil, eller vil du bare si hva du synes, så hører vi gjerne fra deg. Fyll ut skjemaet under.');
    el('kontaktTittel').dataset.feil = feil ? 'ja' : 'nei';
  }
  if (section === 'stott') tegnStott();
  if (section === 'eier') tegnEier();
  if (section === 'ramadan') tegnRamadanSteder();
  if (section === 'utvalgte') tegnUtvalgte();
  document.querySelectorAll('.info-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === section));
  document.querySelectorAll('.info-section').forEach(x => x.classList.toggle('active', x.dataset.section === section));
  el('infoBody').scrollTop = 0;
  if (section === 'utvalgte') requestAnimationFrame(tilpassUtvNavn);
}
// Utvalgte steder: navnet krymper til det lengste ordet får plass ved siden av stempelet (31 px ned til 22 px)
function tilpassUtvNavn() {
  document.querySelectorAll('.utv-topp h3').forEach(function (h3) {
    h3.style.fontSize = '';
    if (!h3.clientWidth) return;
    // målt uten orddeling, så navnet krymper før et ord deles
    h3.style.overflowWrap = 'normal'; h3.style.webkitHyphens = h3.style.hyphens = 'manual';
    let fs = parseFloat(getComputedStyle(h3).fontSize);
    while (h3.scrollWidth > h3.clientWidth + 1 && fs > 22) { fs -= 1; h3.style.fontSize = fs + 'px'; }
    // Ord deles bare når et ord fortsatt er for langt i minste skrift. Ellers står delingen av, slik den gjør under målingen:
    // da deler ikke nettleseren ord som har plass, og et ord som er en brøkdel av et punkt for bredt, blir ikke brutt.
    if (h3.scrollWidth > h3.clientWidth + 1) h3.style.overflowWrap = h3.style.webkitHyphens = h3.style.hyphens = '';
  });
}
window.addEventListener('resize', function () { if (document.querySelector('.utv-topp h3')) tilpassUtvNavn(); });
function trapFocus(e) {
  const scrim = el('infoScrim');
  if (!scrim.classList.contains('open')) return;
  const f = [...scrim.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter(x => !x.disabled && x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// Skjemaer
const SKJEMA_ENDEPUNKT = 'https://formspree.io/f/meaeqdlj';
const SKJEMA_EPOST = '';

// Støtt Halalkartet: lim inn betalingslenken fra Vipps her. Står den tom, er Gi-knappen avslått og sier fra.
const VIPPS_LENKE = '';
let stottBelop = 50;
const HJERTE_GI = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13s-4.5-2.7-4.5-6A2.6 2.6 0 0112 5.6 2.6 2.6 0 0116.5 7c0 3.3-4.5 6-4.5 6z"/><path d="M4 15c2 0 3 1.5 5 1.5h4a1.5 1.5 0 010 3H8M4 21h10l6-4"/></svg>';
function tegnStott() {
  document.querySelectorAll('.stott-belop [data-belop]').forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.belop === stottBelop)); });
  const gi = el('stottGi');
  if (!gi) return;
  gi.innerHTML = HJERTE_GI + '<span>' + esc(T('Gi {b} kr med Vipps', { b: stottBelop })) + '</span>';
  gi.disabled = !VIPPS_LENKE;
  el('stottSnart').hidden = !!VIPPS_LENKE;
}
function wireStott() {
  document.querySelectorAll('.stott-belop [data-belop]').forEach(function (b) {
    b.addEventListener('click', function () { stottBelop = +b.dataset.belop; tegnStott(); });
  });
  el('stottGi').addEventListener('click', function () {
    if (!VIPPS_LENKE) return;
    track('stott', { belop: stottBelop });
    window.open(VIPPS_LENKE, '_blank', 'noopener');
  });
  tegnStott();
}

function skjemaVirker() { return !!(SKJEMA_ENDEPUNKT || SKJEMA_EPOST); }

function merkSkjemaUtenMottak() {
  if (skjemaVirker()) return;
  console.warn('[Halalkartet] Verken SKJEMA_ENDEPUNKT eller SKJEMA_EPOST er satt. ' +
    'GitHub Pages tar ikke imot skjemaposter, så tips- og kontaktskjemaet er avslått.');
  [['tipsForm', 'tipsSend'], ['kontaktForm', null]].forEach(function (par) {
    const f = el(par[0]);
    if (!f) return;
    const knapp = par[1] ? el(par[1]) : f.querySelector('.kf-send');
    if (knapp) { knapp.disabled = true; knapp.title = 'Innsending er ikke koblet til ennå'; }
    const note = document.createElement('p');
    note.className = 'kf-err skjema-av';
    note.hidden = false;
    note.textContent = 'Innsending er ikke koblet til ennå, så dette skjemaet kan ' +
      'dessverre ikke tas imot akkurat nå. Vi sier fra her når det er på plass.';
    f.parentNode.insertBefore(note, f);
  });
}

function sendSkjema(f, btn, onOk) {
  if (!skjemaVirker()) { toast('Innsending er ikke koblet til ennå.'); return; }

  if (!SKJEMA_ENDEPUNKT) {
    const d = new FormData(f);
    const linjer = [];
    d.forEach(function (v, k) { if (k.charAt(0) !== '_' && k !== 'form-name' && v) linjer.push(k + ': ' + v); });
    location.href = 'mailto:' + SKJEMA_EPOST +
      '?subject=' + encodeURIComponent('Halalkartet – ' + (f.name || 'skjema')) +
      '&body=' + encodeURIComponent(linjer.join('\n'));
    onOk();
    return;
  }

  const opprinnelig = btn.textContent;
  const data = new FormData(f);
  const kontakt = String(data.get('kontakt') || '').trim();
  // da kan vi svare rett fra e-posten
  if (kontakt.indexOf('@') > 0) data.set('_replyto', kontakt);
  if (APP) data.set('sendt fra', APP.plattform === 'android' ? 'Android-appen' : 'iPhone-appen');
  const body = new URLSearchParams(data).toString();
  btn.disabled = true; btn.textContent = T('Sender');
  fetch(SKJEMA_ENDEPUNKT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
    body: body
  })
    .then(function (r) {
      if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      f.reset();
      onOk();
    })
    .catch(function (e) {
      const utenMottak = e && (e.status === 404 || e.status === 405 || e.status === 501);
      if (utenMottak) {
        console.error('[Halalkartet] Skjemaet ble avvist med HTTP ' + e.status +
          '. Endepunktet ' + SKJEMA_ENDEPUNKT + ' tar ikke imot skjemaposter. ' +
          'Innsendingen er tapt.');
        toast(T('Vi får dessverre ikke tatt imot skjemaer akkurat nå. Teksten din står igjen.'));
      } else {
        console.error('[Halalkartet] Innsending feilet. Er endepunktets domene lagt ' +
          'til i både connect-src og form-action i CSP-en?', e);
        toast(T('Beklager, noe gikk galt. Prøv igjen om litt.'));
      }
    })
    .then(function () { btn.disabled = false; btn.textContent = opprinnelig; });
}

// Eiersiden: merkene forklart og skjemaet der stedet bekrefter statusen og sender logoen
function tegnEier() {
  const merker = el('eierMerker');
  if (merker) merker.innerHTML = [
    ['verifisert', 'Verifisert halal.', 'Stedet har bekreftet at all maten er halal.'],
    ['delvis', 'Delvis halal.', 'Deler av menyen er halal. Stedssiden sier hva som gjelder.'],
    // «Her står alle stedene i dag» stemmer bare så lenge ingen steder er bekreftet
    ['uavklart', 'Uavklart.', antallBekreftet() ? 'Statusen er ikke bekreftet ennå.' : 'Statusen er ikke bekreftet ennå. Her står alle stedene i dag.']
  ].map(function (m) { return '<li>' + skjold({ halalStatus: m[0] }) + '<span><b>' + T(m[1]) + '</b> ' + T(m[2]) + '</span></li>'; }).join('');
  if (!el('eierOk').hidden) return;
  // etter et språkbytte følger «står ikke på kartet» språket, og boksen viser fortsatt navnet på fila som er valgt
  if (el('eierSted').value === 'nytt') el('eierStedSok').value = T('Stedet står ikke på kartet (annet)');
  visEierFil();
  oppdaterEierFelt();
}
// Tar fram eierskjemaet igjen etter en sendt bekreftelse, så en eier med flere steder kan bekrefte det neste.
// reset() tømmer ikke det skjulte feltet med stedet, så det tømmes her.
function nyEier() {
  el('eierOk').hidden = true;
  el('eierOkLogo').hidden = true;
  el('eierForm').hidden = false;
  el('eierSend').hidden = false;
  el('eierSted').value = '';
  el('eierStedSok').value = '';
  oppdaterEierFelt();
}
function apneEier(id) {
  openInfo('eier');
  if (id && byId(id)) velgEierSted(id);
}
// Søket etter stedet: man skriver «gaz», og «Gazakjøkken (Sentrum)» kommer straks. Piltaster, Enter og Esc virker.
const stedTekst = s => s.name + ' (' + s.bydel + ')';
function velgEierSted(id) {
  const s = id === 'nytt' ? null : byId(id);
  el('eierSted').value = id;
  el('eierStedSok').value = s ? stedTekst(s) : T('Stedet står ikke på kartet (annet)');
  el('eierStedSok').removeAttribute('aria-invalid');
  el('eierStedFeil').hidden = true;
  lukkEierTreff();
  oppdaterEierFelt();
  // står ikke stedet på kartet, skriver de hele navnet i feltet rett under
  if (id === 'nytt') el('eierForm').nytt_sted.focus();
}
function lukkEierTreff() {
  el('eierStedListe').hidden = true;
  el('eierStedSok').setAttribute('aria-expanded', 'false');
  el('eierStedSok').removeAttribute('aria-activedescendant');
}
function visEierTreff() {
  const sok = el('eierStedSok'), q = foldeTegn(sok.value.trim()), liste = el('eierStedListe');
  if (!q) { lukkEierTreff(); return; }
  const treff = HALAL_SPOTS.map(function (s) { const n = foldeTegn(s.name), i = n.indexOf(q); return { s: s, i: i, ord: i === 0 || /[\s-]/.test(n.charAt(i - 1)) }; })
    .filter(function (x) { return x.i >= 0; })
    .sort(function (a, b) { return (b.i === 0) - (a.i === 0) || b.ord - a.ord || a.s.name.localeCompare(b.s.name, 'nb'); })
    .slice(0, 8);
  liste.innerHTML = treff.map(function (x, n) {
    const navn = x.s.name;
    return '<li role="option" id="eierTreff' + n + '" data-id="' + esc(x.s.id) + '" aria-selected="false">' +
      '<span>' + esc(navn.slice(0, x.i)) + '<b>' + esc(navn.slice(x.i, x.i + q.length)) + '</b>' + esc(navn.slice(x.i + q.length)) + '</span> ' +
      '<small>(' + esc(x.s.bydel) + ')</small></li>';
  }).join('') + '<li role="option" id="eierTreffNytt" class="kf-treff-nytt" data-id="nytt" aria-selected="false">' + T('Stedet står ikke på kartet (annet)') + '</li>';
  liste.hidden = false;
  sok.setAttribute('aria-expanded', 'true');
}
function flyttEierTreff(steg) {
  const valg = Array.from(el('eierStedListe').querySelectorAll('[role="option"]'));
  if (!valg.length) return;
  let i = valg.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; });
  i = (i + steg + valg.length) % valg.length;
  valg.forEach(function (o, n) { o.setAttribute('aria-selected', String(n === i)); });
  el('eierStedSok').setAttribute('aria-activedescendant', valg[i].id);
  valg[i].scrollIntoView({ block: 'nearest' });
}
// Feltene som bare trengs for noen svar: navn og adresse når stedet ikke står på kartet, og hva som ikke er halal
function oppdaterEierFelt() {
  const f = el('eierForm');
  if (!f) return;
  const nytt = f.sted.value === 'nytt';
  el('eierNytt').hidden = !nytt;
  f.nytt_sted.required = nytt;
  const status = f.querySelector('input[name="status"]:checked');
  el('eierDelvis').hidden = !(status && status.value === 'Deler av menyen er halal');
}
// Logoen: bare PNG eller SVG, høyst 5 MB. Navnet på fila står i boksen når den er valgt.
const LOGO_MAKS = 5 * 1024 * 1024;
function visEierFil(feil) {
  const inn = el('eierLogo'), fil = inn && inn.files && inn.files[0];
  el('eierFilTekst').textContent = fil ? fil.name : T('Velg en PNG- eller SVG-fil');
  inn.closest('.kf-fil-boks').classList.toggle('valgt', !!fil);
  el('eierFilFjern').hidden = !fil;
  el('eierFilFeil').hidden = !feil;
  el('eierFilFeil').textContent = feil || '';
}
function sjekkEierFil() {
  const inn = el('eierLogo'), fil = inn.files && inn.files[0];
  if (!fil) { visEierFil(); return; }
  const riktig = /\.(png|svg)$/i.test(fil.name) && (!fil.type || fil.type === 'image/png' || fil.type === 'image/svg+xml');
  const feil = !riktig ? T('Fila må være PNG eller SVG.') : fil.size > LOGO_MAKS ? T('Fila er større enn 5 MB.') : '';
  if (feil) inn.value = '';
  visEierFil(feil);
}
// Uten logo går skjemaet som vanlig tekst. Filfeltet slås av mens svaret pakkes, så det ikke kommer med som tom tekst.
function utenFil(send) { const inn = el('eierLogo'); inn.value = ''; inn.disabled = true; try { send(); } finally { inn.disabled = false; } }
// Med en logo sendes skjemaet som multipart. Formspree tar bare imot filer på betalte planer.
// Avvises det, sendes svaret på nytt uten fila, og stedet blir bedt om å sende logoen på e-post.
function sendEier(f, btn, onOk) {
  const fil = el('eierLogo').files && el('eierLogo').files[0];
  if (!fil || !SKJEMA_ENDEPUNKT) { utenFil(function () { sendSkjema(f, btn, onOk); }); return; }
  const data = new FormData(f);
  const kontakt = String(data.get('kontakt') || '').trim();
  if (kontakt.indexOf('@') > 0) data.set('_replyto', kontakt);
  if (APP) data.set('sendt fra', APP.plattform === 'android' ? 'Android-appen' : 'iPhone-appen');
  const opprinnelig = btn.textContent;
  btn.disabled = true; btn.textContent = T('Sender');
  fetch(SKJEMA_ENDEPUNKT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: data })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      btn.disabled = false; btn.textContent = opprinnelig;
      f.reset(); visEierFil(); onOk(false);
    })
    .catch(function (e) {
      console.warn('[Halalkartet] Logoen ble ikke tatt imot, sender svaret uten fila.', e);
      btn.disabled = false; btn.textContent = opprinnelig;
      el('eierLogo').value = ''; visEierFil();
      utenFil(function () { sendSkjema(f, btn, function () { onOk(true); }); });
    });
}
function wireEierForm() {
  const f = el('eierForm');
  if (!f) return;
  const sok = el('eierStedSok'), liste = el('eierStedListe');
  sok.addEventListener('input', function () { el('eierSted').value = ''; oppdaterEierFelt(); visEierTreff(); });
  sok.addEventListener('focus', function () { if (!el('eierSted').value) visEierTreff(); });
  sok.addEventListener('blur', function () { setTimeout(lukkEierTreff, 150); });
  sok.addEventListener('keydown', function (e) {
    const apen = !liste.hidden;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!apen) visEierTreff(); flyttEierTreff(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (apen) flyttEierTreff(-1); }
    else if (e.key === 'Enter' && apen) {
      const valgt = liste.querySelector('[aria-selected="true"]') || (liste.children.length === 2 ? liste.firstElementChild : null);
      if (valgt) { e.preventDefault(); velgEierSted(valgt.dataset.id); }
    }
    else if (e.key === 'Escape' && apen) { e.preventDefault(); e.stopPropagation(); lukkEierTreff(); }
  });
  liste.addEventListener('mousedown', function (e) { e.preventDefault(); });
  liste.addEventListener('click', function (e) { const o = e.target.closest('[role="option"]'); if (o) velgEierSted(o.dataset.id); });
  f.addEventListener('change', oppdaterEierFelt);
  el('eierLogo').addEventListener('change', sjekkEierFil);
  el('eierFilFjern').addEventListener('click', function () { el('eierLogo').value = ''; visEierFil(); el('eierLogo').focus(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.sted.value) {
      sok.setAttribute('aria-invalid', 'true');
      el('eierStedFeil').hidden = false;
      sok.focus();
      return;
    }
    f.sted_navn.value = f.sted.value === 'nytt' ? f.nytt_sted.value : sok.value;
    sendEier(f, el('eierSend'), function (utenLogo) {
      track('eier_sendt', { logo: utenLogo ? 'nei' : 'ja' });
      f.hidden = true;
      el('eierSend').hidden = true;
      el('eierOk').hidden = false;
      el('eierOkLogo').hidden = !utenLogo;
      el('eierOk').focus();
    });
  });
}

// Ramadan-skjemaet (halalkartet.no/#ramadan). Eiere får lenken på e-post, og #ramadan/gazakjokken fyller inn stedet.
// Stedet er et vanlig tekstfelt med stedene på kartet som forslag, så et nytt sted kan også skrives inn.
function tegnRamadanSteder() {
  const liste = el('ramadanSteder');
  if (!liste || liste.children.length) return;
  liste.innerHTML = HALAL_SPOTS.slice().sort(function (x, y) { return x.name.localeCompare(y.name, 'nb'); })
    .map(function (s) { return '<option value="' + esc(stedTekst(s)) + '"></option>'; }).join('');
}
function apneRamadan(id) {
  if (APP || !ramadanSkjemaApent()) return;
  openInfo('ramadan');
  const s = id ? byId(id) : null;
  if (s && el('ramadanForm').sted && !el('ramadanForm').sted.value) el('ramadanForm').sted.value = stedTekst(s);
}
function nyRamadan() {
  el('ramadanOk').hidden = true;
  el('ramadanForm').hidden = false;
  el('ramadanSend').hidden = false;
}
function wireRamadanForm() {
  const f = el('ramadanForm');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    sendSkjema(f, el('ramadanSend'), function () {
      track('ramadan_sendt');
      f.hidden = true;
      el('ramadanSend').hidden = true;
      el('ramadanOk').hidden = false;
      el('ramadanOk').focus();
    });
  });
}

// Tipsskjema
function wireTipsForm() {
  const f = el('tipsForm');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    sendSkjema(f, el('tipsSend'), function () {
      track('tips_sendt');
      el('tipsForm').hidden = true;
      el('tipsSend').hidden = true;
      el('tipsOk').hidden = false;
      el('tipsNy').hidden = false;
    });
  });
  el('tipsNy').addEventListener('click', function () {
    nyttTips();
    f.querySelector('input[name="restaurant"]').focus();
  });
}
// Tar fram tipsskjemaet igjen etter et sendt tips
function nyttTips() {
  el('tipsOk').hidden = true;
  el('tipsNy').hidden = true;
  el('tipsForm').hidden = false;
  el('tipsSend').hidden = false;
}

// Kontaktskjema
function wireContactForm() {
  const f = document.getElementById('kontaktForm');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    const kEl = el('kfKontakt');
    const errEl = el('kfKontaktErr');
    if (errEl) errEl.hidden = true;
    if (kEl && kEl.value.trim()) {
      const v = kEl.value.trim();
      const emailOk = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/.test(v);
      const phoneOk = /^[+()\d\s-]{6,}$/.test(v);
      const ok = v.indexOf('@') !== -1 ? emailOk : phoneOk;
      if (!ok) { if (errEl) errEl.hidden = false; kEl.focus(); return; }
    }
    sendSkjema(f, f.querySelector('.kf-send'), function () {
      track('kontakt_sendt');
      el('kontaktOk').hidden = false;
    });
  });
}

// PC: topplinje, filterlinje, liste og meny
let pcApen = null, pcGruppe = true, pcVisLagret = false, skuffFra = null;
const PC_VALG = [
  { del: 'kjokken', id: 'fCuisine', navn: 'Cuisine', alle: 'Alle' },
  { del: 'omrade', id: 'fBydel', navn: 'Område', alle: 'Alle områder' },
  { del: 'pris', id: 'fPrice', navn: 'Pris', alle: 'Alle priser' }
];
const PC_SORT = [['', 'Standard'], ['avstand', 'Nærmest'], ['navn', 'A–Å'], ['pris', 'Pris']];
const CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

function tegnPc() {
  if (erMobil() || !el('pcFilter') || !HALAL_SPOTS.length) return;
  tegnPcFilter();
  tegnPcListe();
  const n = lagrede().filter(byId).length, t = el('pcLagretTall');
  t.hidden = !n; t.textContent = n;
  el('pcLagret').setAttribute('aria-pressed', String(pcVisLagret));
}

function tegnPcFilter() {
  const boks = el('pcFilter');
  const f = currentFilters();
  const passer = HALAL_SPOTS.filter(function (s) { return passes(s, f); });
  const fokus = document.activeElement && boks.contains(document.activeElement)
    ? ['status', 'valg', 'v', 'pc', 'pcsort'].map(function (a) { return document.activeElement.dataset[a]; }) : null;

  // to av/på-knapper: Kun verifisert og Uten alkohol, som på mobil
  const utenAlkohol = el('fAlkohol').value === 'uten';
  const status =
    '<button type="button" class="pc-valgknapp' + (trinnTomt(0) ? ' venter' : '') + '" data-pc="verifisert" aria-pressed="' + (strict === 0) + '"' + (trinnTomt(0) ? ' aria-disabled="true"' : '') + '>' + (trinnTomt(0) ? IKON.klokke : '') + '<span>' + T('Kun verifisert') + '</span></button>' +
    '<button type="button" class="pc-valgknapp" data-pc="alkohol" aria-pressed="' + utenAlkohol + '" aria-label="' + T('Uten kjent alkoholservering') + '"><span>' + T('Uten alkohol') + '</span></button>' +
    (erRamadan() ? '<button type="button" class="pc-valgknapp pc-iftar" data-pc="iftar" aria-pressed="' + (el('fIftar').value === 'ja') + '" aria-label="' + T('Har iftar-tilbud i Ramadan') + '">' + IKON.maane + '<span>' + T('Ramadan') + '</span></button>' : '');

  const sort = el('fSort').value;
  const sorter = PC_SORT.map(function ([v, navn]) {
    return '<button type="button" class="pc-sortknapp" data-pcsort="' + v + '" aria-pressed="' + (sort === v) + '">' + T(navn) + '</button>';
  }).join('');
  const treff = passer.filter(function (s) { return layerOn[s.halalStatus]; }).length;
  const valg = PC_VALG.map(function (v) {
    const x = el(v.id), satt = !!x.value;
    const tekst = satt ? (v.id === 'fPrice' ? '$'.repeat(+x.value) : v.id === 'fCuisine' ? T(x.value) : x.value) : T(v.navn);
    let meny = '';
    if (pcApen === v.del) {
      meny = '<div class="pc-nedtrekk" role="menu" aria-label="' + T(v.navn) + '">' + [...x.options].map(function (o) {
        const n = o.value ? passer.filter(function (s) {
          return v.id === 'fCuisine' ? s.cuisines.includes(o.value) : v.id === 'fBydel' ? s.bydel === o.value : String(s.price) === o.value;
        }).length : null;
        return '<button type="button" role="menuitemradio" aria-checked="' + (o.value === x.value) + '" data-pc="velg" data-valg="' + v.del + '" data-v="' + esc(o.value) + '">' +
          '<span>' + esc(o.value ? valgtTekst(x, o) : T(v.alle)) + '</span>' + (n !== null ? '<small>' + n + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    }
    return '<div class="pc-valg">' +
      '<button type="button" class="pc-valgknapp' + (satt ? ' satt' : '') + '" data-valg="' + v.del + '" aria-haspopup="menu" aria-expanded="' + (pcApen === v.del) + '">' +
      '<span>' + esc(tekst) + '</span>' + CHEV + '</button>' + meny + '</div>';
  }).join('');

  boks.innerHTML =
    '<div class="pc-statusgruppe" role="group" aria-label="' + T('Filtre') + '">' + status + '</div>' +
    '<span class="pc-skille" aria-hidden="true"></span>' +
    '<div class="pc-valggruppe">' + valg + '</div>' +
    '<span class="pc-skille" aria-hidden="true"></span>' +
    sprakknapp('pc-sprak', 'data-pc="sprak"') +
    '<span class="pc-skille pc-brudd" aria-hidden="true"></span>' +
    '<div class="pc-sortgruppe" role="group" aria-label="' + T('Sorter listen') + '"><span class="pc-sort-etikett" aria-hidden="true">' + T('Sorter') + '</span>' + sorter + '</div>' +
    '<p class="pc-treff" aria-live="polite"><b>' + treff + '</b> ' + (strict === 0 && !pcVisLagret && treff < HALAL_SPOTS.length && filterTekst() === ' · ' + T('kun verifisert')
      ? esc(T('av {n} steder som er', { n: HALAL_SPOTS.length })) + ' <em class="bunn-kun">' + esc(T('kun verifisert')) + '</em>'
      : (sprak === 'en' ? (treff === 1 ? 'result' : 'results') : 'treff')) + '</p>' +
    '<button type="button" class="pc-nullstill" data-pc="nullstill"' + (antallAktive() || f.q || f.sort || !pcGruppe || pcVisLagret || activeId ? '' : ' disabled') + '>' + T('Nullstill') + '</button>';

  if (fokus) {
    const [st, vg, v, pc, so] = fokus;
    let sel = st ? '[data-status="' + st + '"]' : pc ? '[data-pc="' + pc + '"]' : vg ? '.pc-valgknapp[data-valg="' + vg + '"]' : so !== undefined ? '[data-pcsort="' + so + '"]' : null;
    if (pc === 'velg') sel = '[data-pc="velg"][data-valg="' + vg + '"][data-v="' + CSS.escape(v || '') + '"]';
    const ny = sel && boks.querySelector(sel);
    if (ny) ny.focus({ preventScroll: true });
  }
}

function pcRad(s) {
  return '<button type="button" class="pc-rad" data-pcvelg="' + esc(s.id) + '">' +
    '<span class="pc-rad-tekst"><span class="pc-rad-navn">' + esc(s.name) + '</span>' +
    '<span class="pc-rad-meta">' + esc(s.cuisines[0] ? T(s.cuisines[0]) : '') + ' · ' + '$'.repeat(s.price) + '</span>' + iftarMerke(s) + '</span></button>';
}

function pcValgtKort(s) {
  const tel = s.phone ? String(s.phone).replace(/\s+/g, '') : '';
  const gate = s.address ? s.address.split(',')[0].trim() : s.bydel;
  const meta = [esc(s.cuisines[0] ? T(s.cuisines[0]) : ''), '$'.repeat(s.price)];
  const verifisert = s.halalStatus === 'verifisert';
  return '<article class="pc-valgt' + (verifisert ? ' har-stempel' : '') + '" tabindex="-1" data-id="' + esc(s.id) + '" aria-label="' + esc(s.name) + '">' +
    hjerte(s, 'pc-valgt-hjerte') + (verifisert ? stempel('kort') : '') +
    '<h3>' + esc(s.name) + '</h3>' +
    '<p class="pc-valgt-meta">' + meta.join(' · ') + '</p>' +
    '<p class="pc-valgt-status">' + skjold(s, true) + '</p>' + iftarMerke(s) +
    '<dl class="pc-valgt-info"><div><dt>' + T('Adresse') + '</dt><dd>' + esc(gate) + '</dd></div>' +
      (tel ? '<div><dt>' + T('Telefon') + '</dt><dd><a href="tel:' + esc(tel) + '">' + esc(s.phone) + '</a></dd></div>' : '') +
      '<div><dt>' + T('Åpningstider') + '</dt><dd>' + tiderLenke(s, 'Se åpningstider', 'pc-tider') + '</dd></div></dl>' +
    '<div class="pc-valgt-knapper">' +
      '<a class="primar" href="' + esc(ruteUrl(s)) + '" target="_blank" rel="noopener" data-act="rute" data-id="' + esc(s.id) + '">' + IKON2.rute + T('Veibeskrivelse') + '</a>' +
      '<button type="button" data-detalj="' + esc(s.id) + '">' + T('Se hele siden') + '</button>' +
    '</div></article>';
}

function pcKjede(g) {
  const apen = !!kjedeApen[kjedeNokkel(g)] || g.filialer.some(function (s) { return s.id === activeId; });
  const omrader = [...new Set(g.filialer.map(function (s) { return s.bydel; }))];
  return '<div class="pc-kjede' + (apen ? ' apen' : '') + '">' +
    '<button type="button" class="pc-rad" data-pckjede="' + esc(kjedeNokkel(g)) + '" data-antall="' + g.filialer.length + '" aria-expanded="' + apen + '">' +
      '<span class="pc-rad-tekst"><span class="pc-rad-navn">' + esc(g.navn) + '</span>' +
      '<span class="pc-rad-meta">' + T('{n} steder', { n: g.filialer.length }) + ' · ' + esc(omrader.length <= 2 ? omrader.join(T(' og ')) : T('{n} områder', { n: omrader.length })) + '</span></span></button>' +
    (apen ? '<div class="pc-filialer">' + g.filialer.map(function (s) { return s.id === activeId ? pcValgtKort(s) : pcRad(s); }).join('') + '</div>' : '') +
  '</div>';
}

// kjeder samles per status, så skjoldet på raden stemmer for alle filialene
const pcKjeder = liste => grupperKjeder(liste, function (s) { return s.chain + '|' + s.halalStatus; });
const kjedeNokkel = g => g.navn + '|' + g.filialer[0].halalStatus;
function pcRader(liste) {
  return pcKjeder(liste).map(function (x) {
    return x.type === 'kjede' ? pcKjede(x) : x.sted.id === activeId ? pcValgtKort(x.sted) : pcRad(x.sted);
  }).join('');
}

function tegnPcListe() {
  const boks = el('pcListeInnhold');
  if (!boks || erMobil() || !HALAL_SPOTS.length) return;
  const f = currentFilters();
  let liste = sortItems(HALAL_SPOTS.filter(function (s) { return passes(s, f) && layerOn[s.halalStatus]; }), f.sort);
  if (pcVisLagret) {
    const lagret = lagrede();
    liste = HALAL_SPOTS.filter(function (s) { return lagret.indexOf(s.id) >= 0; });
  }
  el('pcListeTittel').textContent = pcVisLagret ? T('Lagret') : f.bydel ? T('Steder i {b}', { b: f.bydel }) : T('Steder');
  el('pcSort').closest('.pc-sorter').hidden = pcVisLagret;
  const rull = boks.scrollTop;

  let html = '';
  if (pcVisLagret) {
    html = '<button type="button" class="pc-tilbake" data-pc="alle">' + IKON2.tilbake + T('Alle steder') + '</button>' + fjernetHtml() +
      (liste.length ? pcRader(liste) : '<div class="pc-tom"><b>' + T('Ingen lagrede steder ennå') + '</b>' + T('Trykk på hjertet på et sted for å lagre det her.') + '</div>');
  } else if (!liste.length) {
    html = '<div class="pc-tom"><b>' + T('Ingen treff') + '</b>' + T('Prøv å fjerne et filter eller søk på noe annet.') +
      '<button type="button" class="pc-nullstill" data-pc="nullstill">' + T('Nullstill') + '</button></div>';
  } else if (pcGruppe) {
    const grupper = {};
    pcKjeder(liste).forEach(function (x) {
      const b = (x.type === 'kjede' ? x.filialer[0] : x.sted).bydel;
      (grupper[b] = grupper[b] || []).push(x);
    });
    html = Object.keys(grupper).sort(function (a, b) {
      return grupper[b].length - grupper[a].length || a.localeCompare(b, 'nb');
    }).map(function (b) {
      const rader = grupper[b];
      return '<section class="pc-gruppe"><div class="pc-gruppe-hode"><h3>' + esc(b) + '</h3>' +
        '<span class="pc-gruppe-tall">' + (rader.length === 1 ? T('1 sted') : T('{n} steder', { n: rader.length })) + '</span></div>' +
        rader.map(function (x) {
          return x.type === 'kjede' ? pcKjede(x) : x.sted.id === activeId ? pcValgtKort(x.sted) : pcRad(x.sted);
        }).join('') + '</section>';
    }).join('');
  } else {
    html = pcRader(liste);
  }
  // fremdriften øverst i lista, så lenge det ikke er Lagret som vises
  if (!pcVisLagret && liste.length) html = fremdriftHtml('pc') + html;
  boks.innerHTML = html;
  boks.scrollTop = rull;
}

function rullTilValgt() {
  const k = document.querySelector('#pcListeInnhold .pc-valgt');
  if (k) k.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
}

function apneSkuff() {
  const sk = el('pcSkuff'), sj = el('pcSkjerm');
  skuffFra = document.activeElement;
  sk.hidden = false; sj.hidden = false;
  ['pcTopp', 'pcFilter', 'pcListe', 'map'].forEach(function (id) { el(id).inert = true; });
  void sk.offsetWidth;
  sk.classList.add('apen'); sj.classList.add('apen');
  el('pcMenyknapp').setAttribute('aria-expanded', 'true');
  sk.querySelector('[data-side]').focus({ preventScroll: true });
  track('meny_apnet');
}
function lukkSkuff() {
  const sk = el('pcSkuff'), sj = el('pcSkjerm');
  if (sk.hidden) return;
  sk.classList.remove('apen');
  if (el('detalj').hidden) sj.classList.remove('apen');
  ['pcTopp', 'pcFilter', 'pcListe', 'map'].forEach(function (id) { el(id).inert = false; });
  el('pcMenyknapp').setAttribute('aria-expanded', 'false');
  setTimeout(function () {
    if (sk.classList.contains('apen')) return;
    sk.hidden = true;
    if (el('detalj').hidden) sj.hidden = true;
  }, reduceMotion ? 0 : 320);
  if (skuffFra && document.contains(skuffFra)) skuffFra.focus({ preventScroll: true });
}

// PC: «Nærmest» nede til venstre på kartet finner posisjonen og sorterer lista etter avstand. Mobilen har sin egen knapp.
function leggTilNaermest() {
  const Naermest = L.Control.extend({
    options: { position: 'bottomleft' },
    onAdd: function () {
      const b = L.DomUtil.create('button', 'pc-naermest');
      b.type = 'button'; b.id = 'pcNaermest';
      b.setAttribute('aria-label', 'Finn de nærmeste stedene'); b.dataset.ta = 'aria-label';
      b.innerHTML = IKON2.rute + '<span data-t>Nærmest</span>';
      L.DomEvent.disableClickPropagation(b);
      L.DomEvent.on(b, 'click', locateUser);
      return b;
    }
  });
  new Naermest().addTo(map);
}

function wirePc() {
  el('pcMenyknapp').addEventListener('click', apneSkuff);
  el('pcSkuffLukk').addEventListener('click', lukkSkuff);
  el('pcSkjerm').addEventListener('click', function () { if (el('detalj').hidden) lukkSkuff(); else lukkDetalj(); });
  el('pcSkuff').addEventListener('click', function (e) {
    const b = e.target.closest('[data-side]');
    if (b) openInfo(b.dataset.side);
  });
  el('pcNaer').addEventListener('click', locateUser);
  el('pcTips').addEventListener('click', function () { openInfo('tips'); });
  el('pcStott').addEventListener('click', function () { openInfo('stott'); });
  el('pcLagret').addEventListener('click', function () {
    pcVisLagret = !pcVisLagret;
    track('lagret_pc', { vis: pcVisLagret });
    tegnPc();
  });
  el('pcSok').addEventListener('submit', function (e) {
    e.preventDefault();
    pcVisLagret = false;
    render();
    foelgFilter();
    el('search').blur();
  });
  el('pcSort').addEventListener('change', function () {
    pcGruppe = el('pcSort').value === 'bydel';
    track('grupper_pc', { bydel: pcGruppe });
    render();
  });

  el('pcFilter').addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pc === 'verifisert') {
      if (trinnTomt(0)) { trinnTomtBeskjed(); return; }
      strict = strict === 0 ? 2 : 0; applyStrict();
      track('hurtigfilter', { filter: 'kun_verifisert' });
      render(); foelgFilter();
    } else if (b.dataset.pc === 'sprak') {
      byttSprak();
    } else if (b.dataset.pc === 'iftar') {
      if (!HALAL_SPOTS.some(harIftar) && !el('fIftar').value) { toast(T('Ingen steder har lagt inn iftar-tilbud ennå.'), null, 4000, IKON.maane); return; }
      el('fIftar').value = el('fIftar').value ? '' : 'ja';
      el('fIftar').dispatchEvent(new Event('change'));
      render();
    } else if (b.dataset.pc === 'alkohol') {
      el('fAlkohol').value = el('fAlkohol').value ? '' : 'uten';
      el('fAlkohol').dispatchEvent(new Event('change'));
      render();
    } else if (b.dataset.pc === 'velg') {
      const v = PC_VALG.find(function (x) { return x.del === b.dataset.valg; });
      el(v.id).value = b.dataset.v;
      pcApen = null;
      el(v.id).dispatchEvent(new Event('change'));
      render();
      const k = el('pcFilter').querySelector('.pc-valgknapp[data-valg="' + v.del + '"]');
      if (k) k.focus({ preventScroll: true });
    } else if (b.dataset.pcsort !== undefined) {
      const v = b.dataset.pcsort;
      el('fSort').value = v;
      // nærmest gir mest mening som én lang liste, ikke delt på områder
      if (v === 'avstand') { pcGruppe = false; el('pcSort').value = ''; }
      el('fSort').dispatchEvent(new Event('change'));
      render();
    } else if (b.dataset.valg) {
      pcApen = pcApen === b.dataset.valg ? null : b.dataset.valg;
      tegnPcFilter();
      const forste = el('pcFilter').querySelector('.pc-nedtrekk [aria-checked="true"]');
      if (forste) forste.focus({ preventScroll: true });
    }
  });
  el('pcListe').addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pcvelg) setActive(b.dataset.pcvelg, true);
    else if (b.dataset.pckjede) { kjedeApen[b.dataset.pckjede] = !kjedeApen[b.dataset.pckjede]; tegnPcListe(); }
    else if (b.dataset.pc === 'alle') { pcVisLagret = false; tegnPc(); }
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-pc="nullstill"]')) { nullstill(); return; }
    if (pcApen && !(e.target.closest && e.target.closest('.pc-valg'))) { pcApen = null; tegnPcFilter(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || erMobil()) return;
    if (el('infoScrim').classList.contains('open') || !el('detalj').hidden) return;
    if (pcApen) {
      const del = pcApen;
      pcApen = null; tegnPcFilter();
      el('pcFilter').querySelector('.pc-valgknapp[data-valg="' + del + '"]').focus();
    } else if (!el('pcSkuff').hidden) lukkSkuff();
  });
  window.addEventListener('resize', function () { if (!erMobil()) tegnPc(); else lukkSkuff(); });
}
