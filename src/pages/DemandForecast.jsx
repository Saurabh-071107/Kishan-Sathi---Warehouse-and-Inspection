import React, { useState } from 'react';

import {
  CheckCircle2,
  ArrowUpRight,
  Download,
  RefreshCw,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const demandForecastData = {
  kpis: { totalForecastedDemandMT: 0, demandGrowthPercent: '0%', highDemand: 'None', supplyDeficitMT: 0, volatilityIndex: 0 },
  chartLabels: [],
  series: [],
  commodityMatrix: [],
  districtDistribution: [],
  analyticsAdvisories: []
};

const width = 640;
const height = 280;
const padding = { top: 20, right: 30, bottom: 40, left: 50 };
const chartW = width - padding.left - padding.right;
const chartH = height - padding.top - padding.bottom;
const maxY = 800;
const yTicks = [0, 200, 400, 600, 800];

export default function DemandForecast() {
  const { kpis, chartLabels, series, commodityMatrix, districtDistribution, analyticsAdvisories } =
    demandForecastData;

  const [activeSeries, setActiveSeries] = useState({
    Tomato: true,
    Onion: true,
    Potato: true,
    'Green Chilli': true,
  });
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [rebalanceApplied, setRebalanceApplied] = useState(false);

  const getX = (idx) => padding.left + (idx / (chartLabels.length - 1)) * chartW;
  const getY = (val) => padding.top + chartH - (val / maxY) * chartH;

  const toggleSeries = (name) => {
    setActiveSeries((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const filteredMatrix = commodityMatrix.filter(
    (item) => selectedCategory === 'All' || item.category === selectedCategory
  );

  const handleApplyRebalance = () => {
    setRebalanceApplied(true);
    setTimeout(() => setRebalanceApplied(false), 4000);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span className="kpi-title">Total Forecasted Demand</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{kpis.totalForecastedDemandMT} MT</span>
          </div>
          <span className="kpi-subtext trend-up">
            <ArrowUpRight size={14} /> {kpis.demandGrowthPercent} vs last cycle
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">High Demand Commodities</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.highDemand}</span>
          </div>
          <span className="kpi-subtext orange">
            Immediate Buffer Reallocation
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Projected Supply Deficit</span>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.supplyDeficitMT}</span>
          </div>
          <span className="kpi-subtext red">
            Critical Mandi Shortfall
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Price Volatility Index</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.volatilityIndex}</span>
          </div>
          <span className="kpi-subtext blue">
            Stable Procurement Curve
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">7-Day Projected Demand Projection (MT)</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Predictive consumption modeling across retail and quick-commerce darkstore nodes
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {series.map((s) => (
                <button
                  key={s.name}
                  onClick={() => toggleSeries(s.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: activeSeries[s.name] ? '#0f172a' : '#94a3b8',
                    opacity: activeSeries[s.name] ? 1 : 0.45,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: activeSeries[s.name] ? '#f1f5f9' : 'transparent',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: s.color,
                      display: 'inline-block',
                    }}
                  />
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: '100%', overflowX: 'auto', position: 'relative' }}>
            <svg
              viewBox={`0 0 ${width} ${height}`}
              style={{ width: '100%', height: 'auto', minWidth: '480px' }}
            >
              {yTicks.map((tick) => {
                const y = getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padding.left}
                      y1={y}
                      x2={width - padding.right}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth="1.5"
                    />
                    <text
                      x={padding.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#94a3b8"
                      fontFamily="inherit"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {chartLabels.map((lbl, idx) => {
                const x = getX(idx);
                return (
                  <text
                    key={idx}
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748b"
                    fontFamily="inherit"
                    fontWeight="500"
                  >
                    {lbl}
                  </text>
                );
              })}

              {series.map((s) => {
                if (!activeSeries[s.name]) return null;

                const pathData = s.data.reduce((acc, val, idx) => {
                  const x = getX(idx);
                  const y = getY(val);
                  return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                }, '');

                return (
                  <g key={s.name}>
                    <path
                      d={pathData}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {s.data.map((val, idx) => {
                      const x = getX(idx);
                      const y = getY(val);
                      const isHovered =
                        hoveredPoint &&
                        hoveredPoint.series === s.name &&
                        hoveredPoint.idx === idx;

                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={isHovered ? 6 : 3.5}
                          fill="white"
                          stroke={s.color}
                          strokeWidth={isHovered ? 3 : 2}
                          style={{ cursor: 'pointer', transition: 'r 0.15s' }}
                          onMouseEnter={() =>
                            setHoveredPoint({
                              series: s.name,
                              color: s.color,
                              idx,
                              date: chartLabels[idx],
                              val,
                              x,
                              y,
                            })
                          }
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {hoveredPoint && (
              <div
                style={{
                  position: 'absolute',
                  left: `${(hoveredPoint.x / width) * 100}%`,
                  top: `${(hoveredPoint.y / height) * 100}%`,
                  transform: 'translate(-50%, -125%)',
                  background: '#0f172a',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                  boxShadow: 'var(--shadow-md)',
                  zIndex: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: hoveredPoint.color,
                    }}
                  />
                  <strong>{hoveredPoint.series}</strong>: {hoveredPoint.val} MT on {hoveredPoint.date}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="content-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-row">
              <h2 className="card-title">Regional District Distribution</h2>
              <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600, background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px' }}>
                Rajasthan State
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
              {districtDistribution.map((dist, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{dist.district}</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>
                      {dist.demandMT} MT <span style={{ color: '#64748b', fontWeight: 500 }}>({dist.share})</span>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: dist.share,
                        height: '100%',
                        backgroundColor: dist.color,
                        borderRadius: '4px',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid var(--border-light)' }}>
            <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.4 }}>
              Total Regional Cluster Inflow: <strong>2,450 MT</strong> across 14 darkstore distribution nodes.
            </p>
          </div>
        </div>
      </div>

      <div className="content-card" style={{ marginBottom: 0 }}>
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Commodity Demand & Supply Gap Matrix</h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Real-time deficit auditing, Mandi benchmark price differentials, and automated buffer advisories
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-light)',
                background: '#f8fafc',
                fontSize: '13px',
                color: '#334155',
              }}
            >
              <option value="All">All Categories</option>
              <option value="Perishable Vegetables">Perishable Vegetables</option>
              <option value="Semi-Perishable">Semi-Perishable</option>
              <option value="Dry Storage">Dry Storage</option>
              <option value="Grain Silos">Grain Silos</option>
              <option value="Cold Chain Fruits">Cold Chain Fruits</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Commodity & Variety</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>7-Day Demand</th>
                <th>Supply Gap (MT)</th>
                <th>Mandi Benchmark</th>
                <th>Warehouse Rate</th>
                <th>Fulfillment %</th>
                <th>Status</th>
                <th>Recommended Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatrix.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{row.commodity}</td>
                  <td style={{ color: '#64748b', fontSize: '12.5px' }}>{row.category}</td>
                  <td style={{ fontWeight: 600 }}>{row.availableStockMT.toFixed(1)} MT</td>
                  <td style={{ fontWeight: 600 }}>{row.projectedDemandMT.toFixed(1)} MT</td>
                  <td
                    style={{
                      fontWeight: 700,
                      color: row.deficitMT < 0 ? '#dc2626' : '#16a34a',
                    }}
                  >
                    {row.deficitMT < 0 ? `${row.deficitMT.toFixed(1)} MT` : `+${row.deficitMT.toFixed(1)} MT`}
                  </td>
                  <td style={{ color: '#475569', fontSize: '12.5px' }}>{row.mandiAvgRate}</td>
                  <td style={{ fontWeight: 600, color: '#164327', fontSize: '12.5px' }}>{row.warehouseRate}</td>
                  <td style={{ fontWeight: 700 }}>{row.fulfillmentRate}</td>
                  <td>
                    <StatusBadge status={row.urgency} type={row.urgencyBadge} />
                  </td>
                  <td style={{ fontSize: '12.5px', color: '#334155' }}>
                    {row.recommendedAction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Strategic Procurement & Logistics Intelligence</h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Automated advisory directives generated from consumption velocity & cold storage sensory telemetry
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '20px' }}>
          {analyticsAdvisories.map((adv, idx) => (
            <div
              key={idx}
              style={{
                padding: '16px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid var(--border-light)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                {adv.title}
              </span>
              <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>
                {adv.detail}
              </p>
            </div>
          ))}
        </div>

        {rebalanceApplied && (
          <div
            style={{
              padding: '12px 16px',
              background: '#dcfce7',
              color: '#15803d',
              borderRadius: '8px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13.5px',
            }}
          >
            <CheckCircle2 size={16} /> Automated procurement allocations and buffer replenishment tasks have been dispatched to Farmer Orders.
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn-secondary" onClick={() => alert('Exporting comprehensive demand matrix to CSV...')}>
            <Download size={15} /> Export Demand Analytics
          </button>
          <button className="btn-primary" onClick={handleApplyRebalance}>
            <RefreshCw size={15} /> Trigger Buffer Stock Procurement Rebalance
          </button>
        </div>
      </div>
    </div>
  );
}
