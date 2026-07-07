import React from 'react';
import { PLANETS, PLANET_IDS } from '../utils/astrologyEngine.js';

export default function KundliChart({
  planetData,
  style = 'north',
  lagnaSignIndex,
  lang = 'en',
  chartType = 'D-1',
}) {
  if (!planetData) return null;

  const chartPlanets = PLANET_IDS.filter(id => planetData[id]);

  const getPlanetConfig = (id) => PLANETS.find(pl => pl.id === id);

  const getPlanetAbbr = (id) => {
    const p = getPlanetConfig(id);
    return lang === 'hi' ? p?.abbr_hi : p?.abbr_en;
  };

  const getPlanetColor = (id) => getPlanetConfig(id)?.color || '#000000';

  const getDegree = (id) => {
    const degree = planetData[id]?.degInRashi;
    return Number.isFinite(degree) ? String(Math.floor(degree)).padStart(2, '0') : '';
  };

  const getPlanetLabel = (id) => {
    const degree = style === 'north' && chartType === 'D-1' ? getDegree(id) : '';
    const retro = id !== 'Lagna' && planetData[id]?.isRetrograde ? '*' : '';
    return `${degree ? `${degree} ` : ''}${getPlanetAbbr(id) || id}${retro}`;
  };

  const getTitle = (id) => `${id}: ${planetData[id]?.degreesFormatted || ''}`;

  if (style === 'north') {
    const getRashiForHouse = (house) => ((lagnaSignIndex + house - 1) % 12) + 1;

    const planetsInHouse = {};
    for (let house = 1; house <= 12; house++) planetsInHouse[house] = [];

    for (const id of chartPlanets) {
      let houseNum;
      if (chartType === 'D-9') {
        const navamsaAscSign = planetData.Lagna?.navamsaIndex;
        const planetNavSign = planetData[id]?.navamsaIndex;
        houseNum = Number.isFinite(navamsaAscSign) && Number.isFinite(planetNavSign)
          ? ((planetNavSign - navamsaAscSign + 12) % 12) + 1
          : undefined;
      } else {
        houseNum = planetData[id]?.house;
      }

      if (planetsInHouse[houseNum]) planetsInHouse[houseNum].push(id);
    }

    planetsInHouse[1].push('Lagna');

    const rashiPositions = {
      1:  { x: 200, y: 62 },
      2:  { x: 100, y: 36 },
      3:  { x: 36,  y: 100 },
      4:  { x: 64,  y: 200 },
      5:  { x: 36,  y: 300 },
      6:  { x: 100, y: 364 },
      7:  { x: 200, y: 338 },
      8:  { x: 300, y: 364 },
      9:  { x: 364, y: 300 },
      10: { x: 336, y: 200 },
      11: { x: 364, y: 100 },
      12: { x: 300, y: 36 },
    };

    const planetPositions = {
      1:  { x: 200, y: 112 },
      2:  { x: 100, y: 62 },
      3:  { x: 62,  y: 112 },
      4:  { x: 100, y: 212 },
      5:  { x: 62,  y: 288 },
      6:  { x: 100, y: 338 },
      7:  { x: 200, y: 288 },
      8:  { x: 300, y: 338 },
      9:  { x: 338, y: 288 },
      10: { x: 300, y: 212 },
      11: { x: 338, y: 112 },
      12: { x: 300, y: 62 },
    };

    return (
      <div className="chart-box">
        <svg viewBox="0 0 400 400" className="chart-svg chart-svg-north">
          <rect x="0" y="0" width="400" height="400" fill="none" stroke="#000000" strokeWidth="2" />
          <line x1="0" y1="0" x2="400" y2="400" stroke="#000000" strokeWidth="1.5" />
          <line x1="400" y1="0" x2="0" y2="400" stroke="#000000" strokeWidth="1.5" />
          <line x1="200" y1="0" x2="0" y2="200" stroke="#000000" strokeWidth="1.5" />
          <line x1="0" y1="200" x2="200" y2="400" stroke="#000000" strokeWidth="1.5" />
          <line x1="200" y1="400" x2="400" y2="200" stroke="#000000" strokeWidth="1.5" />
          <line x1="400" y1="200" x2="200" y2="0" stroke="#000000" strokeWidth="1.5" />

          {Array.from({ length: 12 }, (_, idx) => {
            const house = idx + 1;
            const rPos = rashiPositions[house];
            const pPos = planetPositions[house];
            const planets = planetsInHouse[house];
            const lineHeight = planets.length > 3 ? 11 : 14;
            const startY = pPos.y - ((planets.length - 1) * lineHeight) / 2;
            const crowdedClass = planets.length > 3 ? ' chart-planet-label-crowded' : '';

            return (
              <g key={house}>
                <text x={rPos.x} y={rPos.y} textAnchor="middle" className="chart-house-label">
                  {getRashiForHouse(house)}
                </text>
                {planets.map((id, i) => (
                  <text
                    key={id}
                    x={pPos.x}
                    y={startY + i * lineHeight}
                    textAnchor="middle"
                    className={`chart-planet-label${crowdedClass}`}
                    fill={getPlanetColor(id)}
                  >
                    <title>{getTitle(id)}</title>
                    {getPlanetLabel(id)}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  const southRashiOrder = [11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const getGridCoords = (orderIdx) => {
    if (orderIdx <= 3) return { col: orderIdx, row: 0 };
    if (orderIdx === 4) return { col: 3, row: 1 };
    if (orderIdx === 5) return { col: 3, row: 2 };
    if (orderIdx === 6) return { col: 3, row: 3 };
    if (orderIdx === 7) return { col: 2, row: 3 };
    if (orderIdx === 8) return { col: 1, row: 3 };
    if (orderIdx === 9) return { col: 0, row: 3 };
    if (orderIdx === 10) return { col: 0, row: 2 };
    return { col: 0, row: 1 };
  };

  const getRashiAbbr = (rIdx) => {
    const list = ['AR', 'TA', 'GE', 'CN', 'LE', 'VI', 'LI', 'SC', 'SG', 'CP', 'AQ', 'PI'];
    const listHi = ['मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्य', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुंभ', 'मीन'];
    return lang === 'hi' ? listHi[rIdx] : list[rIdx];
  };

  const planetsInSign = Array(12).fill(0).map(() => []);
  for (const id of chartPlanets) {
    const signIdx = chartType === 'D-9' ? planetData[id]?.navamsaIndex : planetData[id]?.rashiIndex;
    if (planetsInSign[signIdx]) planetsInSign[signIdx].push(id);
  }

  const lagnaSign = chartType === 'D-9' ? planetData.Lagna?.navamsaIndex : planetData.Lagna?.rashiIndex;

  return (
    <div className="chart-box">
      <svg viewBox="0 0 320 320" className="chart-svg">
        <rect x="0" y="0" width="320" height="320" fill="none" stroke="#000000" strokeWidth="2" />
        <line x1="80" y1="0" x2="80" y2="320" stroke="#000000" strokeWidth="1" />
        <line x1="160" y1="0" x2="160" y2="320" stroke="#000000" strokeWidth="1" />
        <line x1="240" y1="0" x2="240" y2="320" stroke="#000000" strokeWidth="1" />
        <line x1="0" y1="80" x2="320" y2="80" stroke="#000000" strokeWidth="1" />
        <line x1="0" y1="160" x2="320" y2="160" stroke="#000000" strokeWidth="1" />
        <line x1="0" y1="240" x2="320" y2="240" stroke="#000000" strokeWidth="1" />
        <rect x="81" y="81" width="158" height="158" fill="#f8fafc" stroke="none" />
        <text x="160" y="155" textAnchor="middle" fill="#ea580c" fontSize="18" fontWeight="bold" fontFamily="'Cinzel', serif">
          {chartType}
        </text>
        <text x="160" y="175" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
          {lang === 'hi' ? 'वैदिक कुंडली' : 'Vedic Kundli'}
        </text>

        {southRashiOrder.map((rIdx, orderIdx) => {
          const coords = getGridCoords(orderIdx);
          const x = coords.col * 80;
          const y = coords.row * 80;
          const planets = planetsInSign[rIdx];
          const isLagnaSign = rIdx === lagnaSign;
          const lineHeight = planets.length > 3 ? 10 : 12;
          const startY = y + 42 - ((planets.length - 1) * lineHeight) / 2;
          const crowdedClass = planets.length > 3 ? ' chart-planet-label-crowded' : '';

          return (
            <g key={rIdx}>
              <text x={x + 8} y={y + 18} fill="#94a3b8" fontSize="9" fontWeight="bold">
                {getRashiAbbr(rIdx)}
              </text>
              {isLagnaSign && (
                <g>
                  <line x1={x + 4} y1={y + 76} x2={x + 76} y2={y + 4} stroke="#f97316" strokeWidth="1" strokeDasharray="2,2" />
                  <text x={x + 55} y={y + 18} fill="#f97316" fontSize="9" fontWeight="bold">
                    {lang === 'hi' ? 'लग्न' : 'ASC'}
                  </text>
                </g>
              )}
              {planets.map((id, i) => (
                <text
                  key={id}
                  x={x + 40}
                  y={startY + i * lineHeight}
                  textAnchor="middle"
                  className={`chart-planet-label${crowdedClass}`}
                  fill={getPlanetColor(id)}
                >
                  <title>{getTitle(id)}</title>
                  {getPlanetLabel(id)}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
