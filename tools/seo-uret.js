#!/usr/bin/env node
/*
 * EVENSIDE — ARAMA (SEO) VE YAPAY ZEKÂ (GEO) İÇERİĞİ ÜRETİCİ (20 Aralık 2026).
 *
 * Neden: uygulama tek sayfalık; ham index.html'de metin yok. Google JavaScript'i çalıştırır ama
 * yapay zekâ tarayıcılarının çoğu (GPTBot, ClaudeBot, PerplexityBot…) ve sosyal önizleyiciler
 * ÇALIŞTIRMAZ — sayfayı boş görüyorlardı. Bu betik tanıtım sayfasının metnini SÖZLÜKTEN okuyup:
 *   1) index.html'de <app-root> içine düz HTML olarak gömer (Angular açılınca bu içerik silinir;
 *      ekranda görünmez, JavaScript kapalıysa görünür — bkz. index.html'deki .statik stili),
 *   2) JSON-LD yapılandırılmış veriyi (Organization, WebSite, WebApplication, WebPage, HowTo,
 *      FAQPage) yeniden yazar,
 *   3) public/llms.txt dosyasını (yapay zekâ özet dosyası) üretir,
 *   4) public/sitemap.xml'in lastmod tarihlerini bugüne çeker.
 *
 * Metin tek yerde (landing-dictionary.ts) durur; burada ELLE metin yazılmaz. Tanıtım metni
 * değişince `npm run seo-uret` (app/ içinden) — `npm run yayinla` bunu zaten önce çalıştırır.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const KOK = path.resolve(__dirname, '..', 'app');
const SITE = 'https://evenside.pages.dev';
const INDEX = path.join(KOK, 'src', 'index.html');

// --- sözlüğü yükle (TypeScript → geçici CommonJS) -------------------------------------------
const esbuild = require(path.join(KOK, 'node_modules', 'esbuild'));
const gecici = path.join(os.tmpdir(), 'evenside-sozluk-' + process.pid + '.cjs');
esbuild.buildSync({
  entryPoints: [path.join(KOK, 'src/app/core/i18n/landing-dictionary.ts')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: gecici,
  logLevel: 'silent',
});
const { LANDING_DICTIONARIES: S } = require(gecici);
fs.unlinkSync(gecici);

const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (dil, k) => {
  const v = S[dil][k] ?? S.tr[k];
  if (v === undefined) throw new Error('Sözlükte yok: ' + dil + ' ' + k);
  return v;
};
const SSS = ['ucret', 'kisi', 'arkadas', 'kaleci', 'adalet', 'telefon', 'veri', 'skor'];
const DERT = [1, 2, 3, 4];
const ADIM = [1, 2, 3];

// --- 1) gömülü düz HTML -----------------------------------------------------------------------
function bolum(dil) {
  const T = (k) => esc(t(dil, k));
  const tr = dil === 'tr';
  return [
    `<header>`,
    tr
      ? `<h1>Evenside — Halı saha kadro kurma ve adil takım kurası</h1>`
      : `<h2>Evenside — fair team picker for 5-a-side and small-sided football</h2>`,
    `<p><strong>${T('hero.satir1')} ${T('hero.satir2')} ${T('hero.satir3')}.</strong> ${T('hero.metin')} ${T('hero.metinVurgu')}</p>`,
    `<p><a href="/login">${T('hero.cta')}</a></p>`,
    `</header>`,
    `<section><h${tr ? 2 : 3}>${T('problem.baslik')}</h${tr ? 2 : 3}><p>${T('problem.metin')}</p>`,
    `<ul>${DERT.map((i) => `<li><strong>${T(`dert${i}.baslik`)}</strong> — ${T(`dert${i}.metin`)}</li>`).join('')}</ul></section>`,
    `<section><h${tr ? 2 : 3}>${T('adalet.baslik')}</h${tr ? 2 : 3}><p>${T('cozum.metin')}</p>`,
    `<ol>${ADIM.map((i) => `<li><strong>${T(`adalet.adim${i}`)}</strong> — ${T(`adalet.adim${i}Metin`)}</li>`).join('')}</ol></section>`,
    `<section><h${tr ? 2 : 3}>${T('adim.baslik')}</h${tr ? 2 : 3}>`,
    `<ol>${ADIM.map((i) => `<li><strong>${T(`adim${i}.baslik`)}</strong> (${T(`adim${i}.sure`)}) — ${T(`adim${i}.metin`)}</li>`).join('')}</ol></section>`,
    `<section><h${tr ? 2 : 3}>${T('sss.baslik')}</h${tr ? 2 : 3}>`,
    `<dl>${SSS.map((k) => `<dt>${T(`sss.${k}.soru`)}</dt><dd>${T(`sss.${k}.cevap`)}</dd>`).join('')}</dl></section>`,
    `<section><h${tr ? 2 : 3}>${T('final.baslik')}</h${tr ? 2 : 3}><p>${T('final.metin')} <a href="/login">${T('final.cta')}</a></p></section>`,
  ].join('\n');
}

const statik = [
  `<div class="statik" data-statik>`,
  `<main>`,
  bolum('tr'),
  `<section lang="en">`,
  `<h2>In English</h2>`,
  bolum('en'),
  `</section>`,
  `</main>`,
  `<footer><nav aria-label="Yasal">`,
  `<a href="/welcome">Evenside</a> · <a href="/privacy">Gizlilik politikası</a> · <a href="/data-protection">KVKK aydınlatma metni</a> · <a href="/cookies">Çerez politikası</a> · <a href="/terms">Kullanım koşulları</a>`,
  `</nav><p>Evenside: Türkçe, English, Deutsch, Français, Español, العربية.</p></footer>`,
  `</div>`,
].join('\n');

// --- 2) JSON-LD -------------------------------------------------------------------------------
const ozetTr =
  'Halı saha kadro kurma ve adil takım bölme uygulaması: oyuncu kartları, reyting, kaleci ve mevki dengesine göre kura, saha dizilişi ve paylaşılabilir kadro görseli. 4v4’ten 11v11’e, ücretsiz.';
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': SITE + '/#org',
      name: 'Evenside',
      url: SITE + '/',
      logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 },
    },
    {
      '@type': 'WebSite',
      '@id': SITE + '/#website',
      url: SITE + '/',
      name: 'Evenside',
      alternateName: ['Even Side', 'Evenside halı saha'],
      description: ozetTr,
      inLanguage: ['tr', 'en', 'de', 'fr', 'es', 'ar'],
      publisher: { '@id': SITE + '/#org' },
    },
    {
      '@type': 'WebApplication',
      '@id': SITE + '/#app',
      name: 'Evenside',
      alternateName: 'Even Side',
      url: SITE + '/welcome',
      applicationCategory: 'SportsApplication',
      applicationSubCategory: 'Team builder',
      operatingSystem: 'Web, Android, iOS, Windows, macOS',
      browserRequirements: 'JavaScript gerekir; güncel bir tarayıcı yeterli, indirme yok.',
      isAccessibleForFree: true,
      inLanguage: ['tr', 'en', 'de', 'fr', 'es', 'ar'],
      description: ozetTr,
      image: SITE + '/og-saha42.jpg',
      screenshot: SITE + '/og-saha42.jpg',
      publisher: { '@id': SITE + '/#org' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY', availability: 'https://schema.org/InStock' },
      featureList: [
        'Adil takım kurası (10 ölçütle denge)',
        'FIFA tarzı oyuncu kartı ve reyting (20 beceri)',
        'Kaleci dağıtımı ve kale sırası',
        '4v4–11v11 saha dizilişleri',
        'WhatsApp için kadro görseli',
        'Maç skoru, takım geçmişi ve skorlardan form düzeltmesi',
        'Takım arkadaşı puanlaması',
        'Altı dil: Türkçe, İngilizce, Almanca, Fransızca, İspanyolca, Arapça',
      ],
    },
    {
      '@type': 'WebPage',
      '@id': SITE + '/welcome#webpage',
      url: SITE + '/welcome',
      name: 'Evenside — Halı saha kadro kurma ve adil takım kurası',
      description: t('tr', 'hero.metin') + ' ' + t('tr', 'hero.metinVurgu'),
      inLanguage: 'tr',
      isPartOf: { '@id': SITE + '/#website' },
      about: { '@id': SITE + '/#app' },
      primaryImageOfPage: { '@type': 'ImageObject', url: SITE + '/og-saha42.jpg', width: 1200, height: 630 },
    },
    {
      '@type': 'HowTo',
      '@id': SITE + '/welcome#nasil',
      name: 'Halı saha için adil takım nasıl kurulur',
      totalTime: 'PT5M',
      estimatedCost: { '@type': 'MonetaryAmount', currency: 'TRY', value: '0' },
      step: ADIM.map((i) => ({
        '@type': 'HowToStep',
        position: i,
        name: t('tr', `adim${i}.baslik`),
        text: t('tr', `adim${i}.metin`),
        url: SITE + '/welcome#nasil',
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': SITE + '/welcome#sss',
      mainEntity: SSS.map((k) => ({
        '@type': 'Question',
        name: t('tr', `sss.${k}.soru`),
        acceptedAnswer: { '@type': 'Answer', text: t('tr', `sss.${k}.cevap`) },
      })),
    },
  ],
};
// </script> kaçışı: JSON içinde "<" geçerse betik bloğunu erken kapatmasın.
const ldMetin = JSON.stringify(ld).replace(/</g, '\\u003c');

// --- index.html'e yaz -------------------------------------------------------------------------
let html = fs.readFileSync(INDEX, 'utf8');
function bolge(ad, icerik) {
  const re = new RegExp(`(<!-- SEO:${ad}:BASLA -->)[\\s\\S]*?(<!-- SEO:${ad}:BITIR -->)`);
  if (!re.test(html)) throw new Error('index.html işaretçisi yok: SEO:' + ad);
  html = html.replace(re, (_, a, b) => `${a}\n${icerik}\n${b}`);
}
bolge('JSONLD', `<script type="application/ld+json">${ldMetin}</script>`);
bolge('STATIK', statik);
fs.writeFileSync(INDEX, html);

// --- 3) llms.txt ------------------------------------------------------------------------------
const duz = (dil, k) => t(dil, k).replace(/\s+/g, ' ').trim();
const llms = [
  '# Evenside',
  '',
  '> Evenside is a free web app that splits players into two fair teams for 5-a-side / small-sided football (halı saha), from 4v4 to 11v11. Each player gets a FIFA-style card (rating and best position computed from 20 skills); the draw balances total rating, weakest players, goalkeepers, pace, shooting, passing, dribbling, defending, physicality and rating spread, then lays both teams out on a pitch and exports a line-up image for WhatsApp groups. No ads, no install, no credit card. Available in Turkish, English, German, French, Spanish and Arabic.',
  '',
  '## Key facts',
  '- Price: free (no subscription, no ads, no credit card).',
  '- Formats: 4v4, 5v5, 6v6, 7v7 (default), 8v8, 9v9, 10v10, 11v11; four formations per format.',
  '- Fairness: up to 8v8 every possible split is evaluated; among equally fair splits one is chosen at random, so redraws can differ.',
  '- Goalkeepers: real keepers are spread across both teams; without keepers a goal-keeping rotation is generated.',
  '- Learning: entered match scores adjust each player\'s form, and teammates can rate each other, so later draws get more accurate.',
  '- Teams: a captain creates a team and shares a 6-character join code; friends join with their own card, or the captain enters everyone.',
  '- Privacy: photo backgrounds are removed in the browser; only the cut-out card image is stored. Accounts can be deleted at any time.',
  '- Platform: runs in any modern browser on phone or desktop.',
  '',
  '## Pages',
  `- [Welcome / product overview](${SITE}/welcome): what Evenside does, how the draw works, FAQ.`,
  `- [Sign up / sign in](${SITE}/login): start free with email.`,
  `- [Privacy policy](${SITE}/privacy)`,
  `- [Data protection notice (KVKK / GDPR)](${SITE}/data-protection)`,
  `- [Cookie policy](${SITE}/cookies)`,
  `- [Terms of use](${SITE}/terms)`,
  '',
  '## How it works (3 steps, under five minutes)',
  ...ADIM.map((i) => `${i}. ${duz('en', `adim${i}.baslik`)} — ${duz('en', `adim${i}.metin`)}`),
  '',
  '## FAQ',
  ...SSS.flatMap((k) => [`### ${duz('en', `sss.${k}.soru`)}`, duz('en', `sss.${k}.cevap`), '']),
  '## Türkçe özet',
  `${duz('tr', 'hero.metin')} ${duz('tr', 'hero.metinVurgu')}`,
  '',
  ...SSS.flatMap((k) => [`### ${duz('tr', `sss.${k}.soru`)}`, duz('tr', `sss.${k}.cevap`), '']),
].join('\n');
fs.writeFileSync(path.join(KOK, 'public', 'llms.txt'), llms.trimEnd() + '\n');

// --- 4) sitemap lastmod -----------------------------------------------------------------------
const bugun = new Date().toISOString().slice(0, 10);
const smYol = path.join(KOK, 'public', 'sitemap.xml');
fs.writeFileSync(smYol, fs.readFileSync(smYol, 'utf8').replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${bugun}</lastmod>`));

console.log(`seo-uret: index.html (${statik.length} karakter gömülü metin, JSON-LD ${ldMetin.length}), llms.txt, sitemap ${bugun}`);
