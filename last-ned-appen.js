// Stripa «Halalkartet finnes som app» nederst på mobil (del 3, 5. desember 2026).
// Den vises bare på nettsiden, bare én gang, og bare der Apple ikke viser sitt eget banner:
//  * iPhone i andre nettlesere enn Safari (Chrome, Firefox, appene til Instagram, Facebook og Snapchat)
//  * Android, når GOOGLE_PLAY_URL er fylt inn
// Lukker man den, eller trykker Hent appen, kommer den ikke tilbake.
(function () {
  'use strict';
  var GOOGLE_PLAY_URL = '';   // settes når Android-appen er ute, f.eks. 'https://play.google.com/store/apps/details?id=...'
  var NOKKEL = 'halalkartet-appstripe';
  var html = document.documentElement;
  if (window.HalalNative || html.classList.contains('i-app')) return;
  var ua = navigator.userAgent || '';
  var iphone = /iPhone|iPod/.test(ua);
  var android = /Android/.test(ua);
  var safari = iphone && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Snapchat|Line\//.test(ua);

  // Google Play-knappen på siden «Last ned appen» kommer fram når lenken er satt
  if (GOOGLE_PLAY_URL) {
    document.querySelectorAll('[data-plattform="android"]').forEach(function (a) { a.href = GOOGLE_PLAY_URL; a.hidden = false; });
    document.querySelectorAll('[data-plattform="android-snart"]').forEach(function (p) { p.hidden = true; });
  }

  var vis = (iphone && !safari) || (android && GOOGLE_PLAY_URL);
  if (!vis || window.innerWidth > 720) return;
  try { if (localStorage.getItem(NOKKEL)) return; localStorage.setItem(NOKKEL, 'vist'); } catch (e) { return; }
  var s = document.getElementById('appstripe');
  if (!s) return;
  if (android) s.querySelector('.appstripe-hent').href = GOOGLE_PLAY_URL;
  s.hidden = false;
  html.classList.add('med-appstripe');
  var lukk = function () {
    s.hidden = true;
    html.classList.remove('med-appstripe');
    try { localStorage.setItem(NOKKEL, 'lukket'); } catch (e) {}
  };
  s.querySelector('.appstripe-lukk').addEventListener('click', lukk);
  s.querySelector('.appstripe-hent').addEventListener('click', lukk);
})();
