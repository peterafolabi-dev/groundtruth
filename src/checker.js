// Budget line checker: rule-based baseline that rates how verifiable a budget line is as written.
// Location: A = site (named facility/community with LGA, ward or chainage), B = town or road corridor, C = too vague.
// Visibility: Y = large physical works (satellite-checkable), S = small physical works (field photo needed), N = not physical.

const NONPHYS = /\b(commemorat|enumerat|programme|program\b|implementation of|activities|prevention|control\b|procurement of (?!.*(vehicle|truck))|chemicals|training|empowerment|support|sensiti[sz]ation|advocacy|equipment|furnish|hospital equipment|consultancy|study|survey|day\b|events?)\b/i;
const SMALL = /\b(facilities\b|rehabilitation (and furnishing )?of [\w\s]*?(school|phc|health)|borehole|toilet|latrine|transformer|plumbing|pipes?|fittings|water (facilit|system)|solar (water|street)|street ?lights?|electrification|renovat|upgrad|rehabilitation and renovation|repairs? of (a |the )?(school|clinic|phc|health))/i;
const LARGE = /\b(construction|reconstruction|road|bridge|dualiz|dualis|erosion|culvert|drainage|hall|stadium|market|hospital|health cent|clinic|school|classroom|block|dam|estate|resurfac|maintenance|rehabilitation|recreational|centre|center)\b/i;
const MULTI = /\b(across|all (the )?\d*\s*lgas?|\d+\s*(no\.?\s*)?lgas|statewide|state[- ]wide|nationwide|various|selected)\b/i;
const SITE = /\b(lga|local government|ward|area council|street|avenue|km\s*\d|\d+\+\d{3})\b/i;
const PLACE_PREP = /\b(at|in)\s+([A-Z][\w'’-]+(?:[\s-][A-Z][\w'’-]+)*)/g;
const GENERIC_PLACE = /^(the|a|an|state|federal|senatorial|north|south|east|west|central|kano state|lagos state)$/i;
const STATES = /\b(abia|adamawa|akwa ibom|anambra|bauchi|bayelsa|benue|borno|cross river|delta|ebonyi|edo|ekiti|enugu|gombe|imo|jigawa|kaduna|kano|katsina|kebbi|kogi|kwara|lagos|nasarawa|niger|ogun|ondo|osun|oyo|plateau|rivers|sokoto|taraba|yobe|zamfara|fct|abuja)\b/i;

export function checkLine(raw) {
  const t = raw.replace(/\s+/g, ' ').trim();
  const lower = t.toLowerCase();
  const reasons = [];
  // visibility
  let vis;
  if (NONPHYS.test(lower) && !/\b(construction|erosion)\b/.test(lower)) { vis = 'N'; reasons.push('Describes an activity or purchase, not a structure'); }
  else if (SMALL.test(lower)) { vis = 'S'; reasons.push('Physical but small: needs a field photo, not satellite'); }
  else if (LARGE.test(lower)) { vis = 'Y'; reasons.push('Large physical works: satellite-checkable'); }
  else { vis = 'N'; reasons.push('No physical structure named'); }
  // location
  const titled = t.replace(/\b[A-Z]{2,}\b/g, w => w[0] + w.slice(1).toLowerCase());
  const places = [];
  for (const m of titled.matchAll(PLACE_PREP)) {
    const tail = titled.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if (/^\s*(federal constituency|senatorial district)/i.test(tail) || /(federal constituency|senatorial district)/i.test(m[2]) && !/,/.test(m[2])) continue;
    const p = m[2].replace(/\b(Local Government( Area)?|LGA|State|Federal Constituency|Senatorial District)\b.*$/i, '').trim();
    if (p && p.length > 3 && !GENERIC_PLACE.test(p) && !(STATES.test(p) && p.split(/\s+/).length <= 2 && STATES.test(p.split(/\s+/)[0]))) places.push(p);
  }
  const namedRoute = /([A-Z][a-z]+)\s*[-–]\s*([A-Z][a-z]+).*\broad\b/i.test(titled) || /\b[A-Z][a-z]+ (?:[Rr]oad|[Bb]ridge|[Ss]treet|[Aa]venue)\b/.test(titled);
  // places named before a comma-separated LGA/ward, e.g. "Mayanka Bridge, Zing LGA"
  for (const m of titled.matchAll(/,\s*([A-Z][\w'’-]+(?:\s[A-Z][\w'’-]+)*)\s+(LGA|Local Government|Area Council|Ward)\b/g)) places.push(m[1]);
  let loc;
  if (MULTI.test(lower)) { loc = 'C'; reasons.push('Spread across many places: no single site to check'); }
  else if ((places.length || namedRoute) && SITE.test(lower)) { loc = 'A'; reasons.push('Names a specific site with an LGA, ward or chainage'); }
  else if (places.length || namedRoute) { loc = 'B'; reasons.push('Names a town or road corridor'); }
  else if (/\b[A-Z][a-z]+ (primary|secondary|teaching|general)? ?(hospital|school|health cent|phc)/i.test(titled)) { loc = 'B'; reasons.push('Names a facility'); }
  else { loc = 'C'; reasons.push('No checkable location: only a state, district or nothing'); }
  const checkable = loc !== 'C' && vis === 'Y' ? 'satellite' : loc !== 'C' && vis === 'S' ? 'photo' : 'none';
  const verdict = checkable === 'satellite' ? 'Satellite-checkable' : checkable === 'photo' ? 'Needs a field photo' : 'Not verifiable as written';
  return { loc, vis, checkable, verdict, reasons, places: [...new Set(places)].slice(0, 3) };
}

/** The words in the line that decided the answer, so the page can mark them. */
export function marks(raw) {
  const r = checkLine(raw), out = [];
  const add = (re, k) => { for (const m of raw.matchAll(new RegExp(re.source, 'gi'))) if (m[0].trim()) out.push([m.index, m.index + m[0].length, k]); };
  add(MULTI, 'bad');
  if (r.vis === 'Y') add(LARGE, 'big'); else if (r.vis === 'S') add(SMALL, 'small'); else add(NONPHYS, 'bad');
  add(SITE, 'place');
  for (const m of raw.matchAll(/([A-Z][\w'’-]+ )+(LGA|Local Government|Area Council|Ward)\b/g)) out.push([m.index, m.index + m[0].length, 'place']);
  for (const p of r.places) { const i = raw.toLowerCase().indexOf(p.toLowerCase()); if (i >= 0) out.push([i, i + p.length, 'place']); }
  out.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const clean = []; let end = 0;
  for (const m of out) if (m[0] >= end) { clean.push(m); end = m[1]; }
  return clean;
}
