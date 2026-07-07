import React, { useState } from 'react';
import { db, exportDatabaseJSON, importDatabaseJSON } from '../db.js';
import translations from '../utils/translations.js';

export default function BackupRestore({ lang = 'en', onStatusChange }) {
  const t = translations[lang];
  const [importStatus, setImportStatus] = useState('');

  // Handle DB export as JSON
  const handleExportJSON = async () => {
    try {
      const dataStr = await exportDatabaseJSON();
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `kundlipro_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      if (onStatusChange) onStatusChange('Export successful!');
    } catch (err) {
      console.error(err);
      alert('Export failed');
    }
  };

  // Handle DB export as CSV
  const handleExportCSV = async () => {
    try {
      const list = await db.customers.toArray();
      if (list.length === 0) {
        alert(lang === 'hi' ? 'डेटाबेस में कोई ग्राहक नहीं हैं।' : 'No customers in database to export.');
        return;
      }

      // Define CSV headers
      const headers = ['ID', 'Name', 'Gender', 'DateOfBirth', 'Hour', 'Minute', 'City', 'Latitude', 'Longitude', 'Timezone', 'Notes', 'CreatedAt'];
      const rows = list.map(c => [
        c.id,
        `"${c.name.replace(/"/g, '""')}"`,
        c.gender,
        `${c.year}-${c.month}-${c.day}`,
        c.hour,
        c.minute,
        `"${c.city.replace(/"/g, '""')}"`,
        c.latitude,
        c.longitude,
        c.timezone,
        `"${(c.notes || '').replace(/"/g, '""')}"`,
        c.createdAt
      ]);

      const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(dataBlob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `kundlipro_database_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (onStatusChange) onStatusChange('CSV export successful!');
    } catch (err) {
      console.error(err);
      alert('CSV Export failed');
    }
  };

  // Handle DB import from JSON file
  const handleImportJSON = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        setImportStatus('Importing...');
        await importDatabaseJSON(text);
        setImportStatus('Import successful!');
        if (onStatusChange) onStatusChange('Database successfully restored from backup!');
      } catch (err) {
        console.error(err);
        setImportStatus('Import failed. Invalid JSON format.');
        alert('Import failed. Check file formatting.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="card">
      <h2 className="section-title">{t.backup}</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        {t.backupNote}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Export Options */}
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '600', marginBottom: '1rem' }}>
            {lang === 'hi' ? 'डेटा निर्यात विकल्प' : 'Export Options'}
          </h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={handleExportJSON}>
              {t.exportJSON}
            </button>
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              {t.exportCSV}
            </button>
          </div>
        </div>

        {/* Import Option */}
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '600', marginBottom: '1rem' }}>
            {t.importData}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-block' }}>
              <button className="btn btn-secondary">
                {t.importJSON}
              </button>
              <input 
                type="file" 
                accept=".json" 
                onChange={handleImportJSON} 
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  opacity: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'pointer'
                }}
              />
            </div>
            {importStatus && (
              <span style={{ 
                fontSize: '0.9rem', 
                fontWeight: '600', 
                color: importStatus.includes('failed') ? '#ef4444' : '#22c55e' 
              }}>
                {importStatus}
              </span>
            )}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
            {lang === 'hi'
              ? '* चेतावनी: बैकअप आयात करने से आपका वर्तमान स्थानीय डेटा पूरी तरह से अधिलेखित (overwrite) हो जाएगा।'
              : '* WARNING: Importing a backup will overwrite your current local database.'}
          </p>
        </div>
      </div>
    </div>
  );
}
