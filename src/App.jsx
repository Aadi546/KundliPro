import React, { useState, useEffect } from 'react';
import { db, addCustomer, updateCustomer, deleteCustomer, searchCustomers } from './db.js';
import CITIES from './utils/cities.js';
import translations from './utils/translations.js';
import { computeKundli } from './utils/astrologyEngine.js';

import KundliReport from './components/KundliReport.jsx';
import Matchmaker from './components/Matchmaker.jsx';
import BackupRestore from './components/BackupRestore.jsx';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function App() {
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginCreds, setLoginCreds] = useState({ username: '', pin: '' });
  const [loginError, setLoginError] = useState(false);

  // Active Layout view
  // 'landing', 'dashboard', 'new-kundli', 'saved-customers', 'matchmaker', 'backup-restore'
  const [activeView, setActiveView] = useState('landing');
  const [statusMessage, setStatusMessage] = useState('');

  // Customer List
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [formCustomer, setFormCustomer] = useState({
    id: null,
    name: '',
    gender: 'Male',
    day: 1,
    month: 1,
    year: 1990,
    hour: 12,
    minute: 0,
    city: '',
    latitude: 28.6139,
    longitude: 77.2090,
    timezone: 5.5,
    notes: '',
  });

  // Autocomplete suggestions for city
  const [citySuggestions, setCitySuggestions] = useState([]);

  // Active Kundli Report View
  const [selectedKundli, setSelectedKundli] = useState(null);

  // Load customers
  useEffect(() => {
    if (isLoggedIn) {
      loadCustomers();
    }
  }, [isLoggedIn]);

  const loadCustomers = async () => {
    const list = await db.customers.toArray();
    setCustomers(list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginCreds.username === 'BK' && loginCreds.pin === '131415') {
      setIsLoggedIn(true);
      setLoginError(false);
      setActiveView('dashboard');
    } else {
      setLoginError(true);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginCreds({ username: '', pin: '' });
    setActiveView('landing');
    setSelectedKundli(null);
  };

  // City Search & Autocomplete
  const handleCityChange = (val) => {
    setFormCustomer(prev => ({ ...prev, city: val }));
    if (!val) {
      setCitySuggestions([]);
      return;
    }
    const filtered = CITIES.filter(c => 
      c.name.toLowerCase().startsWith(val.toLowerCase())
    ).slice(0, 5);
    setCitySuggestions(filtered);
  };

  const selectCity = (cityObj) => {
    setFormCustomer(prev => ({
      ...prev,
      city: cityObj.name + (cityObj.state ? `, ${cityObj.state}` : '') + `, ${cityObj.country}`,
      latitude: cityObj.lat,
      longitude: cityObj.lng,
      timezone: cityObj.tz_offset,
    }));
    setCitySuggestions([]);
  };

  // Handle Customer Form Save
  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    const payload = {
      name: formCustomer.name,
      gender: formCustomer.gender,
      day: Number(formCustomer.day),
      month: Number(formCustomer.month),
      year: Number(formCustomer.year),
      hour: Number(formCustomer.hour),
      minute: Number(formCustomer.minute),
      city: formCustomer.city,
      latitude: Number(formCustomer.latitude),
      longitude: Number(formCustomer.longitude),
      timezone: Number(formCustomer.timezone),
      notes: formCustomer.notes,
    };

    if (formCustomer.id) {
      // Edit
      await updateCustomer(formCustomer.id, payload);
      setStatusMessage('Customer updated successfully!');
    } else {
      // Add
      await addCustomer(payload);
      setStatusMessage('Customer added successfully!');
    }

    // Reset Form
    resetForm();
    loadCustomers();
    setActiveView('saved-customers');

    // Auto-clear message
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const resetForm = () => {
    setFormCustomer({
      id: null,
      name: '',
      gender: 'Male',
      day: new Date().getDate(),
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear() - 25,
      hour: 12,
      minute: 0,
      city: '',
      latitude: 28.6139,
      longitude: 77.2090,
      timezone: 5.5,
      notes: '',
    });
    setCitySuggestions([]);
  };

  // Delete Customer
  const handleDelete = async (id) => {
    if (window.confirm(t.deleteConfirm)) {
      await deleteCustomer(id);
      loadCustomers();
      setStatusMessage('Customer deleted!');
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  // Trigger Edit
  const startEdit = (c) => {
    setFormCustomer({ ...c });
    setSelectedKundli(null);
    setActiveView('new-kundli');
  };

  // Generate & Display Kundli Report
  const viewKundliReport = (c) => {
    const kData = computeKundli(
      c.year, c.month, c.day, 
      c.hour, c.minute, 0, 
      c.timezone, c.latitude, c.longitude
    );
    setSelectedKundli({
      customer: c,
      astroData: kData
    });
  };

  // Search trigger
  const triggerSearch = async (val) => {
    setSearchQuery(val);
    const results = await searchCustomers(val);
    setCustomers(results);
  };

  // PDF Export
  const downloadReportPDF = (elementId) => {
    const input = document.getElementById(elementId);
    if (!input) return;

    setStatusMessage('Generating PDF...');
    html2canvas(input, { scale: 2, useCORS: true }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width
      const pageHeight = 297; // A4 height
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`kundli_${selectedKundli?.customer.name || 'report'}.pdf`);
      setStatusMessage('PDF downloaded successfully!');
      setTimeout(() => setStatusMessage(''), 3000);
    });
  };

  // Render App Content depending on isLoggedIn and activeView
  return (
    <div className="app-container">
      {/* ─────────────────────────────────────────
       *  SIDEBAR
       * ───────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="logo-container" onClick={() => setActiveView(isLoggedIn ? 'dashboard' : 'landing')} style={{ cursor: 'pointer' }}>
          {/* Saffron Chakra logo icon */}
          <svg className="logo-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
          <span className="logo-text">{t.appName}</span>
        </div>

        {isLoggedIn ? (
          <nav className="nav-links">
            <button className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveView('dashboard'); setSelectedKundli(null); }}>
              {t.dashboard}
            </button>
            <button className={`nav-item ${activeView === 'new-kundli' ? 'active' : ''}`} onClick={() => { resetForm(); setSelectedKundli(null); setActiveView('new-kundli'); }}>
              {t.newKundli}
            </button>
            <button className={`nav-item ${activeView === 'saved-customers' ? 'active' : ''}`} onClick={() => { setSelectedKundli(null); loadCustomers(); setActiveView('saved-customers'); }}>
              {t.customers}
            </button>
            <button className={`nav-item ${activeView === 'matchmaker' ? 'active' : ''}`} onClick={() => { setSelectedKundli(null); setActiveView('matchmaker'); }}>
              {t.matchmaker}
            </button>
            <button className={`nav-item ${activeView === 'backup-restore' ? 'active' : ''}`} onClick={() => { setSelectedKundli(null); setActiveView('backup-restore'); }}>
              {t.backup}
            </button>
            
            <div className="logout-container">
              <button className="nav-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
                {t.logout}
              </button>
            </div>
          </nav>
        ) : (
          <div style={{ marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {lang === 'hi' ? '© २०२६ कुंडलीप्रो' : '© 2026 KundliPro'}
          </div>
        )}
      </aside>

      {/* ─────────────────────────────────────────
       *  MAIN CONTENT VIEWPORT
       * ───────────────────────────────────────── */}
      <main className="main-content">
        
        {/* Top Header */}
        <header className="top-header">
          <div className="header-title-container">
            <h1>{isLoggedIn ? t.welcomeAdmin : t.appName}</h1>
            <p>{t.tagline}</p>
          </div>
          
          <div className="header-actions">
            {statusMessage && (
              <span style={{ fontSize: '0.875rem', color: 'var(--accent-saffron)', fontWeight: 'bold' }}>
                {statusMessage}
              </span>
            )}
            
            {/* Lang toggle */}
            <div className="lang-toggle">
              <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>EN</button>
              <button className={`lang-btn ${lang === 'hi' ? 'active' : ''}`} onClick={() => setLang('hi')}>हिं</button>
            </div>
          </div>
        </header>

        {/* ─────────────────────────────────────────
         *  LANDING PAGE (UNAUTHENTICATED)
         * ───────────────────────────────────────── */}
        {!isLoggedIn && activeView === 'landing' && (
          <div className="welcome-container">
            <div className="welcome-text">
              <h1>
                {lang === 'hi' ? 'सटीक वैदिक ज्योतिष और ' : 'Accurate Vedic Astrology & '}
                <span>{lang === 'hi' ? 'कुंडली रिपोर्ट' : 'Kundli Reports'}</span>
              </h1>
              <p>
                {lang === 'hi'
                  ? 'अक्षांश, देशांतर और देशांतर कोणों के आधार पर १८.६ वर्ष की चंद्र चक्र के अनुसार अत्यंत सटीक विंशोत्तरी दशा, अष्टकवर्ग और ३६-गुण कुंडली मिलान प्राप्त करें।'
                  : 'Get highly precise Vimshottari Dasha details, Ashtakvarga matrices, and 36-point Guna Milan compatibility calculations tailored for professional astrologers.'}
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary" onClick={() => setActiveView('login')}>
                  {lang === 'hi' ? 'एडमिन लॉगिन' : 'Admin Login'}
                </button>
              </div>
            </div>
            
            <div className="welcome-visual">
              {/* Spinning gold celestial mandala symbol */}
              <svg className="mandala-art" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3,3" />
                <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="0.75" />
                <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="0.5" />
                <path d="M50 5 L50 95 M5 50 L95 50 M18 18 L82 82 M18 82 L82 18" stroke="currentColor" strokeWidth="0.5" />
                {Array.from({ length: 12 }, (_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const x = 50 + 35 * Math.cos(angle);
                  const y = 50 + 35 * Math.sin(angle);
                  return <circle key={i} cx={x} cy={y} r="2" fill="currentColor" />;
                })}
              </svg>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────
         *  LOGIN PAGE
         * ───────────────────────────────────────── */}
        {!isLoggedIn && activeView === 'login' && (
          <div className="auth-container" style={{ minHeight: 'auto', padding: '4rem 0' }}>
            <div className="auth-card">
              <h2 className="auth-logo">{t.login}</h2>
              <p className="auth-subtitle">{lang === 'hi' ? 'प्रबंधन कंसोल तक पहुँचने के लिए लॉगिन करें' : 'Login to access the management console'}</p>
              
              {loginError && <div className="auth-error">{t.loginError}</div>}
              
              <form onSubmit={handleLogin}>
                <div className="form-group" style={{ textAlign: 'left' }}>
                  <label>{t.username}</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={loginCreds.username} 
                    onChange={e => setLoginCreds({ ...loginCreds, username: e.target.value })}
                    required
                  />
                </div>
                
                <div className="form-group" style={{ textAlign: 'left' }}>
                  <label>{t.pin}</label>
                  <input 
                    type="password" 
                    className="input-field" 
                    value={loginCreds.pin} 
                    onChange={e => setLoginCreds({ ...loginCreds, pin: e.target.value })}
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                  {t.loginBtn}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────
         *  ADMIN DASHBOARD
         * ───────────────────────────────────────── */}
        {isLoggedIn && activeView === 'dashboard' && (
          <div>
            <div className="stats-grid">
              <div className="card stat-card">
                <div className="stat-icon">
                  <svg style={{ width: '28px', height: '28px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="stat-details">
                  <h3>{t.totalCustomers}</h3>
                  <p>{customers.length}</p>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              {/* Quick Navigation Panel */}
              <div className="card">
                <h3 className="section-title">{t.quickActions}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setActiveView('new-kundli')} style={{ padding: '1.5rem', flexDirection: 'column', gap: '0.5rem' }}>
                    <svg style={{ width: '24px', height: '24px', color: 'var(--accent-saffron)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>{t.newKundli}</span>
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveView('matchmaker')} style={{ padding: '1.5rem', flexDirection: 'column', gap: '0.5rem' }}>
                    <svg style={{ width: '24px', height: '24px', color: 'var(--accent-saffron)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span>{t.matchmaker}</span>
                  </button>
                </div>
              </div>

              {/* Recent Customers list */}
              <div className="card">
                <h3 className="section-title">{t.recentKundlis}</h3>
                {customers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>{t.noCustomers}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                    {customers.slice(0, 5).map(c => (
                      <div 
                        key={c.id} 
                        style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          padding: '0.75rem', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          border: '1px solid var(--border-color)'
                        }}
                      >
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.95rem' }}>{c.name}</strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {c.city} • {c.day}/{c.month}/{c.year}
                          </span>
                        </div>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => { viewKundliReport(c); setActiveView('saved-customers'); }}>
                          {lang === 'hi' ? 'देखें' : 'View'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────
         *  NEW KUNDLI / CRUD FORM
         * ───────────────────────────────────────── */}
        {isLoggedIn && activeView === 'new-kundli' && (
          <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
            <h2 className="section-title">
              {formCustomer.id ? t.editCustomer : t.addCustomer}
            </h2>
            
            <form onSubmit={handleSaveCustomer} style={{ marginTop: '1rem' }}>
              
              <div className="form-group">
                <label>{t.name}</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={formCustomer.name} 
                  onChange={e => setFormCustomer({ ...formCustomer, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t.gender}</label>
                  <select 
                    className="input-field"
                    value={formCustomer.gender}
                    onChange={e => setFormCustomer({ ...formCustomer, gender: e.target.value })}
                  >
                    <option value="Male">{t.male}</option>
                    <option value="Female">{t.female}</option>
                    <option value="Other">{t.other}</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>{t.placeOfBirth}</label>
                  <div className="autocomplete-wrapper">
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder={lang === 'hi' ? 'शहर का नाम टाइप करें...' : 'Type city name...'}
                      value={formCustomer.city} 
                      onChange={e => handleCityChange(e.target.value)}
                      required
                    />
                    {citySuggestions.length > 0 && (
                      <ul className="suggestions-list">
                        {citySuggestions.map((city, idx) => (
                          <li 
                            key={idx} 
                            className="suggestion-item"
                            onClick={() => selectCity(city)}
                          >
                            {city.name}, {city.state ? city.state + ', ' : ''}{city.country} (GMT {city.tz_offset >= 0 ? '+' : ''}{city.tz_offset})
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* DOB Split (Day / Month / Year) */}
              <div className="form-row-3">
                <div className="form-group">
                  <label>{lang === 'hi' ? 'दिन' : 'Day'}</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="31" 
                    className="input-field" 
                    value={formCustomer.day} 
                    onChange={e => setFormCustomer({ ...formCustomer, day: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{lang === 'hi' ? 'महीना' : 'Month'}</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="12" 
                    className="input-field" 
                    value={formCustomer.month} 
                    onChange={e => setFormCustomer({ ...formCustomer, month: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{lang === 'hi' ? 'वर्ष' : 'Year'}</label>
                  <input 
                    type="number" 
                    min="1800" 
                    max="2100" 
                    className="input-field" 
                    value={formCustomer.year} 
                    onChange={e => setFormCustomer({ ...formCustomer, year: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* TOB Split (Hour / Minute) */}
              <div className="form-row">
                <div className="form-group">
                  <label>{lang === 'hi' ? 'घंटा (२४-घंटे प्रारूप)' : 'Hour (24-hour format)'}</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="23" 
                    className="input-field" 
                    value={formCustomer.hour} 
                    onChange={e => setFormCustomer({ ...formCustomer, hour: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{lang === 'hi' ? 'मिनट' : 'Minute'}</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="59" 
                    className="input-field" 
                    value={formCustomer.minute} 
                    onChange={e => setFormCustomer({ ...formCustomer, minute: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Geographical coordinates read-only / customisable overrides */}
              <div className="form-row-3">
                <div className="form-group">
                  <label>{t.latitude}</label>
                  <input 
                    type="number" 
                    step="0.0001" 
                    className="input-field" 
                    value={formCustomer.latitude} 
                    onChange={e => setFormCustomer({ ...formCustomer, latitude: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t.longitude}</label>
                  <input 
                    type="number" 
                    step="0.0001" 
                    className="input-field" 
                    value={formCustomer.longitude} 
                    onChange={e => setFormCustomer({ ...formCustomer, longitude: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t.timezone}</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    className="input-field" 
                    value={formCustomer.timezone} 
                    onChange={e => setFormCustomer({ ...formCustomer, timezone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t.notes}</label>
                <textarea 
                  className="input-field" 
                  rows="3" 
                  value={formCustomer.notes} 
                  onChange={e => setFormCustomer({ ...formCustomer, notes: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {t.save}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveView('saved-customers')}>
                  {t.cancel}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ─────────────────────────────────────────
         *  SAVED CUSTOMERS LIST & REPORT RENDERING
         * ───────────────────────────────────────── */}
        {isLoggedIn && activeView === 'saved-customers' && (
          <div>
            {!selectedKundli ? (
              <div className="card">
                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                  <h2 className="section-title" style={{ margin: 0 }}>{t.customers}</h2>
                  <input 
                    type="text" 
                    placeholder={t.search} 
                    className="input-field"
                    value={searchQuery}
                    onChange={e => triggerSearch(e.target.value)}
                    style={{ maxWidth: '300px' }}
                  />
                </div>

                {customers.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                    {t.noCustomers}
                  </p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{t.name}</th>
                          <th>{t.gender}</th>
                          <th>{t.dob}</th>
                          <th>{t.tob}</th>
                          <th>{t.city}</th>
                          <th style={{ textAlign: 'right' }}>{lang === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers.map(c => (
                          <tr key={c.id}>
                            <td style={{ fontWeight: '600' }}>{c.name}</td>
                            <td>{c.gender === 'Male' ? t.male : c.gender === 'Female' ? t.female : t.other}</td>
                            <td>{c.day}/{c.month}/{c.year}</td>
                            <td>{String(c.hour).padStart(2, '0')}:{String(c.minute).padStart(2, '0')}</td>
                            <td>{c.city.split(',')[0]}</td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                                <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => viewKundliReport(c)}>
                                  {t.generateKundli}
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => startEdit(c)}>
                                  {t.edit}
                                </button>
                                <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDelete(c.id)}>
                                  {t.delete}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <button className="btn btn-secondary" onClick={() => setSelectedKundli(null)} style={{ marginBottom: '1rem' }}>
                  &larr; {lang === 'hi' ? 'ग्राहकों की सूची पर वापस जाएँ' : 'Back to Customer List'}
                </button>
                <div className="card" style={{ marginBottom: '1.5rem', backgroundColor: '#fff7ed', border: '1px solid #ffedd5' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent-saffron)', marginBottom: '0.5rem' }}>
                    {selectedKundli.customer.name}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <strong>{t.dob}:</strong> {selectedKundli.customer.day}/{selectedKundli.customer.month}/{selectedKundli.customer.year} | <strong>{t.tob}:</strong> {String(selectedKundli.customer.hour).padStart(2, '0')}:{String(selectedKundli.customer.minute).padStart(2, '0')} | <strong>{t.placeOfBirth}:</strong> {selectedKundli.customer.city}
                  </p>
                  {selectedKundli.customer.notes && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', borderTop: '1px solid #fed7aa', paddingTop: '0.5rem' }}>
                      <strong>{t.notes}:</strong> {selectedKundli.customer.notes}
                    </p>
                  )}
                </div>
                <KundliReport 
                  kundliData={selectedKundli.astroData} 
                  lang={lang} 
                  onDownloadPDF={downloadReportPDF} 
                />
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────
         *  KUNDLI MATCHMAKER VIEW
         * ───────────────────────────────────────── */}
        {isLoggedIn && activeView === 'matchmaker' && (
          <Matchmaker lang={lang} />
        )}

        {/* ─────────────────────────────────────────
         *  BACKUP & RESTORE VIEW
         * ───────────────────────────────────────── */}
        {isLoggedIn && activeView === 'backup-restore' && (
          <BackupRestore 
            lang={lang} 
            onStatusChange={(msg) => {
              setStatusMessage(msg);
              setTimeout(() => setStatusMessage(''), 3000);
              loadCustomers();
            }} 
          />
        )}

      </main>
    </div>
  );
}
