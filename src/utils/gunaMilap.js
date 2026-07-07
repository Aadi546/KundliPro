/**
 * Guna Milap (Ashtakoot Matching) - KundliPro
 * Implements standard Vedic Ashtakoota compatibility scoring system.
 * Max score: 36 points
 */

import { NAKSHATRAS, RASHIS } from './astrologyEngine.js';

// ─────────────────────────────────────────
//  KOOTA DATA TABLES
// ─────────────────────────────────────────

/**
 * VARNA: Spiritual/social class based on Moon Rashi
 * 1=Brahmin, 2=Kshatriya, 3=Vaishya, 4=Shudra
 */
const VARNA_MAP = [
  2, // 0: Aries (Kshatriya)
  3, // 1: Taurus (Vaishya)
  4, // 2: Gemini (Shudra)
  1, // 3: Cancer (Brahmin)
  2, // 4: Leo (Kshatriya)
  3, // 5: Virgo (Vaishya)
  4, // 6: Libra (Shudra)
  1, // 7: Scorpio (Brahmin)
  2, // 8: Sagittarius (Kshatriya)
  3, // 9: Capricorn (Vaishya)
  4, // 10: Aquarius (Shudra)
  1, // 11: Pisces (Brahmin)
];

const VARNA_NAMES = { 1: 'Brahmin', 2: 'Kshatriya', 3: 'Vaishya', 4: 'Shudra' };
const VARNA_NAMES_HI = { 1: 'ब्राह्मण', 2: 'क्षत्रिय', 3: 'वैश्य', 4: 'शूद्र' };

/**
 * VASHYA: Dominance/attraction group based on Moon Rashi
 * 0=Chatushpada, 1=Manushya, 2=Jalchar, 3=Vanchar, 4=Keeta
 */
const VASHYA_MAP = [
  0, // 0: Aries (Chatushpada)
  0, // 1: Taurus (Chatushpada)
  1, // 2: Gemini (Manushya)
  2, // 3: Cancer (Jalchar)
  3, // 4: Leo (Vanchar)
  1, // 5: Virgo (Manushya)
  1, // 6: Libra (Manushya)
  4, // 7: Scorpio (Keeta)
  1, // 8: Sagittarius (Manushya) - first half; treated as Manushya overall
  0, // 9: Capricorn (Chatushpada - front, Jalchar - tail, use Chatushpada)
  1, // 10: Aquarius (Manushya)
  2, // 11: Pisces (Jalchar)
];

const VASHYA_NAMES = { 0: 'Chatushpada', 1: 'Manushya', 2: 'Jalchar', 3: 'Vanchar', 4: 'Keeta' };
const VASHYA_NAMES_HI = { 0: 'चतुष्पाद', 1: 'मनुष्य', 2: 'जलचर', 3: 'वनचर', 4: 'कीट' };

// Vashya compatibility matrix [boyGroup][girlGroup] → score out of 2
const VASHYA_SCORE_MATRIX = [
  //  Chatu Manu  Jal   Van   Keeta
  [2,    1,    0,    0,    0], // Chatushpada boy
  [1,    2,    1,    0,    0], // Manushya boy
  [0,    0,    2,    0,    1], // Jalchar boy
  [0,    0,    0,    2,    0], // Vanchar boy
  [0,    0,    0,    0,    2], // Keeta boy
];

/**
 * TARA: Star/nakshatra compatibility (birth star counting)
 * Good taras (0-indexed from 0): 1(Sampat), 3(Kshema), 5(Sadhak), 7(Mitra), 8(ParamMitra)
 * Bad taras: 0(Janma), 2(Vipat), 4(Pratyak), 6(Naidhana)
 */
const GOOD_TARAS = [1, 3, 5, 7, 8]; // 0-indexed (Janma=0, Sampat=1, ...)
const TARA_NAMES = ['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhak','Naidhana','Mitra','Parama Mitra'];
const TARA_NAMES_HI = ['जन्म','संपत','विपत','क्षेम','प्रत्यक','साधक','नैधान','मित्र','परम मित्र'];

/**
 * YONI: Animal type for each nakshatra (27 nakshatras)
 * 14 animal types
 */
const YONI_MAP = [
  0,  // 0: Ashwini - Horse
  6,  // 1: Bharani - Elephant
  1,  // 2: Krittika - Goat
  8,  // 3: Rohini - Serpent
  8,  // 4: Mrigashira - Serpent
  2,  // 5: Ardra - Dog
  3,  // 6: Punarvasu - Cat
  1,  // 7: Pushya - Goat
  3,  // 8: Ashlesha - Cat
  7,  // 9: Magha - Rat
  7,  // 10: Purva Phalguni - Rat
  4,  // 11: Uttara Phalguni - Cow
  5,  // 12: Hasta - Buffalo
  11, // 13: Chitra - Tiger
  5,  // 14: Swati - Buffalo
  11, // 15: Vishakha - Tiger
  9,  // 16: Anuradha - Deer (female)
  9,  // 17: Jyeshtha - Deer (male)
  2,  // 18: Mula - Dog
  10, // 19: Purva Ashadha - Monkey
  13, // 20: Uttara Ashadha - Mongoose
  10, // 21: Shravana - Monkey
  12, // 22: Dhanishta - Lion
  0,  // 23: Shatabhisha - Horse
  12, // 24: Purva Bhadrapada - Lion
  4,  // 25: Uttara Bhadrapada - Cow
  6,  // 26: Revati - Elephant
];

const YONI_NAMES = [
  'Horse','Goat','Dog','Cat','Cow','Buffalo','Elephant','Rat',
  'Serpent','Deer','Monkey','Tiger','Lion','Mongoose',
];
const YONI_NAMES_HI = [
  'घोड़ा','बकरी','कुत्ता','बिल्ली','गाय','भैंस','हाथी','चूहा',
  'सर्प','हिरण','बंदर','बाघ','सिंह','नेवला',
];

// Enemy yoni pairs: [yoni1, yoni2] are bitter enemies → 0 points
const YONI_ENEMIES = [
  [0, 5], // Horse - Buffalo
  [6, 12], // Elephant - Lion
  [1, 10], // Goat - Monkey
  [8, 13], // Serpent - Mongoose
  [2, 9], // Dog - Deer
  [3, 7], // Cat - Rat
  [4, 11], // Cow - Tiger
];

function getYoniScore(yoniA, yoniB) {
  if (yoniA === yoniB) return 4;
  for (const [e1, e2] of YONI_ENEMIES) {
    if ((yoniA === e1 && yoniB === e2) || (yoniA === e2 && yoniB === e1)) return 0;
  }
  return 2; // Friendly/neutral
}

/**
 * GRAHA MAITRI: Planetary friendship of Moon sign lords
 * Permanent friendships
 */
const PLANET_FRIENDS = {
  Sun:     ['Moon','Mars','Jupiter'],
  Moon:    ['Sun','Mercury'],
  Mars:    ['Sun','Moon','Jupiter'],
  Mercury: ['Sun','Venus'],
  Jupiter: ['Sun','Moon','Mars'],
  Venus:   ['Mercury','Saturn'],
  Saturn:  ['Mercury','Venus'],
};

const PLANET_NEUTRALS = {
  Sun:     ['Mercury'],
  Moon:    ['Mars','Jupiter','Venus','Saturn'],
  Mars:    ['Venus','Saturn'],
  Mercury: ['Mars','Jupiter','Saturn'],
  Jupiter: ['Saturn'],
  Venus:   ['Mars','Jupiter'],
  Saturn:  ['Jupiter'],
};

// Moon sign lords (by Rashi index 0-11)
const MOON_LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];

function isPlanetFriend(p1, p2) {
  if (p1 === p2) return 'friend'; // Same planet
  if (PLANET_FRIENDS[p1]?.includes(p2)) return 'friend';
  if (PLANET_NEUTRALS[p1]?.includes(p2)) return 'neutral';
  return 'enemy';
}

function getGrahaMaitriScore(boyRashiIdx, girlRashiIdx) {
  const boyLord = MOON_LORDS[boyRashiIdx];
  const girlLord = MOON_LORDS[girlRashiIdx];

  const boyToGirl = isPlanetFriend(boyLord, girlLord);
  const girlToBoy = isPlanetFriend(girlLord, boyLord);

  if (boyToGirl === 'friend' && girlToBoy === 'friend') return { score: 5, desc: 'Mutual Friends', desc_hi: 'परस्पर मित्र' };
  if (boyToGirl === 'friend' && girlToBoy === 'neutral') return { score: 4, desc: 'Friend + Neutral', desc_hi: 'मित्र + तटस्थ' };
  if (boyToGirl === 'neutral' && girlToBoy === 'friend') return { score: 4, desc: 'Neutral + Friend', desc_hi: 'तटस्थ + मित्र' };
  if (boyToGirl === 'neutral' && girlToBoy === 'neutral') return { score: 3, desc: 'Mutual Neutral', desc_hi: 'परस्पर तटस्थ' };
  if (boyToGirl === 'friend' && girlToBoy === 'enemy') return { score: 1, desc: 'Friend + Enemy', desc_hi: 'मित्र + शत्रु' };
  if (boyToGirl === 'enemy' && girlToBoy === 'friend') return { score: 1, desc: 'Enemy + Friend', desc_hi: 'शत्रु + मित्र' };
  if (boyToGirl === 'neutral' && girlToBoy === 'enemy') return { score: 0.5, desc: 'Neutral + Enemy', desc_hi: 'तटस्थ + शत्रु' };
  if (boyToGirl === 'enemy' && girlToBoy === 'neutral') return { score: 0.5, desc: 'Enemy + Neutral', desc_hi: 'शत्रु + तटस्थ' };
  return { score: 0, desc: 'Mutual Enemies', desc_hi: 'परस्पर शत्रु' };
}

/**
 * GANA: Temperament based on nakshatra
 * 0=Deva, 1=Manusha, 2=Rakshasa
 */
const GANA_MAP = [
  0, // 0: Ashwini - Deva
  2, // 1: Bharani - Rakshasa (Manushya in some traditions, but Rakshasa is standard)
  0, // 2: Krittika - Rakshasa? Actually Deva in many sources. Using: Rakshasa
  0, // 3: Rohini - Manushya? Using Deva for Rohini is debatable. Standard = Manushya
  0, // 4: Mrigashira - Deva
  2, // 5: Ardra - Manushya (some Rakshasa). Using standard.
  0, // 6: Punarvasu - Deva
  0, // 7: Pushya - Deva
  2, // 8: Ashlesha - Rakshasa
  2, // 9: Magha - Rakshasa
  2, // 10: Purva Phalguni - Manushya (some Rakshasa)
  0, // 11: Uttara Phalguni - Manushya
  0, // 12: Hasta - Deva
  2, // 13: Chitra - Rakshasa (some Manushya)
  0, // 14: Swati - Deva
  2, // 15: Vishakha - Rakshasa
  0, // 16: Anuradha - Deva
  2, // 17: Jyeshtha - Rakshasa
  2, // 18: Mula - Rakshasa
  1, // 19: Purva Ashadha - Manushya
  1, // 20: Uttara Ashadha - Manushya
  0, // 21: Shravana - Deva
  2, // 22: Dhanishta - Rakshasa
  2, // 23: Shatabhisha - Rakshasa
  1, // 24: Purva Bhadrapada - Manushya
  0, // 25: Uttara Bhadrapada - Deva
  0, // 26: Revati - Deva
];

// Standard Gana assignment (Parashara):
const GANA_MAP_STANDARD = [
  0, // Ashwini - Deva
  1, // Bharani - Manushya
  2, // Krittika - Rakshasa
  1, // Rohini - Manushya
  0, // Mrigashira - Deva
  1, // Ardra - Manushya
  0, // Punarvasu - Deva
  0, // Pushya - Deva
  2, // Ashlesha - Rakshasa
  2, // Magha - Rakshasa
  1, // Purva Phalguni - Manushya
  1, // Uttara Phalguni - Manushya
  0, // Hasta - Deva
  2, // Chitra - Rakshasa (some say Manushya)
  0, // Swati - Deva
  2, // Vishakha - Rakshasa
  0, // Anuradha - Deva
  2, // Jyeshtha - Rakshasa
  2, // Mula - Rakshasa
  1, // Purva Ashadha - Manushya
  1, // Uttara Ashadha - Manushya
  0, // Shravana - Deva
  2, // Dhanishta - Rakshasa
  2, // Shatabhisha - Rakshasa
  1, // Purva Bhadrapada - Manushya
  0, // Uttara Bhadrapada - Deva
  0, // Revati - Deva
];

const GANA_NAMES = { 0: 'Deva', 1: 'Manushya', 2: 'Rakshasa' };
const GANA_NAMES_HI = { 0: 'देव', 1: 'मनुष्य', 2: 'राक्षस' };

// Gana compatibility matrix [boyGana][girlGana]
const GANA_SCORE_MATRIX = [
  [6, 5, 1], // Deva boy vs Deva/Manusha/Rakshasa girl
  [5, 6, 0], // Manusha boy
  [1, 0, 6], // Rakshasa boy
];

/**
 * BHAKOOT: Rashi-based position compatibility
 * 7 points if compatible, 0 if Bhakoot Dosha (2/12, 5/9, 6/8)
 */
function getBhakootScore(boyRashiIdx, girlRashiIdx) {
  const n_b_to_g = ((girlRashiIdx - boyRashiIdx + 12) % 12) + 1;
  const n_g_to_b = ((boyRashiIdx - girlRashiIdx + 12) % 12) + 1;

  const hasBhakootDosha =
    (n_b_to_g === 2  && n_g_to_b === 12) || (n_b_to_g === 12 && n_g_to_b === 2) ||
    (n_b_to_g === 5  && n_g_to_b === 9)  || (n_b_to_g === 9  && n_g_to_b === 5) ||
    (n_b_to_g === 6  && n_g_to_b === 8)  || (n_b_to_g === 8  && n_g_to_b === 6);

  return {
    score: hasBhakootDosha ? 0 : 7,
    dosha: hasBhakootDosha,
    position_bg: `${n_b_to_g}/${n_g_to_b}`,
    desc: hasBhakootDosha ? `${n_b_to_g}/${n_g_to_b} Bhakoot Dosha` : 'No Bhakoot Dosha',
    desc_hi: hasBhakootDosha ? `${n_b_to_g}/${n_g_to_b} भकूट दोष` : 'भकूट दोष नहीं',
  };
}

/**
 * NADI: Physiological compatibility (most critical - 8 points)
 * 0=Adi (Vata), 1=Madhya (Pitta), 2=Antya (Kapha)
 * Same nadi = Nadi Dosha (0 points)
 */
const NADI_MAP = [
  0, // 0: Ashwini - Adi
  2, // 1: Bharani - Antya
  1, // 2: Krittika - Madhya
  0, // 3: Rohini - Adi
  1, // 4: Mrigashira - Madhya
  2, // 5: Ardra - Antya
  0, // 6: Punarvasu - Adi
  1, // 7: Pushya - Madhya
  2, // 8: Ashlesha - Antya
  0, // 9: Magha - Adi
  1, // 10: Purva Phalguni - Madhya
  2, // 11: Uttara Phalguni - Antya
  0, // 12: Hasta - Adi
  1, // 13: Chitra - Madhya
  2, // 14: Swati - Antya
  0, // 15: Vishakha - Adi
  1, // 16: Anuradha - Madhya
  2, // 17: Jyeshtha - Antya
  0, // 18: Mula - Adi
  1, // 19: Purva Ashadha - Madhya
  2, // 20: Uttara Ashadha - Antya
  0, // 21: Shravana - Adi
  1, // 22: Dhanishta - Madhya
  2, // 23: Shatabhisha - Antya
  0, // 24: Purva Bhadrapada - Adi
  1, // 25: Uttara Bhadrapada - Madhya
  2, // 26: Revati - Antya
];

const NADI_NAMES = { 0: 'Adi (Vata)', 1: 'Madhya (Pitta)', 2: 'Antya (Kapha)' };
const NADI_NAMES_HI = { 0: 'आदि (वात)', 1: 'मध्य (पित्त)', 2: 'अंत्य (कफ)' };

// ─────────────────────────────────────────
//  MAIN GUNA MILAP FUNCTION
// ─────────────────────────────────────────

/**
 * Compute full Ashtakoot Guna Milap.
 * @param {object} boyData - { nakshatraIndex, rashiIndex } for the boy's Moon
 * @param {object} girlData - { nakshatraIndex, rashiIndex } for the girl's Moon
 * @returns {object} Full breakdown of all 8 kootas with scores
 */
export function computeGunaMilap(boyData, girlData) {
  const { nakshatraIndex: boyNak, rashiIndex: boyRashi } = boyData;
  const { nakshatraIndex: girlNak, rashiIndex: girlRashi } = girlData;

  // 1. VARNA (max: 1)
  const boyVarna = VARNA_MAP[boyRashi];
  const girlVarna = VARNA_MAP[girlRashi];
  const varnaScore = boyVarna <= girlVarna ? 1 : 0; // lower number = higher varna
  const varnaResult = {
    name_en: 'Varna',
    name_hi: 'वर्ण',
    maxScore: 1,
    score: varnaScore,
    boy_val_en: VARNA_NAMES[boyVarna],
    boy_val_hi: VARNA_NAMES_HI[boyVarna],
    girl_val_en: VARNA_NAMES[girlVarna],
    girl_val_hi: VARNA_NAMES_HI[girlVarna],
    dosha: false,
    desc_en: varnaScore === 1 ? 'Compatible Varna' : 'Incompatible Varna',
    desc_hi: varnaScore === 1 ? 'अनुकूल वर्ण' : 'प्रतिकूल वर्ण',
  };

  // 2. VASHYA (max: 2)
  const boyVashya = VASHYA_MAP[boyRashi];
  const girlVashya = VASHYA_MAP[girlRashi];
  const vashyaScore = VASHYA_SCORE_MATRIX[boyVashya][girlVashya];
  const vashyaResult = {
    name_en: 'Vashya',
    name_hi: 'वश्य',
    maxScore: 2,
    score: vashyaScore,
    boy_val_en: VASHYA_NAMES[boyVashya],
    boy_val_hi: VASHYA_NAMES_HI[boyVashya],
    girl_val_en: VASHYA_NAMES[girlVashya],
    girl_val_hi: VASHYA_NAMES_HI[girlVashya],
    dosha: false,
    desc_en: `${VASHYA_NAMES[boyVashya]} - ${VASHYA_NAMES[girlVashya]}`,
    desc_hi: `${VASHYA_NAMES_HI[boyVashya]} - ${VASHYA_NAMES_HI[girlVashya]}`,
  };

  // 3. TARA (max: 3)
  // Count from boy's nakshatra to girl's nakshatra
  const n_b_to_g = ((girlNak - boyNak + 27) % 27) + 1;
  const n_g_to_b = ((boyNak - girlNak + 27) % 27) + 1;
  const tara_b_to_g = ((n_b_to_g - 1) % 9); // 0-indexed tara type
  const tara_g_to_b = ((n_g_to_b - 1) % 9);
  const isGoodBG = GOOD_TARAS.includes(tara_b_to_g);
  const isGoodGB = GOOD_TARAS.includes(tara_g_to_b);
  let taraScore;
  if (isGoodBG && isGoodGB) taraScore = 3;
  else if (isGoodBG || isGoodGB) taraScore = 1.5;
  else taraScore = 0;

  const taraResult = {
    name_en: 'Tara',
    name_hi: 'तारा',
    maxScore: 3,
    score: taraScore,
    boy_val_en: TARA_NAMES[tara_b_to_g],
    boy_val_hi: TARA_NAMES_HI[tara_b_to_g],
    girl_val_en: TARA_NAMES[tara_g_to_b],
    girl_val_hi: TARA_NAMES_HI[tara_g_to_b],
    dosha: taraScore === 0,
    desc_en: `Boy→Girl: ${TARA_NAMES[tara_b_to_g]}, Girl→Boy: ${TARA_NAMES[tara_g_to_b]}`,
    desc_hi: `वर→वधू: ${TARA_NAMES_HI[tara_b_to_g]}, वधू→वर: ${TARA_NAMES_HI[tara_g_to_b]}`,
  };

  // 4. YONI (max: 4)
  const boyYoni = YONI_MAP[boyNak];
  const girlYoni = YONI_MAP[girlNak];
  const yoniScore = getYoniScore(boyYoni, girlYoni);
  const yoniResult = {
    name_en: 'Yoni',
    name_hi: 'योनि',
    maxScore: 4,
    score: yoniScore,
    boy_val_en: YONI_NAMES[boyYoni],
    boy_val_hi: YONI_NAMES_HI[boyYoni],
    girl_val_en: YONI_NAMES[girlYoni],
    girl_val_hi: YONI_NAMES_HI[girlYoni],
    dosha: yoniScore === 0,
    desc_en: yoniScore === 4 ? 'Same Yoni' : yoniScore === 0 ? 'Enemy Yoni' : 'Friendly Yoni',
    desc_hi: yoniScore === 4 ? 'समान योनि' : yoniScore === 0 ? 'शत्रु योनि' : 'मित्र योनि',
  };

  // 5. GRAHA MAITRI (max: 5)
  const grahaMaitri = getGrahaMaitriScore(boyRashi, girlRashi);
  const grahaMaitriResult = {
    name_en: 'Graha Maitri',
    name_hi: 'ग्रह मैत्री',
    maxScore: 5,
    score: grahaMaitri.score,
    boy_val_en: MOON_LORDS[boyRashi],
    boy_val_hi: translatePlanet(MOON_LORDS[boyRashi]),
    girl_val_en: MOON_LORDS[girlRashi],
    girl_val_hi: translatePlanet(MOON_LORDS[girlRashi]),
    dosha: grahaMaitri.score === 0,
    desc_en: grahaMaitri.desc,
    desc_hi: grahaMaitri.desc_hi,
  };

  // 6. GANA (max: 6)
  const boyGana = GANA_MAP_STANDARD[boyNak];
  const girlGana = GANA_MAP_STANDARD[girlNak];
  const ganaScore = GANA_SCORE_MATRIX[boyGana][girlGana];
  const ganaResult = {
    name_en: 'Gana',
    name_hi: 'गण',
    maxScore: 6,
    score: ganaScore,
    boy_val_en: GANA_NAMES[boyGana],
    boy_val_hi: GANA_NAMES_HI[boyGana],
    girl_val_en: GANA_NAMES[girlGana],
    girl_val_hi: GANA_NAMES_HI[girlGana],
    dosha: ganaScore === 0,
    desc_en: ganaScore === 6 ? 'Same Gana' : ganaScore === 0 ? 'Gana Dosha' : 'Partial Compatibility',
    desc_hi: ganaScore === 6 ? 'समान गण' : ganaScore === 0 ? 'गण दोष' : 'आंशिक अनुकूलता',
  };

  // 7. BHAKOOT (max: 7)
  const bhakootData = getBhakootScore(boyRashi, girlRashi);
  const bhakootResult = {
    name_en: 'Bhakoot',
    name_hi: 'भकूट',
    maxScore: 7,
    score: bhakootData.score,
    boy_val_en: RASHIS[boyRashi].name_en,
    boy_val_hi: RASHIS[boyRashi].name_hi,
    girl_val_en: RASHIS[girlRashi].name_en,
    girl_val_hi: RASHIS[girlRashi].name_hi,
    dosha: bhakootData.dosha,
    desc_en: bhakootData.desc,
    desc_hi: bhakootData.desc_hi,
  };

  // 8. NADI (max: 8)
  const boyNadi = NADI_MAP[boyNak];
  const girlNadi = NADI_MAP[girlNak];
  const nadiDosha = boyNadi === girlNadi;

  // Nadi Dosha cancellation rules:
  // 1. Both born in same sign (Rashi) → Nadi Dosha cancelled
  // 2. Born in same nakshatra but different Pada → Nadi Dosha cancelled
  let nadiCancelled = false;
  let nadiCancelReason = '';
  if (nadiDosha && boyRashi === girlRashi) {
    nadiCancelled = true;
    nadiCancelReason = 'Same Rashi cancels Nadi Dosha';
  }

  const nadiScore = nadiDosha && !nadiCancelled ? 0 : 8;
  const nadiResult = {
    name_en: 'Nadi',
    name_hi: 'नाड़ी',
    maxScore: 8,
    score: nadiScore,
    boy_val_en: NADI_NAMES[boyNadi],
    boy_val_hi: NADI_NAMES_HI[boyNadi],
    girl_val_en: NADI_NAMES[girlNadi],
    girl_val_hi: NADI_NAMES_HI[girlNadi],
    dosha: nadiDosha && !nadiCancelled,
    doshaText: nadiDosha ? (nadiCancelled ? `Nadi Dosha (Cancelled: ${nadiCancelReason})` : 'Nadi Dosha') : '',
    doshaText_hi: nadiDosha ? (nadiCancelled ? `नाड़ी दोष (रद्द: ${nadiCancelReason})` : 'नाड़ी दोष') : '',
    desc_en: nadiDosha ? (nadiCancelled ? `Nadi Dosha Cancelled` : 'Nadi Dosha - Critical!') : 'Different Nadi - Excellent',
    desc_hi: nadiDosha ? (nadiCancelled ? 'नाड़ी दोष रद्द' : 'नाड़ी दोष - गंभीर!') : 'भिन्न नाड़ी - उत्तम',
  };

  // TOTAL
  const kootas = [varnaResult, vashyaResult, taraResult, yoniResult, grahaMaitriResult, ganaResult, bhakootResult, nadiResult];
  const totalScore = kootas.reduce((sum, k) => sum + k.score, 0);
  const hasAnyDosha = kootas.some(k => k.dosha);

  // Match quality rating
  let matchRating, matchRating_hi;
  if (totalScore >= 31) { matchRating = 'Excellent'; matchRating_hi = 'उत्तम'; }
  else if (totalScore >= 24) { matchRating = 'Good'; matchRating_hi = 'अच्छा'; }
  else if (totalScore >= 18) { matchRating = 'Average'; matchRating_hi = 'सामान्य'; }
  else { matchRating = 'Poor'; matchRating_hi = 'कमज़ोर'; }

  return {
    kootas,
    totalScore: parseFloat(totalScore.toFixed(1)),
    maxScore: 36,
    percentage: Math.round((totalScore / 36) * 100),
    matchRating,
    matchRating_hi,
    hasAnyDosha,
    boyMoonNakshatra: NAKSHATRAS[boyNak]?.name_en,
    boyMoonNakshatra_hi: NAKSHATRAS[boyNak]?.name_hi,
    boyMoonRashi: RASHIS[boyRashi]?.name_en,
    boyMoonRashi_hi: RASHIS[boyRashi]?.name_hi,
    girlMoonNakshatra: NAKSHATRAS[girlNak]?.name_en,
    girlMoonNakshatra_hi: NAKSHATRAS[girlNak]?.name_hi,
    girlMoonRashi: RASHIS[girlRashi]?.name_en,
    girlMoonRashi_hi: RASHIS[girlRashi]?.name_hi,
  };
}

// Helper: translate planet name to Hindi
function translatePlanet(name) {
  const map = {
    Sun: 'सूर्य', Moon: 'चंद्र', Mercury: 'बुध', Venus: 'शुक्र',
    Mars: 'मंगल', Jupiter: 'बृहस्पति', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
  };
  return map[name] || name;
}

export { VARNA_NAMES, VASHYA_NAMES, YONI_NAMES, GANA_NAMES, NADI_NAMES, MOON_LORDS };
