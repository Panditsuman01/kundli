// main.js — Kundli app entry point: header + birth-details form.
// Coming phases: full bilingual data (6), charts (7), results page (8).
import './style.css'
import { t, getLang, setLang, months, rashiLabel, grahaLabel, nakshatraLabel, monthEn, getSupportedLanguages } from './i18n.js'
import { searchPlace } from './geocode.js'
import { parseBirthParams } from './prefill.js'
import { validateBirth } from './birthvalidate.js'
import { parseUtcOffset, wallTimeToUtc } from './timeutil.js'
import { computeKundli, initEphemeris, navamsaKundli, computeVimshottari } from './astro.js'
import { buildNorthChart, buildSouthChart } from './charts.js'
import { mybapujiStripHTML } from './mybapuji-strip.js'
import { attachTimezoneAutofill } from './tzauto.js'
import { PAGES } from './pages.js'

// Where the public source code lives — confirmed/adjusted when the GitHub
// repo is created (deploy phase).
const SOURCE_URL = 'https://github.com/vasant22/kundli'

const app = document.querySelector('#app')
const appMode = new URLSearchParams(window.location.search).get('app') === '1'

if (appMode) {
  document.body.classList.add('kundli-app-mode')
  const appStyle = document.createElement('style')
  appStyle.textContent = `
    body.kundli-app-mode .mb-strip,
    body.kundli-app-mode .site-nav,
    body.kundli-app-mode .free-badge,
    body.kundli-app-mode .site-footer,
    body.kundli-app-mode .offset-mini,
    body.kundli-app-mode #err-offset { display: none !important; }
    body.kundli-app-mode .wrap { max-width: 760px; padding-top: 12px; }
    body.kundli-app-mode .site-header { margin-bottom: 12px; }
    body.kundli-app-mode .app-back-link { display: inline-block; margin-top: 8px; color: #8a4b12; text-decoration: none; font-weight: 600; }
    body.kundli-app-mode #output { margin-top: 18px; }
  /* ASTRO SUMAN PANDIT MOBILE KUNDLI DESIGN */
body.kundli-app-mode .wrap {
  max-width: 720px;
  padding: 10px 14px 28px;
}

body.kundli-app-mode .site-header {
  margin-bottom: 10px;
  padding: 8px 4px;
}

body.kundli-app-mode .site-header h1 {
  margin: 0;
  color: #984b08;
  font-size: 1.35rem;
}

body.kundli-app-mode .site-header .sub {
  margin: 2px 0;
  font-size: .82rem;
}

body.kundli-app-mode #kundli-form {
  max-width: 100%;
  padding: 18px 14px;
  border: 1px solid #f0dcc4;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(90,50,10,.06);
}

body.kundli-app-mode #kundli-form .form-heading {
  color: #984b08;
  margin-bottom: 14px;
}

body.kundli-app-mode #kundli-form fieldset.field {
  display: block !important;
}

body.kundli-app-mode #kundli-form > div.field:nth-of-type(2),
body.kundli-app-mode #kundli-form > div.field:nth-of-type(3) {
  display: inline-block;
  vertical-align: top;
  width: 49%;
}

body.kundli-app-mode #kundli-form > div.field:nth-of-type(2) {
  margin-right: 1%;
}

body.kundli-app-mode #kundli-form input,
body.kundli-app-mode #kundli-form select {
  min-height: 44px;
  border: 1.5px solid #d9a15d;
  border-radius: 7px;
  font-size: .96rem;
}

body.kundli-app-mode #kundli-form .search-row {
  display: flex;
  gap: 8px;
}

body.kundli-app-mode #kundli-form .search-row input {
  min-width: 0;
  flex: 1;
}

body.kundli-app-mode #kundli-form button.primary {
  width: 100%;
  min-height: 50px;
  margin-top: 16px;
  border-radius: 8px;
  background: #ed7900;
  font-size: 1.08rem;
}

body.kundli-app-mode #kundli-form .group-label {
  font-weight: 700;
}

@media (max-width: 520px) {
  body.kundli-app-mode #kundli-form > div.field:nth-of-type(2),
  body.kundli-app-mode #kundli-form > div.field:nth-of-type(3) {
    width: 100%;
  }
}
  `
document.head.append(appStyle)
}
// ---------------------------------------------------------------------------
// App shell — header + form + output area
// ---------------------------------------------------------------------------
app.innerHTML = (appMode ? '' : mybapujiStripHTML()) + `
  <div class="wrap">
    
    <header class="site-header">
            <button id="asp-menu-button" class="asp-menu-button" type="button" aria-label="मेन्यू खोलें">☰</button>
<div id="asp-menu-overlay" class="asp-menu-overlay" hidden></div>
      <aside id="asp-side-menu" class="asp-side-menu">
        <div class="asp-profile">
          <div class="asp-avatar">ॐ</div>
          <div>
            <strong>ASTRO SUMAN PANDIT</strong>
            <small>वैदिक ज्योतिष ऐप</small>
          </div>
        </div>
        <nav>
          <a href="#asp-language">🌐 भाषा बदलें</a>
          <a href="#asp-upgrade">⬆ प्लान अपग्रेड करें</a>
          <a href="#asp-remove-ads">🚫 विज्ञापन हटाएँ</a>
          <a href="#asp-feedback">📝 सुझाव दें</a>
          <a href="#asp-rate">★ ऐप को रेट करें</a>
          <a href="#asp-about">👥 हमारे बारे में</a>
          <a href="#asp-register">📋 ज्योतिषी पंजीकरण</a>
          <a href="#asp-download">⬇ डाउनलोड</a>
          <a href="#asp-refer">🤝 रेफर करें और कमाएँ</a>
          <a href="#asp-account">👤 मेरा अकाउंट</a>
          <a href="#asp-support">🎧 हमसे बात करें</a>
          <a href="#asp-subscription">▤ सब्सक्रिप्शन मैनेज करें</a>
        </nav>
  <div id="asp-language-dialog" hidden>
  <div class="asp-language-box">
    <h3>अपनी भाषा चुनें</h3>
    <select id="asp-language-select" aria-label="अपनी भाषा चुनें"></select>
  </div>
      <div>
        <h1 data-i18n="app.title"></h1>
        <p class="sub" data-i18n="app.subtitle"></p>
        <p class="free-badge" data-i18n="app.badge"></p>
        ${appMode ? '' : `
        <nav class="site-nav">
          <a href="${PAGES.kundli}" class="active" data-i18n="nav.home"></a>
          <a href="${PAGES.match}" data-i18n="nav.match"></a>
          <a href="${PAGES.panchang}" data-i18n="nav.panchang"></a>
          <a href="${PAGES.bnn}" data-i18n="nav.bnn"></a>
        </nav>`}
      </div>
      <button id="lang-toggle" class="lang-toggle" type="button"></button>
    </header>

    ${appMode ? `
    <section id="asp-home" style="padding:12px 0">
      <h2 data-i18n="home.title">आपका ज्योतिष संसार 🙏</h2>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;text-align:center">
        <a href="#kundli-form" id="asp-open-kundli">✧<br><span data-i18n="home.kundli">कुंडली</span></a>
<a href="${PAGES.match}">♥<br><span data-i18n="home.match">कुंडली मिलान</span></a>
<a href="#asp-home">♎<br><span data-i18n="home.horoscope">राशिफल</span></a>
<a href="${PAGES.phal}">🔮<br><span data-i18n="home.prediction">फलादेश</span></a>
<a href="#asp-home">💼<br><span data-i18n="home.career">करियर</span></a>
<a href="#asp-home">💍<br><span data-i18n="home.marriage">विवाह</span></a>
<a href="${PAGES.panchang}">📅<br><span data-i18n="home.panchang">पंचांग</span></a>
<a href="#asp-home">◷<br><span data-i18n="home.muhurat">मुहूर्त</span></a>
<a href="#asp-home">☼<br><span data-i18n="home.transit">ग्रह गोचर</span></a>
<a href="#asp-home">☾<br><span data-i18n="home.dasha">महादशा</span></a>
<a href="${PAGES.ank}">🔢<br><span data-i18n="home.numerology">अंक ज्योतिष</span></a>
<a href="${PAGES.bnn}">✦<br><span data-i18n="home.bnn">BNN</span></a>
      </div>
    </section>
    ` : ''}


    <main>
    <section id="saved-kundlis" class="card" hidden>
  <h2>मेरी कुंडलियाँ</h2>
  <div id="saved-kundli-list"></div>
</section>
      <form id="kundli-form" class="card" novalidate hidden>
        <h2 class="form-heading" data-i18n="form.heading"></h2>
        <button id="asp-back-home" type="button" class="secondary">
  ← होमपेज पर वापस जाएँ
</button>

        <div class="field">
          <label for="f-name" data-i18n="form.name"></label>
          <input id="f-name" type="text" autocomplete="name" data-i18n-placeholder="form.namePh" />
        </div>

        <fieldset class="field">
          <legend data-i18n="form.gender"></legend>
          <div class="radio-row">
            <label><input type="radio" name="gender" value="male" /> <span data-i18n="gender.male"></span></label>
            <label><input type="radio" name="gender" value="female" /> <span data-i18n="gender.female"></span></label>
            <label><input type="radio" name="gender" value="other" /> <span data-i18n="gender.other"></span></label>
          </div>
          <p class="err" id="err-gender" aria-live="polite"></p>
        </fieldset>

        <div class="field">
          <span class="group-label" data-i18n="form.dob"></span>
          <div class="mini">
            <label for="f-month-select" data-i18n="date.month"></label>
<select id="f-month-select" class="premium-select"></select>
          </div>
          <div class="row-2">
            <div class="mini">
              <label for="f-day" data-i18n="date.day"></label>
              <select id="f-day" class="premium-select"></select>
            </div>
            <div class="mini">
              <label for="f-year" data-i18n="date.year"></label>
              <select id="f-year" class="premium-select"></select>
            </div>
          </div>
          <p class="err" id="err-date" aria-live="polite"></p>
        </div>

        <div class="field">
          <span class="group-label"><span data-i18n="form.tob"></span> <span class="muted" data-i18n="form.tobNote"></span></span>
          <div class="row-3 premium-time">
  <div class="mini">
    <label for="f-hour" data-i18n="time.hour"></label>
    <select id="f-hour" class="premium-select"></select>
  </div>
  <div class="mini">
    <label for="f-minute" data-i18n="time.minute"></label>
    <select id="f-minute" class="premium-select"></select>
  </div>
  <div class="mini">
    <label for="f-second" data-i18n="time.second"></label>
    <select id="f-second" class="premium-select"></select>
  </div>
  <div class="mini">
    <label for="f-period">AM / PM</label>
    <select id="f-period">
      <option value="AM">AM</option>
      <option value="PM">PM</option>
    </select>
  </div>
</div>
          <p class="err" id="err-time" aria-live="polite"></p>
        </div>

        <div class="field">
          <label for="f-place" data-i18n="form.place"></label>
          <div class="search-row">
            <input id="f-place" type="text" data-i18n-placeholder="form.placePh" />
            <button id="search-btn" class="secondary" type="button" data-i18n="form.search"></button>
          </div>
          <p class="note" id="search-note" hidden></p>
          <div id="results" class="results" hidden></div>
          <p class="note ok" id="place-confirm" hidden></p>
          <p class="err" id="err-place" aria-live="polite"></p>
          <details id="manual-box" class="manual">
            <summary class="manual-summary" data-i18n="manual.summary"></summary>
            <div class="row-3 manual-row">
              <div class="mini">
                <label for="f-lat" data-i18n="manual.lat"></label>
                <input id="f-lat" type="number" step="0.0001" inputmode="decimal" placeholder="25.3176" />
              </div>
              <div class="mini">
                <label for="f-lon" data-i18n="manual.lon"></label>
                <input id="f-lon" type="number" step="0.0001" inputmode="decimal" placeholder="82.9739" />
              </div>
              <div class="mini">
                <label for="f-tz" data-i18n="manual.tz"></label>
                <input id="f-tz" type="text" placeholder="Asia/Kolkata" />
              </div>
            </div>
            <p class="note" data-i18n="manual.hint"></p>
            <p class="note" id="tz-auto-note" aria-live="polite" hidden></p>
            <p class="err" id="err-manual" aria-live="polite"></p>
          </details>
          <p class="note credit">Geocoding by <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo.com</a></p>
        </div>

        <button class="primary" type="submit" id="get-btn" data-i18n="btn.get"></button>
      </form>

      <section id="output" aria-live="polite" hidden></section>
    </main>

    <footer class="site-footer">
      <p class="note" data-i18n="footer.privacy"></p>
      <p class="note footer-credit-line">
        <span data-i18n="footer.poweredBy"></span><a href="https://www.astro.com/swisseph/" target="_blank" rel="noopener">Swiss Ephemeris</a> (Astrodienst AG) ·
        <a class="footer-source" href="${SOURCE_URL}" target="_blank" rel="noopener" data-i18n="footer.source"></a>
      </p>
    </footer>
  </div>
`

// ---------------------------------------------------------------------------
// Element references & small state
// ---------------------------------------------------------------------------
const form = document.querySelector('#kundli-form')
const output = document.querySelector('#output')
document.querySelector('#asp-open-kundli')?.addEventListener('click', event => {
  event.preventDefault()
  form.hidden = false
  document.querySelector('#asp-home').hidden = true
  form.scrollIntoView({ behavior: 'smooth' })
})
document.querySelector('#asp-back-home')?.addEventListener('click', () => {
  form.hidden = true
  document.querySelector('#asp-home').hidden = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
const langToggle = document.querySelector('#lang-toggle')
const searchBtn = document.querySelector('#search-btn')
const searchNote = document.querySelector('#search-note')
const placeInput = document.querySelector('#f-place')
const resultsBox = document.querySelector('#results')
const placeConfirm = document.querySelector('#place-confirm')
const manualBox = document.querySelector('#manual-box')
// Side menu open and close
const menuButton = document.querySelector('#asp-menu-button')
const sideMenu = document.querySelector('#asp-side-menu')
const menuOverlay = document.querySelector('#asp-menu-overlay')

function closeSideMenu() {
  sideMenu?.classList.remove('open')
  menuOverlay?.classList.remove('show')
  if (menuOverlay) menuOverlay.hidden = true
}

menuButton?.addEventListener('click', () => {
  const isOpen = sideMenu?.classList.toggle('open')
  if (menuOverlay) {
    menuOverlay.hidden = !isOpen
    menuOverlay.classList.toggle('show', !!isOpen)
  }
})
const languageLink = sideMenu?.querySelector('a[href="#asp-language"]')
const languageDialog = document.querySelector('#asp-language-dialog')
const languageSelect = document.querySelector('#asp-language-select')

getSupportedLanguages().forEach(item => {
  const option = document.createElement('option')
  option.value = item.code
  option.textContent = item.name
  languageSelect.appendChild(option)
})

languageLink?.addEventListener('click', event => {
  event.preventDefault()
  closeSideMenu()
  languageSelect.value = getLang()
  languageDialog.hidden = false
})

languageSelect?.addEventListener('change', () => {
  setLang(languageSelect.value)
  languageDialog.hidden = true
  applyLanguage()
  applyCustomWebsiteLanguage()
  applyTopMenuLanguage()
  applyReviewLanguage()
})
menuOverlay?.addEventListener('click', closeSideMenu)

sideMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeSideMenu)
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeSideMenu()
})
let lastValues = null // last successfully validated form values
// Saved Kundlis - local device storage
const SAVED_KUNDLIS_KEY = 'asp-saved-kundlis-v1';

function getSavedKundlis() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KUNDLIS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCurrentKundli(values) {
  if (!appMode || !values.kundli || values.kundliError) return;

  const saved = getSavedKundlis();
  const entry = {
    id: Date.now(),
    name: values.name,
    gender: values.gender,
    day: values.day,
    month: values.month,
    year: values.year,
    hour: values.hour,
    min: values.minute,
    sec: values.second,
    place: values.place,
    lat: values.kundli.latitude ?? values.selectedPlace?.latitude ?? values.manual?.lat,
    lng: values.kundli.longitude ?? values.selectedPlace?.longitude ?? values.manual?.lon,
    tz: values.converted?.zone
  };

  const existing = saved.findIndex(x =>
    x.name === entry.name &&
    x.day === entry.day &&
    x.month === entry.month &&
    x.year === entry.year
  );

  if (existing >= 0) saved.splice(existing, 1);
  saved.unshift(entry);
  localStorage.setItem(SAVED_KUNDLIS_KEY, JSON.stringify(saved.slice(0, 100)));
}
function renderSavedKundlis() {
  if (!appMode) return;

  const section = document.getElementById('saved-kundlis');
  const list = document.getElementById('saved-kundli-list');
  if (!section || !list) return;

  const saved = getSavedKundlis();
  section.hidden = false;
  list.replaceChildren();

  if (!saved.length) {
    list.textContent = 'अभी कोई Kundli सेव नहीं है।';
    return;
  }

  saved.forEach(item => {
    const card = document.createElement('div');
    card.style.cssText = 'padding:12px;margin:10px 0;border:1px solid #b99a55;border-radius:10px';

    const title = document.createElement('strong');
    title.textContent = item.name || 'बिना नाम की Kundli';

    const details = document.createElement('p');
    details.textContent = `${item.day}/${item.month}/${item.year} • ${item.place || ''}`;

    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'खोलें';
    open.style.marginRight = '10px';
    open.addEventListener('click', () => {
      const params = new URLSearchParams({
        app: '1',
        name: item.name || '',
        gender: item.gender || '',
        day: String(item.day || ''),
        month: String(item.month || ''),
        year: String(item.year || ''),
        hour: String(item.hour || '0'),
        min: String(item.min || '0'),
        sec: String(item.sec || '0'),
        place: item.place || '',
        lat: String(item.lat ?? ''),
        lng: String(item.lng ?? ''),
        tz: item.tz || ''
      });
      window.location.href = `${window.location.pathname}?${params}`;
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'हटाएँ';
    remove.addEventListener('click', () => {
      if (!confirm('क्या यह Kundli हटानी है?')) return;
      localStorage.setItem(
        SAVED_KUNDLIS_KEY,
        JSON.stringify(getSavedKundlis().filter(x => x.id !== item.id))
      );
      renderSavedKundlis();
    });

    card.append(title, details, open, remove);
    list.appendChild(card);
  });
}

if (appMode) renderSavedKundlis();
let lastErrors = {} // last validation errors (to re-render on language switch)
let selectedPlace = null // place picked from search results: {name, admin1, country, latitude, longitude, timezone}
let lastResults = [] // current search results (array of places)
let lastNoteKey = null // key of the currently shown search note (for language switching)
let lastSearch = { at: 0, query: '' } // tiny cooldown so rapid repeats don't hit the free API

// अक्षांश-देशांतर भरते ही समय-क्षेत्र अपने-आप (Open-Meteo — देखें src/tzauto.js)।
const tzAutoNote = document.querySelector('#tz-auto-note')
attachTimezoneAutofill({
  latEl: document.querySelector('#f-lat'),
  lonEl: document.querySelector('#f-lon'),
  tzEl: document.querySelector('#f-tz'),
  onState(state) {
    tzAutoNote.hidden = !state
    tzAutoNote.classList.toggle('ok', state === 'filled')
    if (state) {
      tzAutoNote.dataset.i18n = `tz.auto.${state}`
      tzAutoNote.textContent = t(`tz.auto.${state}`)
    } else {
      tzAutoNote.removeAttribute('data-i18n')
      tzAutoNote.textContent = ''
    }
  },
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const toInt = (s) => (s === '' ? NaN : Number(s))

// 7.037 → "7°02'" (degrees + arcminutes within the sign)
function formatDegMin(deg) {
  let d = Math.floor(deg)
  let m = Math.floor((deg - d) * 60 + 0.5)
  if (m === 60) {
    d += 1
    m = 0
  }
  return `${d}°${String(m).padStart(2, '0')}'`
}

// 0.5498 → "0°32'59\"" (degrees + minutes + seconds within the sign)
function formatDegMinSec(deg) {
  let d = Math.floor(deg)
  let m = Math.floor((deg - d) * 60)
  let s = Math.round(((deg - d) * 60 - m) * 60)
  if (s === 60) {
    s = 0
    m += 1
  }
  if (m === 60) {
    m = 0
    d += 1
  }
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`
}

// Birth timezone is inferred from the selected birth place; manual timezone is fallback.
function resolveZone(values) {
  if (values.selectedPlace && values.selectedPlace.timezone) return values.selectedPlace.timezone
  if (values.manual.tz !== '') return values.manual.tz
  return null
}

// Local birth time → UTC + the offset that was applied (null if impossible).
function computeConversion(values) {
  const zone = resolveZone(values)
  if (!zone) return null
  try {
    const birth = {
      year: Number(values.year),
      month: Number(values.month),
      day: Number(values.day),
      hour: Number(values.hour),
      minute: Number(values.minute),
      second: values.second === '' ? 0 : Number(values.second),
    }
    return { zone, ...wallTimeToUtc(birth, zone) }
  } catch (err) {
    console.error('Time conversion failed:', err)
    return null
  }
}

// The WASM ephemeris is heavy; load it once, on the first calculation.
let swePromise = null
function ensureEphemeris() {
  if (!swePromise) swePromise = initEphemeris()
  return swePromise
}

// Latitude/longitude for the chart (manual fields win — same as validation).
function resolveCoordinates(values) {
  const manualUsed =
    values.manual.lat !== '' && values.manual.lon !== '' && values.manual.tz !== ''
  if (manualUsed) {
    return { latitude: Number(values.manual.lat), longitude: Number(values.manual.lon) }
  }
  if (values.selectedPlace) {
    return { latitude: values.selectedPlace.latitude, longitude: values.selectedPlace.longitude }
  }
  return null
}

// Little info lines for the South chart's centre box (English chart text).
function chartMeta(values) {
  const pad = (n) => String(n).padStart(2, '0')
  return {
    name: values.name,
    dateText: `${Number(values.day)} ${monthEn(Number(values.month))} ${Number(values.year)}`,
    timeText: `${pad(Number(values.hour))}:${pad(Number(values.minute))}:${pad(values.second === '' ? 0 : Number(values.second))}`,
    placeText: values.selectedPlace ? values.selectedPlace.name : values.place,
  }
}

// The Bhava Chalit chart frame — planets placed in cusp-based (Placidus) houses.
function chalitChartFrame(kundli) {
  if (!kundli.chalit) return null
  return {
    ascendant: kundli.ascendant,
    planets: kundli.planets.map((p) => ({ ...p, house: kundli.chalit.houses[p.key] || p.house })),
  }
}

// Date (UTC parts) in the active language, e.g. "12 मई 2027".
function fmtDate(ms) {
  const d = new Date(ms)
  return `${d.getUTCDate()} ${t('month.' + (d.getUTCMonth() + 1))} ${d.getUTCFullYear()}`
}

// A small dasha table: [Lord, From, To, now-marker].
function dashaTable(rows, currentIdx, firstHeader) {
  const table = document.createElement('table')
  table.className = 'kundli-table dasha-table'
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  for (const text of [firstHeader, t('dasha.from'), t('dasha.to'), '']) {
    const th = document.createElement('th')
    th.textContent = text
    headerRow.append(th)
  }
  thead.append(headerRow)
  table.append(thead)
  const tbody = document.createElement('tbody')
  rows.forEach((row, i) => {
    const tr = document.createElement('tr')
    if (i === currentIdx) tr.className = 'current'
    const cells = [grahaLabel(row.key), fmtDate(row.fromMs), fmtDate(row.toMs), i === currentIdx ? t('dasha.now') : '']
    for (const text of cells) {
      const td = document.createElement('td')
      td.textContent = text
      tr.append(td)
    }
    tbody.append(tr)
  })
  table.append(tbody)
  return table
}

// Save the current chart as a PNG (SVG → canvas → PNG download, Phase 8).
function downloadChartPng(values, onError) {
  const svg = document.querySelector('.chart-box svg')
  if (!svg) {
    if (onError) onError()
    return
  }
  const clone = svg.cloneNode(true)
  clone.setAttribute('font-family', "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif")
  const xml = new XMLSerializer().serializeToString(clone)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))
  const img = new Image()
  img.onload = () => {
    try {
      const size = 1080 // 3× for a crisp PNG
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, size, size)
      ctx.drawImage(img, 0, 0, size, size)
      canvas.toBlob((blob) => {
        if (!blob) {
          if (onError) onError()
          return
        }
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = values.chartStyle === 'south' ? 'kundli-south.png' : 'kundli-north.png'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      }, 'image/png')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  img.onerror = () => {
    console.error('Chart PNG export failed')
    URL.revokeObjectURL(url)
    if (onError) onError()
  }
  img.src = url
}

// Plain-text version of the results (for the Copy button, Phase 8).
// फलादेश page का link — वही prefill format जो prefill.js पढ़ता है.
function phalQuery(values, conversion, coords) {
  const q = new URLSearchParams()
  if (values.name) q.set('name', values.name)
  if (values.gender) q.set('gender', values.gender)
  q.set('day', values.day)
  q.set('month', values.month)
  q.set('year', values.year)
  q.set('hour', values.hour)
  q.set('min', values.minute)
  q.set('sec', values.second === '' ? '0' : values.second)
  if (values.place) q.set('place', values.place)
  if (coords) { q.set('lat', String(coords.latitude)); q.set('lng', String(coords.longitude)) }
  if (conversion?.zone) q.set('tz', conversion.zone)
  return q
}
function phalUrl(values, conversion, coords) {
  return `/kundli/phal/?${phalQuery(values, conversion, coords).toString()}`
}
// पुरानी सिर्फ़-कुंडली छपाई — अब किसी बटन से नहीं जुड़ी (टास्क 06-ख), पर code बचा है
function printChartOnly() {
  window.print()
}

// विस्तृत फलादेश का online section — JS chunk तभी load होता है जब जातक यहाँ तक
// scroll करे (देखें beginPhalOnline). जो वहाँ तक नहीं जाता, उसके लिए कुछ नहीं.
function beginPhalOnline(host, values, conversion, coords) {
  const start = async () => {
    // host के हिसाब से एक बार — page दोबारा render हो तो नया host ख़ुद mount होगा
    if (host.dataset.phalMounted) return
    host.dataset.phalMounted = '1'
    try {
      const { mountPhalOnline } = await import('./phal/online.js')
      // page दोबारा render हुआ हो तो जो host अभी DOM में है उसी में भरो
      const target = document.querySelector('#phal-online')
      if (!target || target.dataset.phalMountedFinal) return
      target.dataset.phalMountedFinal = '1'
      await mountPhalOnline(target, {
        search: `?${phalQuery(values, conversion, coords).toString()}`,
        pdfHref: `${phalUrl(values, conversion, coords)}&print=1`,
        name: values.name,
        hint: t('phal.onlineHint'),
        hindiOnlyNote: getLang() === 'en' ? t('phal.englishNote') : '',
      })
    } catch (err) {
      console.error('phal online failed', err)
      const target = document.querySelector('#phal-online') || host
      target.innerHTML = '<p class="po-note">विस्तृत फलादेश यहाँ नहीं खुल सका — ऊपर दिए बटन से PDF खोलें।</p>'
    }
  }
  // टास्क 06-ख: कुंडली बनते ही पूरा फलादेश नीचे खुला दिखे — scroll का इंतज़ार नहीं।
  start()
}

function buildDetailsText(values) {
  const k = values.kundli
  const meta = chartMeta(values)
  const lines = ['कुंडली / Kundli', '']
  if (values.name) lines.push(`${t('summary.name')}: ${values.name}`)
  lines.push(`${t('summary.date')}: ${meta.dateText}`)
  lines.push(`${t('summary.time')}: ${meta.timeText}`)
  lines.push(`${t('summary.place')}: ${meta.placeText}`)
  lines.push(`${t('summary.lagna')}: ${rashiLabel(k.ascendant.rashi)}`)
  lines.push(`${t('summary.ayanamsa')}: ${formatDegMin(k.ayanamsa)}`)
  lines.push('')
  k.planets.forEach((p) => {
    lines.push(
      `${grahaLabel(p.key)} — ${rashiLabel(p.rashi)} — ${formatDegMinSec(p.degInSign)} — ` +
        `${nakshatraLabel(p.nakshatra)} ${t('table.pada')} ${p.pada} — ${t('table.house')} ${p.house}` +
        (p.retro ? ` — ${t('k.retro')}` : '')
    )
  })
  return lines.join('\n')
}

// ---------------------------------------------------------------------------
// Language (Hindi default ⇄ English)
// ---------------------------------------------------------------------------
// 12 month chips (a radio group) — easier to tap on phones than a dropdown.
function buildMonthChips() {
  const fill = (id, values, placeholder) => {
    const el = document.getElementById(id);
    el.replaceChildren();

    const first = document.createElement('option');
    first.value = '';
    first.textContent = placeholder;
    el.append(first);

    values.forEach(value => {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = String(value).padStart(2, '0');
      el.append(option);
    });
  };

  fill('f-month-select', Array.from({length: 12}, (_, i) => i + 1), 'महीना चुनें');
  fill('f-year', Array.from({length: 227}, (_, i) => 2026 - i), 'वर्ष चुनें');
  fill('f-day', Array.from({length: 31}, (_, i) => i + 1), 'दिन चुनें');
  fill('f-hour', Array.from({length: 12}, (_, i) => i + 1), 'Hour');
  fill('f-minute', Array.from({length: 60}, (_, i) => i), 'Minute');
  fill('f-second', Array.from({length: 60}, (_, i) => i), 'Second');

  const month = document.getElementById('f-month-select');
  const year = document.getElementById('f-year');
  const day = document.getElementById('f-day');

  function updateDays() {
    const m = Number(month.value);
    const y = Number(year.value);
    if (!m || !y) return;

    const oldDay = Number(day.value);
    const total = new Date(y, m, 0).getDate();

    fill('f-day', Array.from({length: total}, (_, i) => i + 1), 'दिन चुनें');

    if (oldDay >= 1 && oldDay <= total) {
      day.value = String(oldDay);
    }
  }

  month.addEventListener('change', updateDays);
  year.addEventListener('change', updateDays);

  document.getElementById('f-second').value = '0';

  
  document.getElementById('f-hour').addEventListener('change', () => {
    const next = document.getElementById('f-minute');
    next.focus();
    next.click();
  });

  document.getElementById('f-minute').addEventListener('change', () => {
    const next = document.getElementById('f-second');
    next.focus();
    next.click();
  });

  document.getElementById('f-second').addEventListener('change', () => {
    const next = document.getElementById('f-period');
    next.focus();
    next.click();
  });
}


function updateMonthLabels() {
  const el = document.getElementById('f-month-select');
  [...el.options].forEach((option, i) => {
    if (i > 0) option.textContent = months()[i - 1];
  });
}
function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n)
  })
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder)
  })

  updateMonthLabels()
  langToggle.textContent = t('lang.switchTo')
  if (!searchNote.hidden && lastNoteKey) searchNote.textContent = t(lastNoteKey)
  renderConfirm()

  // Keep visible errors / summary in the current language as well.
  if (Object.keys(lastErrors).length > 0) showErrors(lastErrors)
  if (lastValues) showSummary(lastValues, false)
}
// ---------------------------------------------------------------------------
// Read the form (the shared validation rules live in src/birthvalidate.js —
// one copy used by this page, /match/ and the homepage Kundli mini-widget)
// ---------------------------------------------------------------------------
function readForm() {
  const raw = (id) => document.getElementById(id).value.trim()
  const checkedGender = document.querySelector('input[name="gender"]:checked')
  return {
    name: raw('f-name'),
    gender: checkedGender ? checkedGender.value : '',
    day: raw('f-day'),
    month: raw('f-month-select'),
    year: raw('f-year'),
    hour: raw('f-hour') === '' ? '' : String((Number(raw('f-hour')) % 12) + (document.getElementById('f-period').value === 'PM' ? 12 : 0)),
    minute: raw('f-minute'),
    second: raw('f-second'),
    offset: '',
    place: raw('f-place'),
    selectedPlace,
    manual: { lat: raw('f-lat'), lon: raw('f-lon'), tz: raw('f-tz') },
  }
}

function showErrors(errors) {
  document.querySelectorAll('.err').forEach((el) => {
    el.textContent = ''
  })
  document.querySelectorAll('.has-error').forEach((el) => el.classList.remove('has-error'))

  Object.entries(errors).forEach(([key, message]) => {
    const errEl = document.getElementById(`err-${key}`)
    if (!errEl) return
    errEl.textContent = message
    const field = errEl.closest('.field')
    if (field) field.classList.add('has-error')
  })
}

// ---------------------------------------------------------------------------
// Summary card (temporary until real results arrive in phases 5–8)
// ---------------------------------------------------------------------------
function showSummary(values, scroll) {
  const pad = (n) => String(n).padStart(2, '0')
  const dateText = `${toInt(values.day)} ${t('month.' + toInt(values.month))} ${toInt(values.year)}`
  const timeText = `${pad(toInt(values.hour))}:${pad(toInt(values.minute))}:${pad(values.second === '' ? 0 : toInt(values.second))}`

  output.hidden = false
  output.replaceChildren()

  const card = document.createElement('div')
  card.className = 'card summary'
  if (values.kundli && !values.kundli.error) {
    // Print/PDF letter-head: title + both site links inside a neat box.
    const printHead = document.createElement('div')
    printHead.className = 'print-only print-head'
    const printTitle = document.createElement('p')
    printTitle.className = 'print-title'
    printTitle.textContent = 'कुंडली / Kundli'
    const printLinks = document.createElement('p')
    printLinks.className = 'print-links'
    const siteLink = document.createElement('a')
siteLink.href = 'https://panditsuman01.github.io/kundli/'
siteLink.textContent = 'ASTRO SUMAN PANDIT'

const linksSep = document.createTextNode(' · ')

const kundliLink = document.createElement('a')
kundliLink.href = 'https://panditsuman01.github.io/kundli/'
kundliLink.textContent = 'ASTRO SUMAN PANDIT - जन्म कुंडली'

printLinks.append(siteLink, linksSep, kundliLink)
    card.append(printHead)
  }

  const heading = document.createElement('h2')
  heading.className = 'summary-title'
  heading.textContent = t('summary.title')
  card.append(heading)

  const list = document.createElement('dl')
  const addRow = (label, value) => {
    const dt = document.createElement('dt')
    dt.textContent = label
    const dd = document.createElement('dd')
    dd.textContent = value
    list.append(dt, dd)
  }
  addRow(t('summary.name'), values.name || '—')
  addRow(t('summary.gender'), t(`gender.${values.gender}`))
  addRow(t('summary.date'), dateText)
  addRow(t('summary.time'), timeText)

  // UTC conversion details (Phase 4).
  const conv = values.converted
  if (conv) {
    let tzText
    if (parseUtcOffset(conv.zone) !== null) {
      tzText = `UTC${conv.offsetText}`
    } else {
      tzText = `${conv.zone} (UTC${conv.offsetText})`
    }
    addRow(t('summary.tz'), tzText)
    const u = conv.utc
    addRow(
      t('summary.utc'),
      `${u.day} ${t('month.' + u.month)} ${u.year}, ${pad(u.hour)}:${pad(u.minute)}:${pad(u.second)} UTC`
    )
  }

  // Location row(s): the picked place if any, plus coordinates + timezone.
  const place = values.selectedPlace
  const placeLabel = place
    ? [place.name, place.admin1, place.country].filter(Boolean).join(', ')
    : values.place
  addRow(t('summary.place'), placeLabel || '—')

  const manualUsed =
    values.manual && values.manual.lat !== '' && values.manual.lon !== '' && values.manual.tz !== ''
  if (manualUsed) {
    addRow(t('summary.coords'), `${values.manual.lat}, ${values.manual.lon} · ${values.manual.tz}`)
  } else if (place) {
    addRow(t('summary.coords'), `${place.latitude}, ${place.longitude} · ${place.timezone}`)
  }
  card.append(list)

  // The calculated chart (Phase 5): lagna, ayanamsa + a compact planet list.
  const kundli = values.kundli
  if (kundli && !kundli.error) {
    const asc = kundli.ascendant
    addRow(t('summary.lagna'), `${rashiLabel(asc.rashi)} · ${formatDegMin(asc.degInSign)}`)
    addRow(t('summary.ayanamsa'), formatDegMin(kundli.ayanamsa))

    // Charts: D1 + Navamsa (D9) side by side, plus Bhava Chalit.
    const chartWrap = document.createElement('div')
    chartWrap.className = 'chart-wrap'
    const toggleBar = document.createElement('div')
    toggleBar.className = 'chart-toggle'
    const northBtn = document.createElement('button')
    northBtn.type = 'button'
    northBtn.dataset.style = 'north'
    northBtn.textContent = t('chart.north')
    const southBtn = document.createElement('button')
    southBtn.type = 'button'
    southBtn.dataset.style = 'south'
    southBtn.textContent = t('chart.south')
    const chartGrid = document.createElement('div')
    chartGrid.className = 'chart-grid'
    const d9 = navamsaKundli(kundli)
    const chalitFrame = chalitChartFrame(kundli)
    const makeCell = (captionKey, build) => {
      const cell = document.createElement('div')
      cell.className = 'chart-cell'
      const caption = document.createElement('p')
      caption.className = 'chart-caption'
      caption.textContent = t(captionKey)
      const box = document.createElement('div')
      box.className = 'chart-box'
      box.append(build())
      cell.append(caption, box)
      return cell
    }
    const paintChart = () => {
      const south = values.chartStyle === 'south'
      chartGrid.replaceChildren()
      chartGrid.append(
        makeCell('chart.d1', () =>
          south ? buildSouthChart(kundli, chartMeta(values), { varga: 'D1' }) : buildNorthChart(kundli, { varga: 'D1' })
        ),
        makeCell('chart.d9', () =>
          south ? buildSouthChart(d9, chartMeta(values), { varga: 'D9' }) : buildNorthChart(d9, { varga: 'D9' })
        )
      )
      if (chalitFrame) {
        chartGrid.append(
          makeCell('chart.chalit', () =>
            buildNorthChart(chalitFrame, {
              houseRashis: kundli.chalit.houseSigns,
              ascMarker: false,
              varga: 'CHALIT',
            })
          )
        )
      }
      northBtn.classList.toggle('active', !south)
      southBtn.classList.toggle('active', south)
      northBtn.setAttribute('aria-pressed', String(!south))
      southBtn.setAttribute('aria-pressed', String(south))
    }
    northBtn.addEventListener('click', () => {
      values.chartStyle = 'north'
      paintChart()
    })
    southBtn.addEventListener('click', () => {
      values.chartStyle = 'south'
      paintChart()
    })
    toggleBar.append(northBtn, southBtn)
    chartWrap.append(toggleBar, chartGrid)
    card.append(chartWrap)
    paintChart()

    // Full bilingual planet table (Phase 8).
    const tableTitle = document.createElement('p')
    tableTitle.className = 'kundli-table-title'
    tableTitle.textContent = t('summary.planets')
    const tableWrap = document.createElement('div')
    tableWrap.className = 'table-wrap'
    const table = document.createElement('table')
    table.className = 'kundli-table planet-table'
    const thead = document.createElement('thead')
    const headerRow = document.createElement('tr')
    for (const key of ['table.planet', 'table.rashi', 'table.degree', 'table.nakshatra', 'table.house', 'table.retro']) {
      const th = document.createElement('th')
      th.textContent = t(key)
      headerRow.append(th)
    }
    thead.append(headerRow)
    table.append(thead)
    const tbody = document.createElement('tbody')
    const addPlanetRow = (nameText, body) => {
      const tr = document.createElement('tr')
      const cells = [
        nameText,
        rashiLabel(body.rashi),
        formatDegMinSec(body.degInSign),
        `${nakshatraLabel(body.nakshatra)} · ${t('table.pada')} ${body.pada}`,
        String(body.house),
        body.retro ? t('k.retro') : '—',
      ]
      for (const cellText of cells) {
        const td = document.createElement('td')
        td.textContent = cellText
        tr.append(td)
      }
      return tr
    }
    tbody.append(addPlanetRow(t('table.asc'), kundli.ascendant))
    kundli.planets.forEach((p) => tbody.append(addPlanetRow(grahaLabel(p.key), p)))
    table.append(tbody)
    tableWrap.append(table)
    card.append(tableTitle, tableWrap)

    // Vimshottari Dasha (from the Moon's nakshatra).
    const moon = kundli.planets.find((p) => p.key === 'moon')
    if (moon && values.converted) {
      const u = values.converted.utc
      const birthMs = Date.UTC(u.year, u.month - 1, u.day, u.hour, u.minute, u.second)
      const dasha = computeVimshottari(moon.longitude, birthMs)
      const dashaTitle = document.createElement('p')
      dashaTitle.className = 'kundli-table-title'
      dashaTitle.textContent = t('summary.dasha')
      const dashaWrap = document.createElement('div')
      dashaWrap.className = 'table-wrap'
      dashaWrap.append(dashaTable(dasha.mahadashas, dasha.currentIdx, t('dasha.md')))
      const md = dasha.mahadashas[dasha.currentIdx]
      const ad = dasha.antardashas[dasha.currentAdIdx]
      const nowLine = document.createElement('p')
      nowLine.className = 'note dasha-now'
      nowLine.textContent = `${t('dasha.nowLine')}${grahaLabel(md.key)} ${t('dasha.md')} / ${grahaLabel(ad.key)} ${t('dasha.ad')} (${fmtDate(ad.toMs)} ${t('dasha.till')})`
      const adTitle = document.createElement('p')
      adTitle.className = 'kundli-table-title'
      adTitle.textContent = `${t('dasha.ad')} — ${grahaLabel(md.key)} ${t('dasha.md')}`
      const adWrap = document.createElement('div')
      adWrap.className = 'table-wrap'
      adWrap.append(dashaTable(dasha.antardashas, dasha.currentAdIdx, t('dasha.ad')))
      const dashaBasis = document.createElement('p')
      dashaBasis.className = 'note'
      dashaBasis.textContent = t('dasha.basis')
      card.append(dashaTitle, dashaWrap, nowLine, adTitle, adWrap, dashaBasis)
    }

    // फलादेश के params (तीनों PDF बटन इसी का इस्तेमाल करते हैं)
    const phalCoords = resolveCoordinates(values)
    const phalConv = computeConversion(values)

    // Actions: PNG / Print / Copy details (Phase 8).
    const actions = document.createElement('div')
    actions.className = 'actions'
    const actionMsg = document.createElement('p')
    actionMsg.className = 'note'
    actionMsg.setAttribute('aria-live', 'polite')
    actionMsg.hidden = true
    const pngBtn = document.createElement('button')
    pngBtn.type = 'button'
    pngBtn.className = 'secondary'
    pngBtn.dataset.action = 'png'
    pngBtn.textContent = t('btn.downloadPng')
    pngBtn.addEventListener('click', () =>
      downloadChartPng(values, () => {
        actionMsg.textContent = t('msg.pngFailed')
        actionMsg.hidden = false
      })
    )
    const printBtn = document.createElement('button')
    printBtn.type = 'button'
    printBtn.className = 'secondary'
    printBtn.dataset.action = 'print'
    printBtn.textContent = t('btn.phalPdfSave')
    // पहला बटन अब वही देता है जो बाक़ी दो: फलादेश सहित PDF (नई tab, print=1)
    printBtn.addEventListener('click', () => {
      if (phalCoords && phalConv) {
        window.open(`${phalUrl(values, phalConv, phalCoords)}&print=1`, '_blank', 'noopener')
      } else {
        printChartOnly()
      }
    })
    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'secondary'
    copyBtn.dataset.action = 'copy'
    copyBtn.textContent = t('btn.copy')
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildDetailsText(values))
        actionMsg.textContent = t('msg.copied')
      } catch (err) {
        console.error('Copy failed:', err)
        actionMsg.textContent = t('msg.copyFailed')
      }
      actionMsg.hidden = false
    })
    const pdfHint = document.createElement('p')
    pdfHint.className = 'note pdf-hint'
    pdfHint.textContent = t('actions.pdfHint')
    actions.append(pngBtn, printBtn, copyBtn, actionMsg, pdfHint)
    card.append(actions)

    // 📄 विस्तृत फलादेश (PDF) — नई tab में पूरा पराशरी फलादेश
    if (phalCoords && phalConv) {
      const phalBox = document.createElement('div')
      phalBox.className = 'phal-cta'
      const phalLink = document.createElement('a')
      phalLink.className = 'phal-btn'
      phalLink.dataset.action = 'phal'
      phalLink.target = '_blank'
      phalLink.rel = 'noopener'
      phalLink.href = `${phalUrl(values, phalConv, phalCoords)}&print=1`
      phalLink.textContent = t('btn.phal')
      const phalHint = document.createElement('p')
      phalHint.className = 'note phal-hint'
      phalHint.textContent = t('phal.hint')
      phalBox.append(phalLink, phalHint)
      card.append(phalBox)
    }
  }

  const note = document.createElement('p')
  note.className = 'note summary-note'
  if (values.kundliError) {
    note.textContent = t('summary.engineError')
  } else if (kundli && kundli.error === 'polar') {
    note.textContent = t('err.polar')
  } else if (values.kundliPending) {
    note.textContent = t('summary.calculating')
  } else {
    note.textContent = t('summary.note')
    note.classList.add('summary-note-ok') // print/PDF में यह लाइन छिपती है
  }
  card.append(note)

  output.append(card)

  // विस्तृत फलादेश — मौजूदा result के नीचे, screen-लगाव में (कोई ऊपरी हिस्सा नहीं बदलता)
  const onlineCoords = resolveCoordinates(values)
  const onlineConv = computeConversion(values)
  if (onlineCoords && onlineConv && !values.kundliError) {
    const host = document.createElement('section')
    host.id = 'phal-online'
    host.className = 'phal-online'
    host.innerHTML = '<p class="po-note">विस्तृत फलादेश यहाँ खुलेगा…</p>'
    output.append(host)
    beginPhalOnline(host, values, onlineConv, onlineCoords)
  }

  // scrollIntoView is not available in every environment (e.g. test runners)
  if (scroll && typeof output.scrollIntoView === 'function') {
    output.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
langToggle.addEventListener('click', () => {
  setLang(getLang() === 'hi' ? 'en' : 'hi')
  applyLanguage()
})

function setNote(key) {
  lastNoteKey = key
  searchNote.hidden = !key
  searchNote.textContent = key ? t(key) : ''
}

function displayName(place) {
  return [place.name, place.admin1, place.country].filter(Boolean).join(', ')
}

function renderResults() {
  resultsBox.replaceChildren()
  resultsBox.hidden = lastResults.length === 0
  lastResults.forEach((place) => {
    const item = document.createElement('button')
    item.type = 'button'
    item.className = 'result-item' + (place === selectedPlace ? ' selected' : '')
    item.textContent = displayName(place)
    item.addEventListener('click', () => {
      selectedPlace = place
      setNote(null)
      renderConfirm()
      renderResults()
      resultsBox.hidden = true // hide the suggestion list once picked
    })
    resultsBox.append(item)
  })
}

function renderConfirm() {
  placeConfirm.hidden = !selectedPlace
  if (selectedPlace) {
    const p = selectedPlace
    placeConfirm.textContent =
      `✔ ${t('search.selected')}: ${displayName(p)} · ${p.latitude}, ${p.longitude} · ${p.timezone}`
  }
}

async function runSearch() {
  const query = placeInput.value.trim()
  if (!query) {
    setNote('search.enterName')
    return
  }

  // Small cooldown between identical searches — polite to the free API.
  const now = Date.now()
  if (query === lastSearch.query && now - lastSearch.at < 300) return
  lastSearch = { at: now, query }

  searchBtn.disabled = true
  setNote('search.busy')
  try {
    lastResults = await searchPlace(query, 8)
    if (lastResults.length === 0) {
      resultsBox.hidden = true
      setNote('search.none')
    } else {
      setNote(null)
      renderResults()
    }
  } catch (err) {
    console.error(err)
    resultsBox.hidden = true
    setNote('search.error')
  } finally {
    searchBtn.disabled = false
  }
}

searchBtn.addEventListener('click', runSearch)

// Enter in the place field runs the search (instead of submitting the form).
placeInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    runSearch()
  }
})

// Editing the place text invalidates a previously picked place.
placeInput.addEventListener('input', () => {
  if (selectedPlace) {
    selectedPlace = null
    renderConfirm()
  }
})

// The full submit journey (validate → convert → show → calculate). Shared by
// the form's own submit button and by the URL pre-fill auto-run below, so a
// link from the homepage widget takes exactly the same path as a manual submit.
async function submitForm() {
  const values = readForm()
  const errors = validateBirth(values)
  lastErrors = errors
  showErrors(errors)

  if (Object.keys(errors).length > 0) {
    lastValues = null
    output.hidden = true
    if (errors.manual) manualBox.open = true // make sure the error is visible
    const firstInvalid = form.querySelector('.has-error input, .has-error select')
    if (firstInvalid) firstInvalid.focus()
    return
  }

  values.converted = computeConversion(values)
  values.kundli = null
  values.kundliPending = true
  lastValues = values
  showSummary(values, true)
  // The chart itself: loads the WASM engine on first use, then calculates.
  try {
    const swe = await ensureEphemeris()
    const coords = resolveCoordinates(values)
    if (coords && values.converted) {
      values.kundli = computeKundli(swe, {
        utc: values.converted.utc,
        ...coords,
        nodeType: 'mean',
      })
    }
  } catch (err) {
    console.error('Chart calculation failed:', err)
    swePromise = null // allow a retry on the next attempt
    values.kundliError = true
  } finally {
    if (values.kundli && !values.kundliError) saveCurrentKundli(values)
    renderSavedKundlis()
    values.kundliPending = false
    if (lastValues === values) showSummary(values, false)
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  submitForm()
})

// ---------------------------------------------------------------------------
// URL pre-fill — one-click links from the homepage Kundli widget, e.g.
//   /?name=…&gender=…&day=…&month=…&year=…&hour=…&min=…&sec=…
//    &place=…&lat=…&lng=…&tz=…   (full list in src/prefill.js)
// Fills whatever arrived; the caller (Start, below) then auto-runs the
// calculation when all required values are present and valid. A plain visit
// without parameters changes nothing at all.
// ---------------------------------------------------------------------------
function applyBirthPrefill(parsed) {
  const setVal = (id, value) => {
    if (value !== '') document.getElementById(id).value = value
  }
  setVal('f-name', parsed.name)
  if (parsed.gender) {
    const el = document.querySelector(`input[name="gender"][value="${parsed.gender}"]`)
    if (el) el.checked = true
  }
  if (parsed.month) {
  document.getElementById('f-month-select').value = parsed.month
}
  
  setVal('f-day', parsed.day)
  setVal('f-year', parsed.year)
  if (parsed.hour !== '') {
  const hour24 = Number(parsed.hour)
  setVal('f-hour', String(hour24 % 12 || 12))
  document.getElementById('f-period').value = hour24 >= 12 ? 'PM' : 'AM'
}
  setVal('f-minute', parsed.minute)
  setVal('f-second', parsed.second)

  // A place arrived as a picked search result: name + coordinates + timezone.
  const lat = Number(parsed.lat)
  const lng = Number(parsed.lng)
  if (parsed.place && parsed.lat !== '' && parsed.lng !== '' && parsed.tz && Number.isFinite(lat) && Number.isFinite(lng)) {
    setVal('f-place', parsed.place)
    selectedPlace = { name: parsed.place, latitude: lat, longitude: lng, timezone: parsed.tz }
    renderConfirm()
  } else if (parsed.place) {
    setVal('f-place', parsed.place)
  }
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
// URL pre-fill first (an English link should render English from the start).
const prefill = parseBirthParams(window.location.search)
if (prefill.lang) setLang(prefill.lang)

buildMonthChips()
applyLanguage()

if (prefill.any) {
  applyBirthPrefill(prefill)
  // Auto-run only when every required value arrived — nothing left to type.
  if (Object.keys(validateBirth(readForm())).length === 0) submitForm()
}
if (!appMode) {
// ASTRO SUMAN PANDIT - Booking Services
const bookingServices = [
  ["Online Basic Birth Kundli", "Free"],
  ["Detailed Birth Chart Report", "₹199"],
  ["Kundli Matching", "₹151"],
  ["Marriage Consultation", "₹301"],
  ["Career / Business Consultation", "₹301"],
  ["Personal Astrology Consultation (15 min)", "₹501"],
  ["Extended Astrology Consultation (30 min)", "₹901"]
];

const bookingHTML = `
<section style="max-width:1080px;margin:30px auto;padding:20px 16px;">
  <h2 style="text-align:center;color:#a94f05;">हमारी ज्योतिष सेवाएँ एवं बुकिंग</h2>
  <p style="text-align:center;">अपनी पसंद की सेवा चुनें और WhatsApp पर बुकिंग करें।</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
    ${bookingServices.map(([name, price]) => `
      <div style="background:white;border:1px solid #f0dcc4;border-radius:14px;padding:20px;text-align:center;box-shadow:0 3px 12px #0000000a;">
        <h3 style="color:#6d3a12;font-size:17px;">${name}</h3>
        <p style="font-size:23px;font-weight:bold;color:#a94f05;">${price}</p>
        <a href="https://wa.me/918986034443?text=${encodeURIComponent("नमस्ते, मुझे "+name+" सेवा बुक करनी है। फीस: "+price)}" target="_blank" rel="noopener"
          style="display:inline-block;background:#a94f05;color:white;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:bold;">
          बुकिंग करें
        </a>
      </div>
    `).join("")}
  </div>
</section>
`;

document.querySelector(".site-footer")?.insertAdjacentHTML("beforebegin", bookingHTML);
      
// ASTRO SUMAN PANDIT - Astrologer Profile
const astrologerProfileHTML = `
<section style="max-width:1080px;margin:35px auto;padding:25px 16px;text-align:center;">
  <h2 style="color:#a94f05;">हमारे ज्योतिष सलाहकार</h2>
  <img
    src="/kundli/file_00000000149482119cf4843cac43606a.png"
    alt="Kanhai Kumar - Astro Suman Pandit"
    style="width:220px;height:260px;object-fit:cover;border-radius:16px;border:3px solid #e8c99f;box-shadow:0 4px 15px #0002;"
  >
  <h2 style="color:#6d3a12;margin-bottom:6px;">KANHAI KUMAR</h2>
  <h3 style="color:#a94f05;margin-top:0;">Founder & Astrology Consultant</h3>
  <p>ASTRO SUMAN PANDIT के माध्यम से ज्योतिषीय सेवाएँ एवं परामर्श।</p>
</section>
`;

document.querySelector(".site-footer")?.insertAdjacentHTML("beforebegin", astrologerProfileHTML);
// ASTRO SUMAN PANDIT - About, Contact, Terms & Social Media

const extraWebsiteHTML = `
<section id="about-us" style="max-width:1080px;margin:30px auto;padding:25px 16px;text-align:center;">
  <h2 style="color:#a94f05;">About Us</h2>
  <p>ASTRO SUMAN PANDIT में आपका स्वागत है। हमारा उद्देश्य वैदिक ज्योतिष से जुड़ी जानकारी और परामर्श को सरल एवं सहज तरीके से उपलब्ध कराना है।</p>
  <p>हमारी वेबसाइट पर आप जन्म कुंडली, कुंडली मिलान, विवाह, करियर और व्यवसाय से संबंधित ज्योतिषीय परामर्श प्राप्त कर सकते हैं।</p>
  <p><strong>KANHAI KUMAR</strong><br>Founder & Astrology Consultant</p>
</section>

<section id="contact-us" style="max-width:1080px;margin:30px auto;padding:25px 16px;text-align:center;">
  <h2 style="color:#a94f05;">Contact Us</h2>
  <p>ज्योतिषीय परामर्श या बुकिंग से संबंधित सहायता के लिए WhatsApp पर संपर्क करें।</p>
  <a href="https://wa.me/918986034443?text=Namaste%2C%20mujhe%20ASTRO%20SUMAN%20PANDIT%20se%20sampark%20karna%20hai."
     target="_blank" rel="noopener"
     style="display:inline-block;background:#168b50;color:white;padding:12px 25px;border-radius:8px;text-decoration:none;font-weight:bold;">
     WhatsApp पर संपर्क करें
  </a>
</section>

<section id="terms-conditions" style="max-width:1080px;margin:30px auto;padding:25px 16px;">
  <h2 style="text-align:center;color:#a94f05;">Terms & Conditions</h2>
  <ul style="line-height:1.9;">
    <li>ज्योतिषीय सेवाएँ पारंपरिक मान्यताओं और व्याख्याओं पर आधारित हैं।</li>
    <li>ज्योतिषीय परामर्श किसी भी प्रकार की निश्चित भविष्यवाणी या परिणाम की गारंटी नहीं देता।</li>
    <li>जन्म कुंडली बनाने के लिए दी गई जन्म तारीख, समय और स्थान की जानकारी सही होना आवश्यक है।</li>
    <li>भुगतान वाली सेवाओं की फीस बुकिंग के समय बताई गई फीस के अनुसार होगी।</li>
    <li>बुकिंग, रद्दीकरण या अन्य सहायता के लिए WhatsApp पर संपर्क करें।</li>
    <li>ज्योतिषीय सलाह को चिकित्सा, कानूनी या वित्तीय विशेषज्ञ की सलाह का विकल्प न मानें।</li>
  </ul>
</section>

<section id="social-media" style="max-width:1080px;margin:30px auto;padding:25px 16px;text-align:center;">
  <h2 style="color:#a94f05;">Follow Us</h2>
  <p>सोशल मीडिया पर ASTRO SUMAN PANDIT से जुड़ें।</p>
  <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
    <a href="https://www.instagram.com/panditastrosuman/" target="_blank" rel="noopener"
       style="background:#b83280;color:white;padding:11px 18px;border-radius:8px;text-decoration:none;">📸 Instagram</a>
    <a href="https://www.facebook.com/profile.php?id=61583240425869" target="_blank" rel="noopener"
       style="background:#1877f2;color:white;padding:11px 18px;border-radius:8px;text-decoration:none;">f Facebook</a>
    <a href="https://youtube.com/@astrosumanpandit01" target="_blank" rel="noopener"
       style="background:#d92323;color:white;padding:11px 18px;border-radius:8px;text-decoration:none;">▶ YouTube</a>
  </div>
</section>

<nav style="max-width:1080px;margin:20px auto;padding:15px;text-align:center;display:flex;justify-content:center;gap:15px;flex-wrap:wrap;">
  <a href="#about-us">About Us</a>
  <a href="#contact-us">Contact Us</a>
  <a href="#terms-conditions">Terms & Conditions</a>
  <a href="#social-media">Social Media</a>
</nav>
`;

document.querySelector(".site-footer")?.insertAdjacentHTML("beforebegin", extraWebsiteHTML);
// ASTRO SUMAN PANDIT - Full Website Hindi / English Translation

function applyCustomWebsiteLanguage() {
  const english = getLang() === 'en';
  const sections = document.querySelectorAll('.wrap > section');

  // 1. Booking Services
  const booking = sections[0];
  if (booking) {
    booking.querySelector('h2').textContent = english ? 'Our Astrology Services & Booking' : 'हमारी ज्योतिष सेवाएँ एवं बुकिंग';
    booking.querySelector('p').textContent = english ? 'Choose your preferred service and book through WhatsApp.' : 'अपनी पसंद की सेवा चुनें और WhatsApp पर बुकिंग करें।';

    const namesHi = [
      'Online Basic Birth Kundli',
      'Detailed Birth Chart Report',
      'Kundli Matching',
      'Marriage Consultation',
      'Career / Business Consultation',
      'Personal Astrology Consultation (15 min)',
      'Extended Astrology Consultation (30 min)'
    ];
    const namesEn = [
      'Online Basic Birth Kundli',
      'Detailed Birth Chart Report',
      'Kundli Matching',
      'Marriage Consultation',
      'Career / Business Consultation',
      'Personal Astrology Consultation (15 min)',
      'Extended Astrology Consultation (30 min)'
    ];
    const namesHiDisplay = [
      'ऑनलाइन बेसिक जन्म कुंडली',
      'विस्तृत जन्म कुंडली रिपोर्ट',
      'कुंडली मिलान',
      'विवाह परामर्श',
      'करियर / व्यवसाय परामर्श',
      'व्यक्तिगत ज्योतिष परामर्श (15 मिनट)',
      'विस्तृत ज्योतिष परामर्श (30 मिनट)'
    ];

    booking.querySelectorAll('div[style*="background:white"]').forEach((card, i) => {
      if (namesEn[i]) card.querySelector('h3').textContent = english ? namesEn[i] : namesHiDisplay[i];
      const button = card.querySelector('a');
      if (button) button.textContent = english ? 'Book Now' : 'बुकिंग करें';
    });
  }

  // 2. Astrologer Profile
  const profile = sections[1];
  if (profile) {
    profile.querySelector('h2').textContent = english ? 'Our Astrology Consultant' : 'हमारे ज्योतिष सलाहकार';
    const headings = profile.querySelectorAll('h2');
    if (headings[1]) headings[1].textContent = 'KANHAI KUMAR';
    const role = profile.querySelector('h3');
    if (role) role.textContent = english ? 'Founder & Astrology Consultant' : 'संस्थापक एवं वैदिक ज्योतिष सलाहकार';
    const para = profile.querySelector('p');
    if (para) para.textContent = english
      ? 'Astrology services and consultations through ASTRO SUMAN PANDIT.'
      : 'ASTRO SUMAN PANDIT के माध्यम से ज्योतिषीय सेवाएँ एवं परामर्श।';
  }

  // 3. About Us
  const about = sections[2];
  if (about) {
    about.querySelector('h2').textContent = english ? 'About Us' : 'हमारे बारे में';
    const p = about.querySelectorAll('p');
    if (p[0]) p[0].textContent = english
      ? 'Welcome to ASTRO SUMAN PANDIT. Our aim is to make Vedic astrology information and consultation simple and accessible.'
      : 'ASTRO SUMAN PANDIT में आपका स्वागत है। हमारा उद्देश्य वैदिक ज्योतिष से जुड़ी जानकारी और परामर्श को सरल एवं सहज तरीके से उपलब्ध कराना है।';
    if (p[1]) p[1].textContent = english
      ? 'Our website offers birth kundli, kundli matching, marriage, career and business-related astrology consultations.'
      : 'हमारी वेबसाइट पर आप जन्म कुंडली, कुंडली मिलान, विवाह, करियर और व्यवसाय से संबंधित ज्योतिषीय परामर्श प्राप्त कर सकते हैं।';
  }

  // 4. Contact Us
  const contact = sections[3];
  if (contact) {
    contact.querySelector('h2').textContent = english ? 'Contact Us' : 'संपर्क करें';
    const p = contact.querySelector('p');
    if (p) p.textContent = english
      ? 'For astrology consultation or booking assistance, contact us on WhatsApp.'
      : 'ज्योतिषीय परामर्श या बुकिंग से संबंधित सहायता के लिए WhatsApp पर संपर्क करें।';
    const button = contact.querySelector('a');
    if (button) button.textContent = english ? 'Contact on WhatsApp' : 'WhatsApp पर संपर्क करें';
  }

  // 5. Terms & Conditions
  const terms = sections[4];
  if (terms) {
    terms.querySelector('h2').textContent = english ? 'Terms & Conditions' : 'नियम एवं शर्तें';
    const hi = [
      'ज्योतिषीय सेवाएँ पारंपरिक मान्यताओं और व्याख्याओं पर आधारित हैं।',
      'ज्योतिषीय परामर्श किसी भी प्रकार की निश्चित भविष्यवाणी या परिणाम की गारंटी नहीं देता।',
      'जन्म कुंडली बनाने के लिए दी गई जन्म तारीख, समय और स्थान की जानकारी सही होना आवश्यक है।',
      'भुगतान वाली सेवाओं की फीस बुकिंग के समय बताई गई फीस के अनुसार होगी।',
      'बुकिंग, रद्दीकरण या अन्य सहायता के लिए WhatsApp पर संपर्क करें।',
      'ज्योतिषीय सलाह को चिकित्सा, कानूनी या वित्तीय विशेषज्ञ की सलाह का विकल्प न मानें।'
    ];
    const en = [
      'Astrology services are based on traditional beliefs and interpretations.',
      'Astrological consultation does not guarantee definite predictions or outcomes.',
      'Please provide accurate date, time and place of birth for preparing a birth chart.',
      'Fees for paid services will be as displayed at the time of booking.',
      'For booking, cancellation or other assistance, please contact us on WhatsApp.',
      'Astrological advice is not a substitute for professional medical, legal or financial advice.'
    ];
    terms.querySelectorAll('li').forEach((li, i) => {
      li.textContent = english ? en[i] : hi[i];
    });
  }

  // 6. Social Media
  const social = sections[5];
  if (social) {
    social.querySelector('h2').textContent = english ? 'Follow Us' : 'हमसे जुड़ें';
    const p = social.querySelector('p');
    if (p) p.textContent = english
      ? 'Connect with ASTRO SUMAN PANDIT on social media.'
      : 'सोशल मीडिया पर ASTRO SUMAN PANDIT से जुड़ें।';
  }

  // Footer navigation links
  const footerNav = document.querySelector('.wrap > nav');
  if (footerNav) {
    const labels = english
      ? ['About Us', 'Contact Us', 'Terms & Conditions', 'Social Media']
      : ['हमारे बारे में', 'संपर्क करें', 'नियम एवं शर्तें', 'सोशल मीडिया'];
    footerNav.querySelectorAll('a').forEach((a, i) => {
      if (labels[i]) a.textContent = labels[i];
    });
  }
}

// भाषा बटन दबाने पर सभी नए सेक्शन भी बदलेंगे।
langToggle.addEventListener('click', applyCustomWebsiteLanguage);

// पहली बार वेबसाइट खुलने पर सही भाषा दिखाएँ।
applyCustomWebsiteLanguage();
function applyTopMenuLanguage() {
  const english = getLang() === 'en';
  const links = document.querySelectorAll('.mb-strip .mb-link');

  const labels = english
    ? ['Home', 'Birth Kundli', 'Vedic Astrology']
    : ['होम', 'जन्म कुंडली', 'वैदिक ज्योतिष'];

  links.forEach((link, i) => {
    if (labels[i]) link.textContent = labels[i];
  });
}

langToggle.addEventListener('click', applyTopMenuLanguage);
applyTopMenuLanguage();
// ASTRO SUMAN PANDIT - Customer Feedback Section
const reviewsHTML = `
<section id="customer-reviews" style="max-width:1080px;margin:30px auto;padding:25px 16px;text-align:center;background:#fffaf3;border-radius:16px;">
  <h2 id="review-title" style="color:#a94f05;">ग्राहकों के अनुभव</h2>
  <p id="review-intro">अपना अनुभव हमारे साथ साझा करें। आपका सुझाव हमारे लिए महत्वपूर्ण है।</p>
  <div style="max-width:550px;margin:20px auto;">
    <input id="review-name" type="text" placeholder="आपका नाम (वैकल्पिक)"
      style="width:100%;box-sizing:border-box;padding:13px;margin-bottom:12px;border:1px solid #e8c99f;border-radius:8px;">
    <textarea id="review-message" rows="4" placeholder="अपना अनुभव लिखें..."
      style="width:100%;box-sizing:border-box;padding:13px;border:1px solid #e8c99f;border-radius:8px;"></textarea>
    <button id="review-send" type="button"
      style="margin-top:14px;background:#168b50;color:white;padding:13px 25px;border:0;border-radius:8px;font-weight:bold;">
      WhatsApp पर अनुभव भेजें
    </button>
  </div>
  <p id="review-note" style="font-size:13px;color:#777;">आपकी अनुमति के बाद ही आपका अनुभव वेबसाइट पर प्रकाशित किया जाएगा।</p>
</section>
`;

document.querySelector('.site-footer')?.insertAdjacentHTML('beforebegin', reviewsHTML);

function applyReviewLanguage() {
  const en = getLang() === 'en';
  const title = document.getElementById('review-title');
  const intro = document.getElementById('review-intro');
  const name = document.getElementById('review-name');
  const message = document.getElementById('review-message');
  const send = document.getElementById('review-send');
  const note = document.getElementById('review-note');

  if (!title) return;
  title.textContent = en ? 'Customer Testimonials' : 'ग्राहकों के अनुभव';
  intro.textContent = en
    ? 'Share your experience with us. Your feedback matters.'
    : 'अपना अनुभव हमारे साथ साझा करें। आपका सुझाव हमारे लिए महत्वपूर्ण है।';
  name.placeholder = en ? 'Your name (optional)' : 'आपका नाम (वैकल्पिक)';
  message.placeholder = en ? 'Write your experience...' : 'अपना अनुभव लिखें...';
  send.textContent = en ? 'Send Feedback on WhatsApp' : 'WhatsApp पर अनुभव भेजें';
  note.textContent = en
    ? 'Your feedback will be published on the website only with your permission.'
    : 'आपकी अनुमति के बाद ही आपका अनुभव वेबसाइट पर प्रकाशित किया जाएगा।';
}

langToggle.addEventListener('click', applyReviewLanguage);
applyReviewLanguage();

document.getElementById('review-send')?.addEventListener('click', () => {
  const name = document.getElementById('review-name').value.trim();
  const message = document.getElementById('review-message').value.trim();

  if (!message) {
    alert(getLang() === 'en' ? 'Please write your feedback first.' : 'कृपया पहले अपना अनुभव लिखें।');
    return;
  }

  const text = `ASTRO SUMAN PANDIT Customer Feedback\nName: ${name || 'Not provided'}\nFeedback: ${message}`;
  window.open('https://wa.me/918986034443?text=' + encodeURIComponent(text), '_blank');
});

}
