// PART 1 — main.js
// बाकी कोड अगले भागों में आएगा।

// main.js — Kundli app entry point: header + birth-details form.
// Coming phases: full bilingual data (6), charts (7), results page (8).
import './style.css'
import { t, getLang, setLang, months, rashiLabel, grahaLabel, nakshatraLabel, monthEn } from './i18n.js'
import { searchPlace } from './geocode.js'
import { parseBirthParams } from './prefill.js'
import { validateBirth } from './birthvalidate.js'
import { formatUtcOffset, parseUtcOffset, wallTimeToUtc } from './timeutil.js'
import { computeKundli, initEphemeris, navamsaKundli, computeVimshottari } from './astro.js'
import { buildNorthChart, buildSouthChart } from './charts.js'
import { mybapujiStripHTML } from './mybapuji-strip.js'
import { attachTimezoneAutofill } from './tzauto.js'
import { PAGES, absoluteUrl } from './pages.js'

// Where the public source code lives — confirmed/adjusted when the GitHub
// repo is created (deploy phase).
const SOURCE_URL = 'https://github.com/vasant22/kundli'

const app = document.querySelector('#app')
const appMode = new URLSearchParams(window.location.search).get('app') === '1'
if (appMode) document.body.classList.add('kundli-app-mode')

// ---------------------------------------------------------------------------
// App shell — header + form + output area
// ---------------------------------------------------------------------------
app.innerHTML = (appMode ? '' : mybapujiStripHTML()) + `
  <div class="wrap">
    <header class="site-header">
      <div>
        <h1 data-i18n="app.title"></h1>
        <p class="sub" data-i18n="app.subtitle"></p>
        ${appMode ? '<a class="app-back-link" href="/kundli/app/">← ऐप होम</a>' : `
        <p class="free-badge" data-i18n="app.badge"></p>
        <nav class="site-nav">
          <a href="${PAGES.kundli}" class="active" data-i18n="nav.home"></a>
          <a href="${PAGES.match}" data-i18n="nav.match"></a>
          <a href="${PAGES.panchang}" data-i18n="nav.panchang"></a>
          <a href="${PAGES.bnn}" data-i18n="nav.bnn"></a>
        </nav>`}
      </div>
      <button id="lang-toggle" class="lang-toggle" type="button"></button>
    </header>

    <main>
      <form id="kundli-form" class="card" novalidate>
        <h2 class="form-heading" data-i18n="form.heading"></h2>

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
            <span class="mini-label" data-i18n="date.month"></span>
            <div id="f-month" class="chips"></div>
          </div>
          <div class="row-2">
            <div class="mini">
              <label for="f-day" data-i18n="date.day"></label>
              <input id="f-day" type="number" inputmode="numeric" min="1" max="31" placeholder="1–31" />
            </div>
            <div class="mini">
              <label for="f-year" data-i18n="date.year"></label>
              <input id="f-year" type="number" inputmode="numeric" min="1800" max="2400" placeholder="1990" />
            </div>
          </div>
          <p class="err" id="err-date" aria-live="polite"></p>
        </div>

        <div class="field">
          <span class="group-label"><span data-i18n="form.tob"></span> <span class="muted" data-i18n="form.tobNote"></span></span>
          <div class="row-3">
            <div class="mini">
              <label for="f-hour" data-i18n="time.hour"></label>
              <input id="f-hour" type="number" inputmode="numeric" min="0" max="23" placeholder="0–23" />
            </div>
            <div class="mini">
              <label for="f-minute" data-i18n="time.minute"></label>
              <input id="f-minute" type="number" inputmode="numeric" min="0" max="59" placeholder="0–59" />
            </div>
            <div class="mini">
              <label for="f-second" data-i18n="time.second"></label>
              <input id="f-second" type="number" inputmode="numeric" min="0" max="59" placeholder="0–59" value="0" />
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

    ${appMode ? '' : `<footer class="site-footer">
      <p class="note" data-i18n="footer.privacy"></p>
      <p class="note footer-credit-line">
        <span data-i18n="footer.poweredBy"></span><a href="https://www.astro.com/swisseph/" target="_blank" rel="noopener">Swiss Ephemeris</a> (Astrodienst AG) ·
        <a class="footer-source" href="${SOURCE_URL}" target="_blank" rel="noopener" data-i18n="footer.source"></a>
      </p>
    </footer>`}
  </div>
`


if (appMode) {
  const appStyle = document.createElement('style')
  appStyle.textContent = `
    body.kundli-app-mode { background:#f7f4ed; }
    body.kundli-app-mode .mb-strip,
    body.kundli-app-mode .site-nav,
    body.kundli-app-mode .free-badge,
    body.kundli-app-mode .site-footer { display:none !important; }
    body.kundli-app-mode .wrap { max-width:760px; padding:0 14px 28px; }
    body.kundli-app-mode .site-header { align-items:center; padding:14px 2px 12px; }
    body.kundli-app-mode .site-header h1 { font-size:1.15rem; }
    body.kundli-app-mode .site-header .sub { font-size:.78rem; }
    body.kundli-app-mode .app-back-link { display:inline-block; margin-top:7px; color:#8b4a0b; font-size:.9rem; text-decoration:none; font-weight:600; }
    body.kundli-app-mode #kundli-form { max-width:none; }
    body.kundli-app-mode #output { margin-top:14px; }
  `
  document.head.append(appStyle)
}

// ---------------------------------------------------------------------------
// Element references & small state
// ---------------------------------------------------------------------------
const form = document.querySelector('#kundli-form')
const output = document.querySelector('#output')
const langToggle = document.querySelector('#lang-toggle')
const searchBtn = document.querySelector('#search-btn')
const searchNote = document.querySelector('#search-note')
const placeInput = document.querySelector('#f-place')
const resultsBox = document.querySelector('#results')
const placeConfirm = document.querySelector('#place-confirm')
const manualBox = document.querySelector('#manual-box')

let lastValues = null // last successfully validated form values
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

// Where will the birth time be converted from? (override > picked place > manual tz)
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
