
export const PAGES = {
  kundli: '/kundli/',
  match: '/kundli-milan/',
  panchang: '/panchang/',
  bnn: '/bnn-chart/',
}

export const WIDGET_PAGES = {
  kundli: '/kundli/widget/',
  match: '/kundli-milan/widget/',
  panchang: '/panchang/widget/',
}

export const absoluteUrl = (path) => new URL(path, location.origin).href
