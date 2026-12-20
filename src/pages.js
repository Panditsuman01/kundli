
// pages.js — public tool URLs

export const PAGES = {
  kundli: '/kundli/',
  match: '/match/',
  panchang: '/panchang/',
  bnn: '/bnn/',
}

export const WIDGET_PAGES = {
  kundli: '/kundli/widget/',
  match: '/match/widget/',
  panchang: '/panchang/widget/',
}

export const absoluteUrl = (path) => new URL(path, location.origin).href
