
/**
 * KundliPro - Vedic Astrology Engine
 * Uses astronomy-engine for high-precision planetary positions.
 * Applies Lahiri Ayanamsha for sidereal (Nirayana) conversion.
 */

import * as Astronomy from 'astronomy-engine';

// ─────────────────────────────────────────
//  CONSTANTS & LOOKUP TABLES
// ─────────────────────────────────────────

export const NAKSHATRA_SIZE = 40 / 3; // 13.3333... degrees

export const NAKSHATRAS = [
  { id: 0, name_en: 'Ashwini',           name_hi: 'अश्विनी',          ruler: 'Ketu',    ruler_hi: 'केतु',      pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id: 1, name_en: 'Bharani',           name_hi: 'भरणी',            ruler: 'Venus',   ruler_hi: 'शुक्र',     pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id: 2, name_en: 'Krittika',          name_hi: 'कृत्तिका',         ruler: 'Sun',     ruler_hi: 'सूर्य',     pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id: 3, name_en: 'Rohini',            name_hi: 'रोहिणी',           ruler: 'Moon',    ruler_hi: 'चंद्र',     pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id: 4, name_en: 'Mrigashira',        name_hi: 'मृगशिरा',          ruler: 'Mars',    ruler_hi: 'मंगल',      pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id: 5, name_en: 'Ardra',             name_hi: 'आर्द्रा',           ruler: 'Rahu',    ruler_hi: 'राहु',      pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id: 6, name_en: 'Punarvasu',         name_hi: 'पुनर्वसु',          ruler: 'Jupiter', ruler_hi: 'बृहस्पति',  pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id: 7, name_en: 'Pushya',            name_hi: 'पुष्य',            ruler: 'Saturn',  ruler_hi: 'शनि',       pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id: 8, name_en: 'Ashlesha',          name_hi: 'आश्लेषा',           ruler: 'Mercury', ruler_hi: 'बुध',       pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id: 9, name_en: 'Magha',             name_hi: 'मघा',              ruler: 'Ketu',    ruler_hi: 'केतु',      pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:10, name_en: 'Purva Phalguni',    name_hi: 'पूर्व फाल्गुनी',    ruler: 'Venus',   ruler_hi: 'शुक्र',     pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:11, name_en: 'Uttara Phalguni',   name_hi: 'उत्तर फाल्गुनी',    ruler: 'Sun',     ruler_hi: 'सूर्य',     pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id:12, name_en: 'Hasta',             name_hi: 'हस्त',              ruler: 'Moon',    ruler_hi: 'चंद्र',     pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:13, name_en: 'Chitra',            name_hi: 'चित्रा',            ruler: 'Mars',    ruler_hi: 'मंगल',      pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:14, name_en: 'Swati',             name_hi: 'स्वाति',            ruler: 'Rahu',    ruler_hi: 'राहु',      pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id:15, name_en: 'Vishakha',          name_hi: 'विशाखा',            ruler: 'Jupiter', ruler_hi: 'बृहस्पति',  pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:16, name_en: 'Anuradha',          name_hi: 'अनुराधा',           ruler: 'Saturn',  ruler_hi: 'शनि',       pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:17, name_en: 'Jyeshtha',          name_hi: 'ज्येष्ठा',           ruler: 'Mercury', ruler_hi: 'बुध',       pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id:18, name_en: 'Mula',              name_hi: 'मूल',               ruler: 'Ketu',    ruler_hi: 'केतु',      pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:19, name_en: 'Purva Ashadha',     name_hi: 'पूर्वाषाढ़',         ruler: 'Venus',   ruler_hi: 'शुक्र',     pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:20, name_en: 'Uttara Ashadha',    name_hi: 'उत्तराषाढ़',         ruler: 'Sun',     ruler_hi: 'सूर्य',     pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id:21, name_en: 'Shravana',          name_hi: 'श्रवण',             ruler: 'Moon',    ruler_hi: 'चंद्र',     pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:22, name_en: 'Dhanishta',         name_hi: 'धनिष्ठा',           ruler: 'Mars',    ruler_hi: 'मंगल',      pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:23, name_en: 'Shatabhisha',       name_hi: 'शतभिषा',            ruler: 'Rahu',    ruler_hi: 'राहु',      pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
  { id:24, name_en: 'Purva Bhadrapada',  name_hi: 'पूर्व भाद्रपद',     ruler: 'Jupiter', ruler_hi: 'बृहस्पति',  pada_en: ['Aries','Taurus','Gemini','Cancer'] },
  { id:25, name_en: 'Uttara Bhadrapada', name_hi: 'उत्तर भाद्रपद',     ruler: 'Saturn',  ruler_hi: 'शनि',       pada_en: ['Leo','Virgo','Libra','Scorpio'] },
  { id:26, name_en: 'Revati',            name_hi: 'रेवती',             ruler: 'Mercury', ruler_hi: 'बुध',       pada_en: ['Sagittarius','Capricorn','Aquarius','Pisces'] },
];

export const RASHIS = [
  { id: 0, name_en: 'Aries',       name_hi: 'मेष',     symbol: '♈', num: 1,  ruler: 'Mars',    ruler_hi: 'मंगल',     element: 'Fire' },
  { id: 1, name_en: 'Taurus',      name_hi: 'वृषभ',    symbol: '♉', num: 2,  ruler: 'Venus',   ruler_hi: 'शुक्र',    element: 'Earth' },
  { id: 2, name_en: 'Gemini',      name_hi: 'मिथुन',   symbol: '♊', num: 3,  ruler: 'Mercury', ruler_hi: 'बुध',      element: 'Air' },
  { id: 3, name_en: 'Cancer',      name_hi: 'कर्क',    symbol: '♋', num: 4,  ruler: 'Moon',    ruler_hi: 'चंद्र',    element: 'Water' },
  { id: 4, name_en: 'Leo',         name_hi: 'सिंह',    symbol: '♌', num: 5,  ruler: 'Sun',     ruler_hi: 'सूर्य',    element: 'Fire' },
  { id: 5, name_en: 'Virgo',       name_hi: 'कन्या',   symbol: '♍', num: 6,  ruler: 'Mercury', ruler_hi: 'बुध',      element: 'Earth' },
  { id: 6, name_en: 'Libra',       name_hi: 'तुला',    symbol: '♎', num: 7,  ruler: 'Venus',   ruler_hi: 'शुक्र',    element: 'Air' },
  { id: 7, name_en: 'Scorpio',     name_hi: 'वृश्चिक', symbol: '♏', num: 8,  ruler: 'Mars',    ruler_hi: 'मंगल',     element: 'Water' },
  { id: 8, name_en: 'Sagittarius', name_hi: 'धनु',     symbol: '♐', num: 9,  ruler: 'Jupiter', ruler_hi: 'बृहस्पति', element: 'Fire' },
  { id: 9, name_en: 'Capricorn',   name_hi: 'मकर',     symbol: '♑', num: 10, ruler: 'Saturn',  ruler_hi: 'शनि',      element: 'Earth' },
  { id:10, name_en: 'Aquarius',    name_hi: 'कुंभ',    symbol: '♒', num: 11, ruler: 'Saturn',  ruler_hi: 'शनि',      element: 'Air' },
  { id:11, name_en: 'Pisces',      name_hi: 'मीन',     symbol: '♓', num: 12, ruler: 'Jupiter', ruler_hi: 'बृहस्पति', element: 'Water' },
];

export const PLANETS = [
  { id: 'Sun',     name_en: 'Sun',       name_hi: 'सूर्य',     abbr_en: 'Su', abbr_hi: 'सू', color: '#f59e0b' },
  { id: 'Moon',    name_en: 'Moon',      name_hi: 'चंद्र',     abbr_en: 'Mo', abbr_hi: 'चं', color: '#94a3b8' },
  { id: 'Mercury', name_en: 'Mercury',   name_hi: 'बुध',       abbr_en: 'Me', abbr_hi: 'बु', color: '#22c55e' },
  { id: 'Venus',   name_en: 'Venus',     name_hi: 'शुक्र',     abbr_en: 'Ve', abbr_hi: 'शु', color: '#ec4899' },
  { id: 'Mars',    name_en: 'Mars',      name_hi: 'मंगल',      abbr_en: 'Ma', abbr_hi: 'मं', color: '#ef4444' },
  { id: 'Jupiter', name_en: 'Jupiter',   name_hi: 'बृहस्पति',  abbr_en: 'Ju', abbr_hi: 'गु', color: '#f97316' },
  { id: 'Saturn',  name_en: 'Saturn',    name_hi: 'शनि',       abbr_en: 'Sa', abbr_hi: 'श',  color: '#6b7280' },
  { id: 'Rahu',    name_en: 'Rahu',      name_hi: 'राहु',      abbr_en: 'Ra', abbr_hi: 'रा', color: '#7c3aed' },
  { id: 'Ketu',    name_en: 'Ketu',      name_hi: 'केतु',      abbr_en: 'Ke', abbr_hi: 'के', color: '#a16207' },
  { id: 'Uranus',  name_en: 'Uranus',    name_hi: 'यूरेनस',    abbr_en: 'Ur', abbr_hi: 'यू', color: '#dc2626' },
  { id: 'Neptune', name_en: 'Neptune',   name_hi: 'नेपच्यून',  abbr_en: 'Ne', abbr_hi: 'ने', color: '#312e81' },
  { id: 'Pluto',   name_en: 'Pluto',     name_hi: 'प्लूटो',    abbr_en: 'Pl', abbr_hi: 'प्लू', color: '#111827' },
  { id: 'Lagna',   name_en: 'Ascendant', name_hi: 'लग्न',      abbr_en: 'As', abbr_hi: 'ल',  color: '#1e40af' },
];

export const PLANET_IDS = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Rahu','Ketu','Uranus','Neptune','Pluto'];

// Vimshottari Dasha sequence (planet → years, starting from Ketu)
export const DASHA_SEQUENCE = [
  { planet: 'Ketu',    years: 7,  name_hi: 'केतु' },
  { planet: 'Venus',   years: 20, name_hi: 'शुक्र' },
  { planet: 'Sun',     years: 6,  name_hi: 'सूर्य' },
  { planet: 'Moon',    years: 10, name_hi: 'चंद्र' },
  { planet: 'Mars',    years: 7,  name_hi: 'मंगल' },
  { planet: 'Rahu',    years: 18, name_hi: 'राहु' },
  { planet: 'Jupiter', years: 16, name_hi: 'बृहस्पति' },
  { planet: 'Saturn',  years: 19, name_hi: 'शनि' },
  { planet: 'Mercury', years: 17, name_hi: 'बुध' },
];

// TITHIS (0-29)
export const TITHIS = [
  'Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami',
  'Shashthi','Saptami','Ashtami','Navami','Dashami',
  'Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Purnima',
  'Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami',
  'Shashthi','Saptami','Ashtami','Navami','Dashami',
  'Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Amavasya',
];

export const TITHIS_HI = [
  'प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी',
  'षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी',
  'एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा',
  'प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी',
  'षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी',
  'एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','अमावस्या',
];

// YOGAS (27 yogas, same as nakshatras cycle)
export const YOGAS = [
  'Vishkambha','Priti','Ayushman','Saubhagya','Shobhana',
  'Atiganda','Sukarma','Dhriti','Shula','Ganda',
  'Vriddhi','Dhruva','Vyaghata','Harshana','Vajra',
  'Siddhi','Vyatipata','Variyana','Parigha','Shiva',
  'Siddha','Sadhya','Shubha','Shukla','Brahma',
  'Indra','Vaidhriti',
];

export const YOGAS_HI = [
  'विष्कम्भ','प्रीति','आयुष्मान','सौभाग्य','शोभन',
  'अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड',
  'वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र',
  'सिद्धि','व्यतिपात','वरियान','परिघ','शिव',
  'सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म',
  'इन्द्र','वैधृति',
];

// KARANAS (11 types, cycling 0-10)
export const KARANAS = [
  'Bava','Balava','Kaulava','Taitula','Garija',
  'Vanija','Vishti','Shakuni','Chatushpada','Naga','Kimstughna',
];
export const KARANAS_HI = [
  'बव','बालव','कौलव','तैतुल','गरिज',
  'वणिज','विष्टि','शकुनि','चतुष्पाद','नाग','किंस्तुघ्न',
];

export const WEEKDAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const WEEKDAYS_HI = ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];

// ─────────────────────────────────────────
//  CORE MATH UTILITIES
// ─────────────────────────────────────────

export function normalizeAngle(angle) {
  if (!Number.isFinite(angle)) return 0;
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

function normalizeZodiacIndex(index) {
  return ((index % 12) + 12) % 12;
}

/** Convert Gregorian date + local time to Julian Day Number (UT) */
export function dateToJulianDay(year, month, day, hour, minute, second, tzOffsetHours) {
  // Convert local time to UT
  let totalHoursUT = hour + minute / 60 + second / 3600 - tzOffsetHours;

  let d = day;
  let m = month;
  let y = year;

  // Handle date rollover
  if (totalHoursUT < 0) {
    totalHoursUT += 24;
    d -= 1;
  } else if (totalHoursUT >= 24) {
    totalHoursUT -= 24;
    d += 1;
  }

  if (m <= 2) { y -= 1; m += 12; }

  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);

  return Math.floor(365.25 * (y + 4716)) +
         Math.floor(30.6001 * (m + 1)) +
         d + totalHoursUT / 24.0 + B - 1524.5;
}

/** Julian Day → JavaScript Date */
export function julianDayToDate(jd) {
  return new Date((jd - 2440587.5) * 86400000);
}

// ─────────────────────────────────────────
//  AYANAMSHA
// ─────────────────────────────────────────

/**
 * Lahiri (Chitrapaksha) Ayanamsha in degrees.
 * Formula: 23.85306 + 1.39697128*T + 0.0003086*T² (T = Julian centuries since J2000.0)
 */
export function getLahiriAyanamsha(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.85306 + 1.39697128 * T + 0.0003086 * T * T;
}

// ─────────────────────────────────────────
//  PLANETARY POSITIONS
// ─────────────────────────────────────────

const ASTRO_BODY_MAP = {
  Sun:     Astronomy.Body.Sun,
  Moon:    Astronomy.Body.Moon,
  Mercury: Astronomy.Body.Mercury,
  Venus:   Astronomy.Body.Venus,
  Mars:    Astronomy.Body.Mars,
  Jupiter: Astronomy.Body.Jupiter,
  Saturn:  Astronomy.Body.Saturn,
  Uranus:  Astronomy.Body.Uranus,
  Neptune: Astronomy.Body.Neptune,
  Pluto:   Astronomy.Body.Pluto,
};

/** Tropical ecliptic longitude of a planet (degrees, geocentric, true-of-date) */
function getTropicalLongitude(bodyName, astroTime) {
  const geoVector = Astronomy.GeoVector(ASTRO_BODY_MAP[bodyName], astroTime, true);
  const ecliptic = Astronomy.Ecliptic(geoVector);
  return ecliptic.elon;
}

/**
 * Mean ascending node longitude (Rahu) – tropical.
 * Uses Meeus' formula: Ω = 125.04452 - 1934.136261*T + 0.0020708*T² + T³/450000
 */
function getMeanRahuTropical(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const omega = 125.04452
    - 1934.136261 * T
    + 0.0020708   * T * T
    + (T * T * T) / 450000.0;
  return normalizeAngle(omega);
}

/** Obliquity of the ecliptic (degrees) */
function getObliquity(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.439291
    - 0.013004167 * T
    - 0.000000164 * T * T
    + 0.000000504 * T * T * T;
}

/**
 * Tropical longitude of the Ascendant (Lagna).
 * Derived from GAST + observer longitude + spherical trig with obliquity and latitude.
 */
function getLagnaTropical(jd, longitude, latitude) {
  const astroTime = Astronomy.MakeTime(julianDayToDate(jd));
  const gastHours = Astronomy.SiderealTime(astroTime); // GAST in hours

  // Local Sidereal Time in degrees
  const lstDeg = normalizeAngle(gastHours * 15.0 + longitude);
  const lstRad = lstDeg * (Math.PI / 180);

  const eps = getObliquity(jd);
  const epsRad = eps * (Math.PI / 180);
  const latRad = latitude * (Math.PI / 180);

  // Standard ascendant formula (spherical trigonometry)
  const y = Math.cos(lstRad);
  const x = -(Math.sin(epsRad) * Math.tan(latRad) + Math.cos(epsRad) * Math.sin(lstRad));

  return normalizeAngle(Math.atan2(y, x) * (180 / Math.PI));
}

// ─────────────────────────────────────────
//  RETROGRADE DETECTION
// ─────────────────────────────────────────

function isRetrograde(bodyName, jd) {
  if (bodyName === 'Sun' || bodyName === 'Moon') return false;
  const dt = 0.5; // half a day difference
  const t1 = Astronomy.MakeTime(julianDayToDate(jd - dt));
  const t2 = Astronomy.MakeTime(julianDayToDate(jd + dt));
  const lon1 = getTropicalLongitude(bodyName, t1);
  const lon2 = getTropicalLongitude(bodyName, t2);
  // Handle 0/360 boundary
  let diff = lon2 - lon1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

// ─────────────────────────────────────────
//  NAKSHATRA & RASHI HELPERS
// ─────────────────────────────────────────

export function getLongitudeInfo(siderealLon) {
  const lon = normalizeAngle(siderealLon);
  const rashiIndex = normalizeZodiacIndex(Math.floor(lon / 30));
  const degInRashi = lon % 30;
  const nakshatraIndex = Math.min(Math.floor(lon / NAKSHATRA_SIZE), NAKSHATRAS.length - 1);
  const degInNakshatra = lon % NAKSHATRA_SIZE;
  const pada = Math.floor(degInNakshatra / (NAKSHATRA_SIZE / 4)) + 1;
  const navamsaIndex = normalizeZodiacIndex(Math.floor(lon / (NAKSHATRA_SIZE / 4)));

  return {
    longitude: lon,
    rashiIndex,
    rashi: RASHIS[rashiIndex],
    degInRashi,
    degreesFormatted: `${Math.floor(degInRashi)}° ${Math.floor((degInRashi % 1) * 60)}'`,
    nakshatraIndex,
    nakshatra: NAKSHATRAS[nakshatraIndex],
    pada: Math.min(pada, 4),
    navamsaIndex,
    navamsaRashi: RASHIS[navamsaIndex],
  };
}

// ─────────────────────────────────────────
//  MAIN KUNDLI COMPUTATION
// ─────────────────────────────────────────

/**
 * Compute the complete Vedic birth chart.
 * @param {number} year, month, day - Gregorian birth date
 * @param {number} hour, minute, second - Local time
 * @param {number} tzOffset - Timezone offset from UTC in hours (e.g. 5.5 for IST)
 * @param {number} latitude, longitude - Birth place in decimal degrees
 * @returns {object} Complete kundli data
 */
export function computeKundli(year, month, day, hour, minute, second, tzOffset, latitude, longitude) {
  // 1. Julian Day
  const jd = dateToJulianDay(year, month, day, hour, minute, second, tzOffset);
  const astroTime = Astronomy.MakeTime(julianDayToDate(jd));

  // 2. Ayanamsha (Lahiri)
  const ayanamsha = getLahiriAyanamsha(jd);

  // 3. Tropical longitudes
  const tropicalLon = {};
  const classicalPlanets = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
  const outerPlanets = ['Uranus','Neptune','Pluto'];
  const displayPlanets = [...classicalPlanets, 'Rahu', 'Ketu', ...outerPlanets];

  for (const planet of [...classicalPlanets, ...outerPlanets]) {
    tropicalLon[planet] = getTropicalLongitude(planet, astroTime);
  }
  tropicalLon['Rahu'] = getMeanRahuTropical(jd);
  tropicalLon['Ketu'] = normalizeAngle(tropicalLon['Rahu'] + 180);
  tropicalLon['Lagna'] = getLagnaTropical(jd, longitude, latitude);

  // 4. Sidereal (Nirayana) longitudes
  const siderealLon = {};
  for (const body in tropicalLon) {
    siderealLon[body] = normalizeAngle(tropicalLon[body] - ayanamsha);
  }

  // 5. Per-planet data
  const planetData = {};
  const allBodies = [...displayPlanets, 'Lagna'];
  for (const body of allBodies) {
    const info = getLongitudeInfo(siderealLon[body]);
    const retro = (body !== 'Rahu' && body !== 'Ketu' && body !== 'Lagna')
      ? isRetrograde(body, jd)
      : false;
    planetData[body] = { ...info, isRetrograde: retro, id: body };
  }

  // 6. Lagna sign index
  const lagnaSignIndex = planetData['Lagna'].rashiIndex;

  // 7. House assignment (Whole Sign system)
  // House 1 = Lagna sign, House 2 = next sign, etc.
  const houseSignMap = {}; // house (1-12) → rashiIndex
  const signHouseMap = {}; // rashiIndex → house number
  for (let h = 1; h <= 12; h++) {
    const signIdx = (lagnaSignIndex + h - 1) % 12;
    houseSignMap[h] = signIdx;
    signHouseMap[signIdx] = h;
  }
  // Assign house number to each planet
  for (const body of allBodies) {
    planetData[body].house = signHouseMap[planetData[body].rashiIndex];
  }

  // 8. Planets in each house (for chart rendering)
  const planetsInHouse = {};
  for (let h = 1; h <= 12; h++) planetsInHouse[h] = [];
  for (const body of displayPlanets) {
    const house = planetData[body].house;
    if (planetsInHouse[house]) {
      planetsInHouse[house].push(body);
    }
  }

  // 9. Planets in each Rashi (for South Indian chart)
  const planetsInSign = {};
  for (let s = 0; s < 12; s++) planetsInSign[s] = [];
  for (const body of displayPlanets) {
    const sign = planetData[body].rashiIndex;
    if (planetsInSign[sign]) {
      planetsInSign[sign].push(body);
    }
  }

  // 10. Navamsa chart
  const navamsaData = {};
  const navamsaInSign = {};
  for (let s = 0; s < 12; s++) navamsaInSign[s] = [];
  for (const body of allBodies) {
    navamsaData[body] = planetData[body].navamsaIndex;
    const navamsaSign = planetData[body].navamsaIndex;
    if (navamsaInSign[navamsaSign]) {
      navamsaInSign[navamsaSign].push(body);
    }
  }

  // 11. Vimshottari Dasha
  const birthDate = new Date(year, month - 1, day);
  const dashas = computeVimshottariDasha(siderealLon['Moon'], birthDate);

  // 12. Panchang
  const panchang = computePanchang(jd, siderealLon['Moon'], siderealLon['Sun']);

  // 13. Ashtakvarga
  const ashtakvarga = computeAshtakvarga(planetData);

  return {
    jd,
    ayanamsha,
    siderealLon,
    planetData,
    lagnaSignIndex,
    houseSignMap,
    signHouseMap,
    planetsInHouse,
    planetsInSign,
    navamsaData,
    navamsaInSign,
    dashas,
    panchang,
    ashtakvarga,
    birthDate,
  };
}

// ─────────────────────────────────────────
//  PANCHANG
// ─────────────────────────────────────────

export function computePanchang(jd, moonLon, sunLon) {
  // Tithi: 0-29
  const tithiDeg = normalizeAngle(moonLon - sunLon);
  const tithiIndex = Math.floor(tithiDeg / 12);

  // Yoga: yoga = (moonLon + sunLon) mod 360, divided into 27 parts
  const yogaDeg = normalizeAngle(moonLon + sunLon);
  const yogaIndex = Math.floor(yogaDeg / NAKSHATRA_SIZE) % 27;

  // Karana: 60 karanas in 30 tithis (2 per tithi)
  // Fixed karanas for special tithis, variable ones for others
  const karanaRawIndex = Math.floor(tithiDeg / 6);
  // First karana of Shukla Pratipada = Kimstughna (10)
  // Last karana of Krishna Chaturdashi = Chatushpada, Naga (8, 9)
  let karanaIndex;
  if (karanaRawIndex === 0) karanaIndex = 10; // Kimstughna
  else if (karanaRawIndex === 57) karanaIndex = 7;  // Shakuni
  else if (karanaRawIndex === 58) karanaIndex = 8;  // Chatushpada
  else if (karanaRawIndex === 59) karanaIndex = 9;  // Naga
  else karanaIndex = (karanaRawIndex - 1) % 7;

  // Vara (day of week) from Julian Day
  const weekDay = Math.floor((jd + 1.5) % 7);

  // Moon nakshatra info
  const moonInfo = getLongitudeInfo(moonLon);
  const sunInfo  = getLongitudeInfo(sunLon);

  // Paksha: Shukla (waxing) if tithiDeg < 180, Krishna (waning) otherwise
  const paksha = tithiDeg < 180 ? 'Shukla' : 'Krishna';
  const paksha_hi = tithiDeg < 180 ? 'शुक्ल' : 'कृष्ण';

  return {
    tithiIndex,
    tithi_en: `${paksha} ${TITHIS[tithiIndex]}`,
    tithi_hi: `${paksha_hi} ${TITHIS_HI[tithiIndex]}`,
    yogaIndex,
    yoga_en: YOGAS[yogaIndex],
    yoga_hi: YOGAS_HI[yogaIndex],
    karanaIndex,
    karana_en: KARANAS[karanaIndex],
    karana_hi: KARANAS_HI[karanaIndex],
    weekDay,
    weekday_en: WEEKDAYS_EN[weekDay],
    weekday_hi: WEEKDAYS_HI[weekDay],
    moonNakshatraIndex: moonInfo.nakshatraIndex,
    moonNakshatra_en: moonInfo.nakshatra.name_en,
    moonNakshatra_hi: moonInfo.nakshatra.name_hi,
    moonPada: moonInfo.pada,
    moonRashi_en: moonInfo.rashi.name_en,
    moonRashi_hi: moonInfo.rashi.name_hi,
    sunRashi_en: sunInfo.rashi.name_en,
    sunRashi_hi: sunInfo.rashi.name_hi,
    paksha,
    paksha_hi,
  };
}

// ─────────────────────────────────────────
//  VIMSHOTTARI DASHA
// ─────────────────────────────────────────

/**
 * Compute Vimshottari Dasha (Maha + Antar + Pratyantar)
 * @param {number} moonLongitude - Sidereal moon longitude in degrees
 * @param {Date} birthDate - JavaScript Date object of birth
 */
export function computeVimshottariDasha(moonLongitude, birthDate) {
  const nakshatraIndex = Math.floor(moonLongitude / NAKSHATRA_SIZE);
  const dashaRulerIndex = nakshatraIndex % 9; // which dasha sequence entry starts

  const degInNakshatra = moonLongitude % NAKSHATRA_SIZE;
  const fracElapsed = degInNakshatra / NAKSHATRA_SIZE; // fraction of nakshatra elapsed
  const fracRemaining = 1.0 - fracElapsed;

  const startingDasha = DASHA_SEQUENCE[dashaRulerIndex];
  const balanceYears = fracRemaining * startingDasha.years;

  const dashas = [];
  let currentDate = new Date(birthDate.getTime());

  // Build all mahadashas
  for (let i = 0; i < 9; i++) {
    const idx = (dashaRulerIndex + i) % 9;
    const d = DASHA_SEQUENCE[idx];
    const years = i === 0 ? balanceYears : d.years;
    const endDate = addYearsToDate(currentDate, years);

    const antardashas = computeAntardashas(idx, currentDate, years);

    dashas.push({
      planet: d.planet,
      name_en: d.planet,
      name_hi: d.name_hi,
      years: parseFloat(years.toFixed(4)),
      startDate: new Date(currentDate.getTime()),
      endDate,
      antardashas,
    });

    currentDate = endDate;
  }

  return dashas;
}

function computeAntardashas(mahadashaIdx, startDate, totalYears) {
  const TOTAL_CYCLE = 120;
  const antardashas = [];
  let currentDate = new Date(startDate.getTime());

  for (let i = 0; i < 9; i++) {
    const antaIdx = (mahadashaIdx + i) % 9;
    const antaDasha = DASHA_SEQUENCE[antaIdx];
    const antaYears = (totalYears * antaDasha.years) / TOTAL_CYCLE;
    const antaEndDate = addYearsToDate(currentDate, antaYears);

    // Pratyantar dashas
    const pratyantar = computePratyantarDashas(antaIdx, currentDate, antaYears, totalYears);

    antardashas.push({
      planet: antaDasha.planet,
      name_en: antaDasha.planet,
      name_hi: antaDasha.name_hi,
      years: parseFloat(antaYears.toFixed(4)),
      startDate: new Date(currentDate.getTime()),
      endDate: antaEndDate,
      pratyantarDashas: pratyantar,
    });
    currentDate = antaEndDate;
  }
  return antardashas;
}

function computePratyantarDashas(antarIdx, startDate, antaYears, mahaYears) {
  const TOTAL_CYCLE = 120;
  const pratyantars = [];
  let currentDate = new Date(startDate.getTime());

  for (let i = 0; i < 9; i++) {
    const pIdx = (antarIdx + i) % 9;
    const pDasha = DASHA_SEQUENCE[pIdx];
    const pYears = (antaYears * pDasha.years) / TOTAL_CYCLE;
    const pEndDate = addYearsToDate(currentDate, pYears);

    pratyantars.push({
      planet: pDasha.planet,
      name_en: pDasha.planet,
      name_hi: pDasha.name_hi,
      years: parseFloat(pYears.toFixed(6)),
      startDate: new Date(currentDate.getTime()),
      endDate: pEndDate,
    });
    currentDate = pEndDate;
  }
  return pratyantars;
}

/** Add fractional years to a Date */
function addYearsToDate(date, years) {
  const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;
  return new Date(date.getTime() + years * MS_PER_YEAR);
}

/** Get current running dasha for a given date */
export function getCurrentDasha(dashas, checkDate = new Date()) {
  for (const maha of dashas) {
    if (checkDate >= maha.startDate && checkDate < maha.endDate) {
      for (const anta of maha.antardashas) {
        if (checkDate >= anta.startDate && checkDate < anta.endDate) {
          for (const prat of anta.pratyantarDashas) {
            if (checkDate >= prat.startDate && checkDate < prat.endDate) {
              return { maha, anta, pratyantar: prat };
            }
          }
          return { maha, anta, pratyantar: null };
        }
      }
      return { maha, anta: null, pratyantar: null };
    }
  }
  return null;
}

// ─────────────────────────────────────────
//  ASHTAKVARGA
// ─────────────────────────────────────────

/**
 * Ashtakvarga contributing positions (1-indexed, counting from reference).
 * Based on Parashara's rules.
 */
const AV_RULES = {
  Sun: {
    Sun:      [1,2,4,7,8,9,10,11],
    Moon:     [3,6,10,11],
    Mars:     [1,2,4,7,8,9,10,11],
    Mercury:  [3,5,6,9,10,11,12],
    Jupiter:  [5,6,9,11],
    Venus:    [6,7,12],
    Saturn:   [1,2,4,7,8,9,10,11],
    Ascendant:[3,4,6,10,11,12],
  },
  Moon: {
    Sun:      [3,6,7,8,10,11],
    Moon:     [1,3,6,7,10,11],
    Mars:     [2,3,5,6,9,10,11],
    Mercury:  [1,3,4,5,7,8,10,11],
    Jupiter:  [1,4,7,8,10,11,12],
    Venus:    [3,4,5,7,9,10,11],
    Saturn:   [3,5,6,11],
    Ascendant:[3,6,10,11],
  },
  Mars: {
    Sun:      [3,5,6,10,11],
    Moon:     [3,6,11],
    Mars:     [1,2,4,7,8,9,10,11],
    Mercury:  [3,5,6,11],
    Jupiter:  [6,10,11,12],
    Venus:    [6,8,11,12],
    Saturn:   [1,4,7,8,9,10,11],
    Ascendant:[1,3,6,10,11],
  },
  Mercury: {
    Sun:      [5,6,9,11,12],
    Moon:     [2,4,6,8,10,11],
    Mars:     [1,2,4,7,8,9,10,11],
    Mercury:  [1,3,5,6,9,10,11,12],
    Jupiter:  [6,8,11,12],
    Venus:    [1,2,3,4,5,8,9,11],
    Saturn:   [1,2,4,7,8,9,10,11],
    Ascendant:[1,2,4,6,8,10,11],
  },
  Jupiter: {
    Sun:      [1,2,3,4,7,8,9,10,11],
    Moon:     [2,5,7,9,11],
    Mars:     [1,2,4,7,8,9,10,11],
    Mercury:  [1,2,4,5,6,9,10,11],
    Jupiter:  [1,2,3,4,7,8,10,11],
    Venus:    [2,5,6,9,10,11],
    Saturn:   [3,5,6,12],
    Ascendant:[1,2,4,5,6,7,9,10,11],
  },
  Venus: {
    Sun:      [8,11,12],
    Moon:     [1,2,3,4,5,8,9,11,12],
    Mars:     [3,4,6,9,11,12],
    Mercury:  [3,5,6,9,10,11],
    Jupiter:  [5,8,9,10,11],
    Venus:    [1,2,3,4,5,8,9,10,11],
    Saturn:   [3,4,5,8,9,10,11],
    Ascendant:[1,2,3,4,5,8,9,11],
  },
  Saturn: {
    Sun:      [1,2,4,7,8,9,10,11],
    Moon:     [3,6,11],
    Mars:     [3,5,6,10,11,12],
    Mercury:  [6,8,9,10,11,12],
    Jupiter:  [5,6,11,12],
    Venus:    [6,11,12],
    Saturn:   [3,5,6,11],
    Ascendant:[1,3,4,6,10,11],
  },
};

/**
 * Compute Ashtakvarga scores.
 * Returns: { planet: { signIndex: score(0-8) }, ... , sarva: { signIndex: score(0-56) } }
 */
export function computeAshtakvarga(planetData) {
  const avPlanets = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const result = {};
  const sarva = Array(12).fill(0);

  // Reference planet rashi indices (including Ascendant = Lagna)
  const refs = {
    Sun:      planetData['Sun'].rashiIndex,
    Moon:     planetData['Moon'].rashiIndex,
    Mars:     planetData['Mars'].rashiIndex,
    Mercury:  planetData['Mercury'].rashiIndex,
    Jupiter:  planetData['Jupiter'].rashiIndex,
    Venus:    planetData['Venus'].rashiIndex,
    Saturn:   planetData['Saturn'].rashiIndex,
    Ascendant:planetData['Lagna'].rashiIndex,
  };

  for (const targetPlanet of avPlanets) {
    const scores = Array(12).fill(0);
    const rules = AV_RULES[targetPlanet];

    for (const ref in rules) {
      const refSign = refs[ref];
      const beneficPositions = rules[ref]; // 1-indexed positions from refSign

      for (const pos of beneficPositions) {
        const signIdx = (refSign + pos - 1) % 12;
        scores[signIdx] += 1;
      }
    }

    result[targetPlanet] = scores;
    for (let s = 0; s < 12; s++) sarva[s] += scores[s];
  }

  result['Sarva'] = sarva;
  return result;
}

// ─────────────────────────────────────────
//  FORMAT HELPERS
// ─────────────────────────────────────────

export function formatDate(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateRange(start, end) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function getDegMinSec(decimalDeg) {
  const d = Math.floor(decimalDeg);
  const m = Math.floor((decimalDeg - d) * 60);
  const s = Math.floor(((decimalDeg - d) * 60 - m) * 60);
  return `${d}° ${m}' ${s}"`;
}
