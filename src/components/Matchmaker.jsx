import React, { useState, useEffect } from 'react';
import { db } from '../db.js';
import { computeKundli, RASHIS, NAKSHATRAS } from '../utils/astrologyEngine.js';
import { computeGunaMilap } from '../utils/gunaMilap.js';
import translations from '../utils/translations.js';

export default function Matchmaker({ lang = 'en' }) {
  const t = translations[lang];

  const [savedCustomers, setSavedCustomers] = useState([]);
  
  // Selection modes: 'saved' or 'manual'
  const [boyMode, setBoyMode] = useState('saved');
  const [girlMode, setGirlMode] = useState('saved');

  // Selected saved customer IDs
  const [selectedBoyId, setSelectedBoyId] = useState('');
  const [selectedGirlId, setSelectedGirlId] = useState('');

  // Manual selectors
  const [manualBoy, setManualBoy] = useState({ rashiIdx: 0, nakIdx: 0 });
  const [manualGirl, setManualGirl] = useState({ rashiIdx: 0, nakIdx: 0 });

  const [result, setResult] = useState(null);

  // Load saved customers
  useEffect(() => {
    async function load() {
      const list = await db.customers.toArray();
      setSavedCustomers(list);
    }
    load();
  }, []);

  const handleMatch = () => {
    let boyInput = null;
    let girlInput = null;

    // Resolve Boy Data
    if (boyMode === 'saved' && selectedBoyId) {
      const cust = savedCustomers.find(c => c.id === Number(selectedBoyId));
      if (cust) {
        const kData = computeKundli(
          cust.year, cust.month, cust.day, 
          cust.hour, cust.minute, cust.second || 0,
          cust.timezone, cust.latitude, cust.longitude
        );
        boyInput = {
          nakshatraIndex: kData.panchang.moonNakshatraIndex,
          rashiIndex: kData.planetData['Moon'].rashiIndex
        };
      }
    } else if (boyMode === 'manual') {
      boyInput = {
        nakshatraIndex: Number(manualBoy.nakIdx),
        rashiIndex: Number(manualBoy.rashiIdx)
      };
    }

    // Resolve Girl Data
    if (girlMode === 'saved' && selectedGirlId) {
      const cust = savedCustomers.find(c => c.id === Number(selectedGirlId));
      if (cust) {
        const kData = computeKundli(
          cust.year, cust.month, cust.day, 
          cust.hour, cust.minute, cust.second || 0,
          cust.timezone, cust.latitude, cust.longitude
        );
        girlInput = {
          nakshatraIndex: kData.panchang.moonNakshatraIndex,
          rashiIndex: kData.planetData['Moon'].rashiIndex
        };
      }
    } else if (girlMode === 'manual') {
      girlInput = {
        nakshatraIndex: Number(manualGirl.nakIdx),
        rashiIndex: Number(manualGirl.rashiIdx)
      };
    }

    if (boyInput && girlInput) {
      const milap = computeGunaMilap(boyInput, girlInput);
      setResult(milap);
    } else {
      alert(lang === 'hi' ? 'कृपया दोनों वर और वधू का विवरण चुनें।' : 'Please select/enter details for both Groom and Bride.');
    }
  };

  const getMatchRatingColor = (rating) => {
    if (rating === 'Excellent') return '#22c55e';
    if (rating === 'Good') return '#14b8a6';
    if (rating === 'Average') return '#eab308';
    return '#ef4444';
  };

  return (
    <div>
      <div className="card">
        <h2 className="section-title">{t.kundliMatching}</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {lang === 'hi'
            ? 'वर (लड़का) और वधू (लड़की) की जन्म कुंडलियों के चंद्र नक्षत्र और राशि के आधार पर अष्टकूट गुण मिलान की गणना करें।'
            : 'Calculate Ashtakoot Guna Milan compatibility matches based on Moon Nakshatra and Rashi of Groom (Boy) and Bride (Girl).'}
        </p>

        {/* Form Inputs Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Groom Panel */}
          <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '2rem' }}>
            <h3 className="section-title" style={{ fontSize: '1.1rem', borderColor: '#3b82f6', color: '#1d4ed8' }}>
              {t.boy}
            </h3>
            
            <div className="form-group">
              <label>{lang === 'hi' ? 'विवरण प्रकार' : 'Details Type'}</label>
              <div className="lang-toggle" style={{ width: 'max-content', marginBottom: '1rem' }}>
                <button className={`lang-btn ${boyMode === 'saved' ? 'active' : ''}`} onClick={() => setBoyMode('saved')}>
                  {lang === 'hi' ? 'सहेजे गए ग्राहक' : 'Saved Customer'}
                </button>
                <button className={`lang-btn ${boyMode === 'manual' ? 'active' : ''}`} onClick={() => setBoyMode('manual')}>
                  {lang === 'hi' ? 'मैन्युअल प्रविष्टि' : 'Manual Entry'}
                </button>
              </div>
            </div>

            {boyMode === 'saved' ? (
              <div className="form-group">
                <label>{lang === 'hi' ? 'वर चुनें' : 'Select Groom'}</label>
                <select 
                  className="input-field" 
                  value={selectedBoyId} 
                  onChange={e => setSelectedBoyId(e.target.value)}
                >
                  <option value="">-- {lang === 'hi' ? 'वर का नाम चुनें' : 'Select Groom Name'} --</option>
                  {savedCustomers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatDate(new Date(c.year, c.month - 1, c.day))})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-row">
                <div className="form-group">
                  <label>{t.rashi}</label>
                  <select 
                    className="input-field"
                    value={manualBoy.rashiIdx}
                    onChange={e => setManualBoy({ ...manualBoy, rashiIdx: e.target.value })}
                  >
                    {RASHIS.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.num}. {lang === 'hi' ? r.name_hi : r.name_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t.nakshatra}</label>
                  <select 
                    className="input-field"
                    value={manualBoy.nakIdx}
                    onChange={e => setManualBoy({ ...manualBoy, nakIdx: e.target.value })}
                  >
                    {NAKSHATRAS.map(n => (
                      <option key={n.id} value={n.id}>
                        {n.id + 1}. {lang === 'hi' ? n.name_hi : n.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Bride Panel */}
          <div>
            <h3 className="section-title" style={{ fontSize: '1.1rem', borderColor: '#ec4899', color: '#be185d' }}>
              {t.girl}
            </h3>

            <div className="form-group">
              <label>{lang === 'hi' ? 'विवरण प्रकार' : 'Details Type'}</label>
              <div className="lang-toggle" style={{ width: 'max-content', marginBottom: '1rem' }}>
                <button className={`lang-btn ${girlMode === 'saved' ? 'active' : ''}`} onClick={() => setGirlMode('saved')}>
                  {lang === 'hi' ? 'सहेजे गए ग्राहक' : 'Saved Customer'}
                </button>
                <button className={`lang-btn ${girlMode === 'manual' ? 'active' : ''}`} onClick={() => setGirlMode('manual')}>
                  {lang === 'hi' ? 'मैन्युअल प्रविष्टि' : 'Manual Entry'}
                </button>
              </div>
            </div>

            {girlMode === 'saved' ? (
              <div className="form-group">
                <label>{lang === 'hi' ? 'वधू चुनें' : 'Select Bride'}</label>
                <select 
                  className="input-field" 
                  value={selectedGirlId} 
                  onChange={e => setSelectedGirlId(e.target.value)}
                >
                  <option value="">-- {lang === 'hi' ? 'वधू का नाम चुनें' : 'Select Bride Name'} --</option>
                  {savedCustomers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatDate(new Date(c.year, c.month - 1, c.day))})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-row">
                <div className="form-group">
                  <label>{t.rashi}</label>
                  <select 
                    className="input-field"
                    value={manualGirl.rashiIdx}
                    onChange={e => setManualGirl({ ...manualGirl, rashiIdx: e.target.value })}
                  >
                    {RASHIS.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.num}. {lang === 'hi' ? r.name_hi : r.name_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t.nakshatra}</label>
                  <select 
                    className="input-field"
                    value={manualGirl.nakIdx}
                    onChange={e => setManualGirl({ ...manualGirl, nakIdx: e.target.value })}
                  >
                    {NAKSHATRAS.map(n => (
                      <option key={n.id} value={n.id}>
                        {n.id + 1}. {lang === 'hi' ? n.name_hi : n.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Match Button */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
          <button className="btn btn-primary" onClick={handleMatch} style={{ padding: '0.85rem 3rem', fontSize: '1.05rem' }}>
            {lang === 'hi' ? 'गुण मिलान करें' : 'Match Kundlis'}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <div className="milap-score-container">
            <div className="milap-score">{result.totalScore} / 36</div>
            <div 
              className="milap-rating"
              style={{ color: getMatchRatingColor(result.matchRating) }}
            >
              {lang === 'hi' ? result.matchRating_hi : result.matchRating}
            </div>
            
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {t.boy}: <strong>{lang === 'hi' ? result.boyMoonNakshatra_hi : result.boyMoonNakshatra} ({lang === 'hi' ? result.boyMoonRashi_hi : result.boyMoonRashi})</strong>
              <span style={{ margin: '0 1rem' }}>|</span>
              {t.girl}: <strong>{lang === 'hi' ? result.girlMoonNakshatra_hi : result.girlMoonNakshatra} ({lang === 'hi' ? result.girlMoonRashi_hi : result.girlMoonRashi})</strong>
            </p>
          </div>

          <h3 className="section-title">{t.matchScore}</h3>
          
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'hi' ? 'कूट श्रेणी' : 'Koota Category'}</th>
                  <th>{lang === 'hi' ? 'वर विवरण' : 'Groom Value'}</th>
                  <th>{lang === 'hi' ? 'वधू विवरण' : 'Bride Value'}</th>
                  <th style={{ textAlign: 'center' }}>{lang === 'hi' ? 'प्राप्त अंक' : 'Obtained Points'}</th>
                  <th style={{ textAlign: 'center' }}>{lang === 'hi' ? 'अधिकतम अंक' : 'Max Points'}</th>
                  <th>{lang === 'hi' ? 'टिप्पणी' : 'Analysis'}</th>
                </tr>
              </thead>
              <tbody>
                {result.kootas.map(k => (
                  <tr key={k.name_en} style={{ backgroundColor: k.dosha ? '#fee2e2' : 'transparent' }}>
                    <td style={{ fontWeight: '600' }}>{lang === 'hi' ? k.name_hi : k.name_en}</td>
                    <td>{lang === 'hi' ? k.boy_val_hi : k.boy_val_en}</td>
                    <td>{lang === 'hi' ? k.girl_val_hi : k.girl_val_en}</td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{k.score}</td>
                    <td style={{ textAlign: 'center' }}>{k.maxScore}</td>
                    <td style={{ color: k.dosha ? '#ef4444' : 'inherit' }}>
                      {lang === 'hi' ? k.desc_hi : k.desc_en}
                      {k.dosha && <span style={{ marginLeft: '0.5rem', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.75rem', padding: '0.1rem 0.4rem', backgroundColor: '#ef4444', color: '#ffffff', borderRadius: '4px' }}>{t.dosha}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
