import React, { useState, useRef } from 'react';
import KundliChart from './KundliChart.jsx';
import translations from '../utils/translations.js';
import { getDegMinSec, formatDate, RASHIS, NAKSHATRAS, PLANETS } from '../utils/astrologyEngine.js';

export default function KundliReport({ kundliData, lang = 'en', onDownloadPDF }) {
  if (!kundliData) return null;

  const t = translations[lang];
  const reportRef = useRef();

  const [chartStyle, setChartStyle] = useState('north'); // 'north' or 'south'
  const [activeMahaIdx, setActiveMahaIdx] = useState(null); // active Mahadasha index clicked for Antardasha list

  const { planetData, lagnaSignIndex, dashas, panchang, ashtakvarga } = kundliData;

  const planetsList = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Lagna'];

  // Helper to format Date
  const formatDateTime = (dateObj) => {
    return formatDate(dateObj);
  };

  // Render a specific prediction based on Moon Nakshatra & Moon Rashi
  const getMoonPredictions = () => {
    const nakIdx = panchang.moonNakshatraIndex;
    const rashiIdx = planetData['Moon'].rashiIndex;

    const rashiPredEn = [
      'Aries: Dynamic, leadership qualities, enthusiastic, impulsive, and loves taking on new challenges.',
      'Taurus: Stable, determined, highly artistic, enjoys luxury, patient, and reliable.',
      'Gemini: Highly intellectual, communicative, versatile, restless, and loves learning new concepts.',
      'Cancer: Emotional, nurturing, deeply attached to family, intuitive, and protective.',
      'Leo: Generous, proud, natural leader, creative, loves attention, and warm-hearted.',
      'Virgo: Analytical, detail-oriented, helpful, health-conscious, and thrives in organized environments.',
      'Libra: Diplomatic, artistic, values harmony and relationships, peaceful, and balanced.',
      'Scorpio: Intense, passionate, highly secretive, intuitive, and has strong transformational qualities.',
      'Sagittarius: Optimistic, philosophical, loves freedom, adventurous, and seeker of truth.',
      'Capricorn: Disciplined, ambitious, practical, highly structured, and values security and career.',
      'Aquarius: Humanitarian, original, independent, eccentric, and loves community and innovation.',
      'Pisces: Compassionate, highly imaginative, spiritual, gentle, and artistically inclined.'
    ];

    const rashiPredHi = [
      'मेष: गतिशील, नेतृत्व के गुण, उत्साही, आवेगी, और नई चुनौतियों को स्वीकार करने के शौकीन।',
      'वृषभ: स्थिर, दृढ़ निश्चयी, अत्यधिक कलात्मक, विलासिता का आनंद लेने वाले, धैर्यवान और विश्वसनीय।',
      'मिथुन: अत्यधिक बुद्धिमान, बातूनी, बहुमुखी प्रतिभा के धनी, बेचैन और नई अवधारणाओं को सीखने के प्रेमी।',
      'कर्क: भावुक, पोषण करने वाले, परिवार से गहरा लगाव रखने वाले, सहज ज्ञान युक्त और सुरक्षात्मक।',
      'सिंह: उदार, स्वाभिमानी, प्राकृतिक नेता, रचनात्मक, ध्यान आकर्षित करने के प्रेमी और स्नेही।',
      'कन्या: विश्लेषणात्मक, विवरण-उन्मुख, मददगार, स्वास्थ्य के प्रति सचेत और व्यवस्थित वातावरण में पनपने वाले।',
      'तुला: राजनयिक, कलात्मक, सद्भाव और संबंधों को महत्व देने वाले, शांतिप्रिय और संतुलित।',
      'वृश्चिक: तीव्र, भावुक, अत्यधिक गुप्तप्रिय, सहज और मजबूत परिवर्तनकारी गुणों वाले।',
      'धनु: आशावादी, दार्शनिक, स्वतंत्रता-प्रेमी, साहसी और सत्य के खोजी।',
      'मकर: अनुशासित, महत्वाकांक्षी, व्यावहारिक, अत्यधिक संरचित और सुरक्षा एवं करियर को महत्व देने वाले।',
      'कुंभ: मानवतावादी, मौलिक, स्वतंत्र, विलक्षण और समुदाय एवं नवाचार से प्रेम करने वाले।',
      'मीन: दयालु, अत्यधिक कल्पनाशील, आध्यात्मिक, सौम्य और कलात्मक झुकाव वाले।'
    ];

    const nakPredEn = `Nakshatra ${panchang.moonNakshatra_en}: Bestows qualities of intelligence, popularity, and general success in life. Indicates a strong emotional resilience and dynamic personality.`;
    const nakPredHi = `नक्षत्र ${panchang.moonNakshatra_hi}: यह जीवन में बुद्धि, लोकप्रियता और सामान्य सफलता प्रदान करता है। यह एक मजबूत भावनात्मक लचीलापन और गतिशील व्यक्तित्व का संकेत देता है।`;

    return {
      rashi: lang === 'hi' ? rashiPredHi[rashiIdx] : rashiPredEn[rashiIdx],
      nakshatra: lang === 'hi' ? nakPredHi : nakPredEn
    };
  };

  const predictions = getMoonPredictions();

  return (
    <div className="card" style={{ marginTop: '1.5rem' }} ref={reportRef} id="kundli-report-print">
      {/* Action Header */}
      <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 className="section-title" style={{ margin: 0 }}>
            {lang === 'hi' ? 'विस्तृत कुंडली विवरण' : 'Detailed Kundli Report'}
          </h2>
        </div>
        <div className="header-actions">
          {/* Chart Style Switcher */}
          <div className="lang-toggle">
            <button className={`lang-btn ${chartStyle === 'north' ? 'active' : ''}`} onClick={() => setChartStyle('north')}>
              {t.northIndian}
            </button>
            <button className={`lang-btn ${chartStyle === 'south' ? 'active' : ''}`} onClick={() => setChartStyle('south')}>
              {t.southIndian}
            </button>
          </div>
          
          <button className="btn btn-primary" onClick={() => onDownloadPDF('kundli-report-print')}>
            {t.downloadPDF}
          </button>
        </div>
      </div>

      {/* Grid Layout */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Panchang & Basic Info */}
        <div>
          <h3 className="section-title">{t.panchang}</h3>
          <div className="panchang-grid">
            <div className="panchang-item">
              <div className="panchang-label">{t.tithi}</div>
              <div className="panchang-value">{lang === 'hi' ? panchang.tithi_hi : panchang.tithi_en}</div>
            </div>
            <div className="panchang-item">
              <div className="panchang-label">{t.nakshatra}</div>
              <div className="panchang-value">{lang === 'hi' ? panchang.moonNakshatra_hi : panchang.moonNakshatra_en} ({t.pada} {panchang.moonPada})</div>
            </div>
            <div className="panchang-item">
              <div className="panchang-label">{t.yoga}</div>
              <div className="panchang-value">{lang === 'hi' ? panchang.yoga_hi : panchang.yoga_en}</div>
            </div>
            <div className="panchang-item">
              <div className="panchang-label">{t.karana}</div>
              <div className="panchang-value">{lang === 'hi' ? panchang.karana_hi : panchang.karana_en}</div>
            </div>
            <div className="panchang-item">
              <div className="panchang-label">{t.weekday}</div>
              <div className="panchang-value">{lang === 'hi' ? panchang.weekday_hi : panchang.weekday_en}</div>
            </div>
            <div className="panchang-item">
              <div className="panchang-label">{t.ayanamsha}</div>
              <div className="panchang-value">{getDegMinSec(kundliData.ayanamsha)}</div>
            </div>
          </div>
        </div>

        {/* Charts Container */}
        <div>
          <div className="charts-container">
            <div>
              <h3 className="section-title">{t.birthChart}</h3>
              <KundliChart 
                planetData={planetData} 
                style={chartStyle} 
                lagnaSignIndex={lagnaSignIndex} 
                lang={lang} 
                chartType="D-1" 
              />
            </div>
            <div>
              <h3 className="section-title">{t.navamsaChart}</h3>
              <KundliChart 
                planetData={planetData} 
                style={chartStyle} 
                lagnaSignIndex={lagnaSignIndex} 
                lang={lang} 
                chartType="D-9" 
              />
            </div>
          </div>
        </div>

        {/* Planetary Positions Table */}
        <div>
          <h3 className="section-title">{t.planetaryPositions}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.planet}</th>
                  <th>{t.degree}</th>
                  <th>{t.rashi}</th>
                  <th>{t.nakshatra}</th>
                  <th>{t.pada}</th>
                  <th>{t.lord}</th>
                  <th>{t.house}</th>
                </tr>
              </thead>
              <tbody>
                {planetsList.map(pId => {
                  const pInfo = planetData[pId];
                  if (!pInfo) return null;
                  const plConfig = PLANETS.find(pl => pl.id === pId);
                  const isRetro = pInfo.isRetrograde;

                  return (
                    <tr key={pId} style={{ fontWeight: pId === 'Lagna' ? 'bold' : 'normal' }}>
                      <td style={{ color: plConfig?.color, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>{plConfig ? (lang === 'hi' ? plConfig.name_hi : plConfig.name_en) : pId}</span>
                        {isRetro && <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.3rem', backgroundColor: '#fee2e2', color: '#ef4444', borderRadius: '4px' }}>{t.retrograde}</span>}
                      </td>
                      <td>{getDegMinSec(pInfo.degInRashi)}</td>
                      <td>{lang === 'hi' ? pInfo.rashi.name_hi : pInfo.rashi.name_en}</td>
                      <td>{lang === 'hi' ? pInfo.nakshatra.name_hi : pInfo.nakshatra.name_en}</td>
                      <td>{pInfo.pada}</td>
                      <td>{lang === 'hi' ? pInfo.nakshatra.ruler_hi : pInfo.nakshatra.ruler}</td>
                      <td>{pInfo.house}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vimshottari Dasha */}
        <div>
          <h3 className="section-title">{t.vimshottariDasha}</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            {lang === 'hi' ? '* किसी महादशा पर क्लिक करके उसकी अंतर्दशाओं की सूची देखें' : '* Click on any Mahadasha to inspect its Antardashas'}
          </p>
          <div className="dasha-container">
            {dashas.map((maha, idx) => {
              const isActive = activeMahaIdx === idx;
              return (
                <div key={maha.planet} style={{ marginBottom: '0.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                  <div 
                    className={`dasha-row ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveMahaIdx(isActive ? null : idx)}
                  >
                    <div className="dasha-info">
                      <span className="dasha-name">{lang === 'hi' ? maha.name_hi : maha.name_en}</span>
                      <span>({maha.years} {t.years})</span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {formatDate(maha.startDate)} – {formatDate(maha.endDate)}
                    </div>
                  </div>

                  {/* Render Antardashas list if active */}
                  {isActive && (
                    <div style={{ backgroundColor: '#fafaf9', padding: '0.5rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
                      <table className="data-table" style={{ marginTop: 0 }}>
                        <thead>
                          <tr>
                            <th>{t.antardasha}</th>
                            <th>{t.years}</th>
                            <th>{t.startDate}</th>
                            <th>{t.endDate}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {maha.antardashas.map(anta => (
                            <tr key={anta.planet}>
                              <td>{lang === 'hi' ? anta.name_hi : anta.name_en}</td>
                              <td>{anta.years}</td>
                              <td>{formatDate(anta.startDate)}</td>
                              <td>{formatDate(anta.endDate)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Ashtakvarga Table */}
        <div>
          <h3 className="section-title">{t.ashtakvarga}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.planet} / Rashi</th>
                  {RASHIS.map(r => (
                    <th key={r.id} style={{ textAlign: 'center' }}>
                      {lang === 'hi' ? r.name_hi : r.name_en.substring(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.keys(ashtakvarga).filter(k => k !== 'Sarva').map(pId => {
                  const pConfig = PLANETS.find(p => p.id === pId);
                  return (
                    <tr key={pId}>
                      <td style={{ fontWeight: '500', color: pConfig?.color }}>
                        {pConfig ? (lang === 'hi' ? pConfig.name_hi : pConfig.name_en) : pId}
                      </td>
                      {ashtakvarga[pId].map((score, sIdx) => (
                        <td key={sIdx} style={{ textAlign: 'center' }}>{score}</td>
                      ))}
                    </tr>
                  );
                })}
                <tr style={{ fontWeight: 'bold', backgroundColor: '#fff7ed' }}>
                  <td style={{ color: 'var(--accent-saffron)' }}>{t.sarvashtakvarga}</td>
                  {ashtakvarga.Sarva.map((score, sIdx) => (
                    <td key={sIdx} style={{ textAlign: 'center', color: 'var(--accent-saffron)' }}>{score}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Interpretations */}
        <div>
          <h3 className="section-title">{lang === 'hi' ? 'सामान्य फलादेश' : 'General Interpretations'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', lineHeight: '1.6' }}>
            <div className="panchang-item">
              <strong style={{ display: 'block', color: 'var(--accent-saffron)', marginBottom: '0.25rem' }}>
                {lang === 'hi' ? 'चंद्र राशि फलादेश:' : 'Moon Sign Predictions:'}
              </strong>
              <span>{predictions.rashi}</span>
            </div>
            <div className="panchang-item">
              <strong style={{ display: 'block', color: 'var(--accent-saffron)', marginBottom: '0.25rem' }}>
                {lang === 'hi' ? 'नक्षत्र फलादेश:' : 'Nakshatra Predictions:'}
              </strong>
              <span>{predictions.nakshatra}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
