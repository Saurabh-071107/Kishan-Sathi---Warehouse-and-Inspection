import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ArrowUpRight,
  Download,
  RefreshCw,
  TrendingUp,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { getDemandForecast } from '../services/api';

const width = 640;
const height = 280;
const padding = { top: 20, right: 30, bottom: 40, left: 50 };
const chartW = width - padding.left - padding.right;
const chartH = height - padding.top - padding.bottom;

export default function DemandForecast() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSeries, setActiveSeries] = useState({});
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [rebalanceApplied, setRebalanceApplied] = useState(false);

  const loadForecast = async () => {
    setLoading(true);
    try {
      const res = await getDemandForecast();
      const payload = res.data || {};
      setData(payload);

      // Initialize series toggles
      const initialSeries = {};
      (payload.series || []).forEach((s) => {
        initialSeries[s.name] = true;
      });
      setActiveSeries(initialSeries);
    } catch (err) {
      console.error('Error loading demand forecast:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecast();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        <RefreshCw className="animate-spin" size={24} style={{ margin: '0 auto 12px' }} />
        <p>Running real-time Scikit-Learn predictive demand model...</p>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalForecastedDemandMT: 0,
    demandGrowthPercent: '0%',
    highDemand: 'None',
    supplyDeficitMT: 0,
    volatilityIndex: 0,
  };

  const chartLabels = data?.chartLabels || ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];
  const series = data?.series || [];
  const commodityMatrix = data?.commodityMatrix || [];
  const districtDistribution = data?.districtDistribution || [];
  const analyticsAdvisories = data?.analyticsAdvisories || [];
  const weights = data?.aiWarehouseWeights || {
    freshness: 0.25,
    demand: 0.15,
    availability: 0.15,
    price: 0.15,
    distance: 0.15,
    shelf_life: 0.10,
    wastage_risk: 0.05
  };

  const allValues = series.flatMap((s) => s.data || []);
  const maxY = Math.max(100, Math.ceil(Math.max(...(allValues.length ? allValues : [100])) / 50) * 50);
  const yTicks = [0, Math.round(maxY * 0.25), Math.round(maxY * 0.5), Math.round(maxY * 0.75), maxY];

  const getX = (idx) =>
    chartLabels.length <= 1
      ? padding.left
      : padding.left + (idx / (chartLabels.length - 1)) * chartW;
  const getY = (val) => padding.top + chartH - (val / (maxY || 1)) * chartH;

  const toggleSeries = (name) => {
    setActiveSeries((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const filteredMatrix = commodityMatrix.filter(
    (item) => selectedCategory === 'All' || item.category === selectedCategory
  );

  const handleApplyRebalance = () => {
    setRebalanceApplied(true);
    setTimeout(() => setRebalanceApplied(false), 5000);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* AI Demand Top Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #092e1e 0%, #14462c 100%)',
          borderRadius: '12px',
          padding: '14px 20px',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Cpu size={20} color="#86efac" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 800, fontSize: '14px' }}>
                AI Demand Prediction Engine Active
              </span>
              <span style={{ background: '#22c55e', color: '#052e16', fontSize: '10.5px', fontWeight: 800, padding: '2px 7px', borderRadius: '12px', textTransform: 'uppercase' }}>
                LinearRegression Pipeline
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#bbf7d0', marginTop: '2px' }}>
              Multi-criteria optimization weights: Freshness ({weights.freshness * 100}%), Demand ({weights.demand * 100}%), Distance ({weights.distance * 100}%), Price ({weights.price * 100}%), Shelf Life ({weights.shelf_life * 100}%)
            </p>
          </div>
        </div>

        <button
          className="btn-secondary"
          onClick={loadForecast}
          style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#ffffff', fontSize: '12px', padding: '6px 12px' }}
        >
          <RefreshCw size={13} /> Re-evaluate Model
        </button>
      </div>

      {/* KPI Grid */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span className="kpi-title">Total Forecasted Demand</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{kpis.totalForecastedDemandMT} MT</span>
          </div>
          <span className="kpi-subtext trend-up">
            <ArrowUpRight size={14} /> {kpis.demandGrowthPercent} dynamic projection
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">High Demand Commodities</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.highDemand}</span>
          </div>
          <span className="kpi-subtext orange">
            Direct FPO Procurement Priority
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Projected Supply Gap</span>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.supplyDeficitMT} MT</span>
          </div>
          <span className="kpi-subtext red">
            {kpis.supplyDeficitMT > 0 ? 'Shortfall Warning' : 'Adequate Buffer Stock'}
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Price Volatility Index</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.volatilityIndex}</span>
          </div>
          <span className="kpi-subtext blue">
            Market Equilibrium Score
          </span>
        </div>
      </div>

      {/* Chart and Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Live Projected Demand Projection (MT)</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Predictive consumption modeling across retail and quick-commerce darkstore nodes
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: activeSeries[s.name] ? '#f1f5f9' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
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

                const pathData = (s.data || []).reduce((acc, val, idx) => {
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
                    {(s.data || []).map((val, idx) => {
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
              <h2 className="card-title">Regional Distribution Nodes</h2>
              <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600, background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px' }}>
                Active Darkstores
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
              {districtDistribution.map((dist, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{dist.district}</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>
                      {dist.allocatedMT} MT <span style={{ color: '#64748b', fontWeight: 500 }}>({dist.fulfillmentRate || 'Fulfillment'})</span>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: '85%',
                        height: '100%',
                        backgroundColor: '#16a34a',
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
              Total Regional Cluster Inflow: <strong>{kpis.totalForecastedDemandMT} MT</strong> across {districtDistribution.length} darkstore distribution nodes.
            </p>
          </div>
        </div>
      </div>

      {/* Commodity Demand & Deficit Matrix */}
      <div className="content-card" style={{ marginBottom: 0 }}>
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Commodity Demand & Supply Gap Matrix</h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Real-time deficit auditing and automated buffer advisories from live database records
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
              <option value="Grains">Grains</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Pulses">Pulses</option>
              <option value="Fruits">Fruits</option>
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
                <th>Forecasted Demand</th>
                <th>Supply Gap (MT)</th>
                <th>Price Trend</th>
                <th>Status</th>
                <th>Recommended Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatrix.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{row.commodity}</td>
                  <td style={{ color: '#64748b', fontSize: '12.5px' }}>{row.category}</td>
                  <td style={{ fontWeight: 600 }}>{row.currentStockMT} MT</td>
                  <td style={{ fontWeight: 600 }}>{row.forecastedDemandMT} MT</td>
                  <td
                    style={{
                      fontWeight: 700,
                      color: row.deficitMT > 0 ? '#dc2626' : '#16a34a',
                    }}
                  >
                    {row.deficitMT > 0 ? `-${row.deficitMT} MT` : 'Balanced'}
                  </td>
                  <td style={{ color: '#475569', fontSize: '12.5px' }}>{row.priceTrend}</td>
                  <td>
                    <StatusBadge status={row.status} type={row.statusBadge || 'success'} />
                  </td>
                  <td style={{ fontSize: '12.5px', color: '#334155' }}>
                    {row.suggestedRebalance}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strategic Intelligence and Multi-Criteria Buffer Procurement */}
      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Strategic Procurement & Logistics Intelligence</h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Automated advisory directives generated from consumption velocity & cold storage telemetry
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px', marginBottom: '20px' }}>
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
                {adv.description}
              </p>
              <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                Action: {adv.action}
              </span>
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
            <CheckCircle2 size={16} /> Multi-Criteria Optimization applied ({weights.freshness * 100}% Freshness, {weights.demand * 100}% Demand, {weights.price * 100}% Price). Automated procurement allocations dispatched to Farmer Orders.
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn-primary" onClick={handleApplyRebalance}>
            <RefreshCw size={15} /> Trigger Buffer Stock Procurement Rebalance
          </button>
        </div>
      </div>
    </div>
  );
}
