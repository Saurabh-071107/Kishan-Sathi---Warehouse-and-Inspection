import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  TrendingUp,
  Cpu,
  Layers,
  Sparkles,
  AlertTriangle,
  Package,
  PlusCircle,
  Search,
  Filter,
  Truck,
  MapPin,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { getDarkstoreDemandForecast } from '../services/api';

const width = 640;
const height = 280;
const padding = { top: 20, right: 30, bottom: 40, left: 50 };
const chartW = width - padding.left - padding.right;
const chartH = height - padding.top - padding.bottom;

export default function DarkstoreDemandForecast({ onNavigateToRestock }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSeries, setActiveSeries] = useState({});
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [rebalanceApplied, setRebalanceApplied] = useState(false);

  const loadForecast = async () => {
    setLoading(true);
    try {
      const res = await getDarkstoreDemandForecast();
      const payload = res.data || {};
      setData(payload);

      const initialSeries = {};
      (payload.series || []).forEach((s) => {
        initialSeries[s.name] = true;
      });
      setActiveSeries(initialSeries);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecast();
  }, []);

  if (loading && !data) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        <RefreshCw className="animate-spin" size={24} style={{ margin: '0 auto 12px' }} />
        <p>Running Darkstore AI predictive demand model...</p>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalForecastedDemandKg: 0,
    totalStockKg: 0,
    totalDeficitKg: 0,
    demandVelocityRate: '+0.0%',
    highDemandSKU: 'None',
    stockoutRiskCount: 0,
    restockUrgencyScore: '0 / 10',
  };

  const chartLabels = data?.chartLabels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const series = data?.series || [];
  const skuDemandMatrix = data?.skuDemandMatrix || [];
  const pincodeDistribution = data?.pincodeDistribution || [];
  const aiAdvisories = data?.aiAdvisories || [];
  const darkstore = data?.darkstore || { name: 'Darkstore Node', district: 'Territory Hub' };
  const weights = data?.aiDarkstoreWeights || {
    consumer_velocity: 0.35,
    shelf_life_decay: 0.20,
    pincode_density: 0.15,
    weather_factor: 0.15,
    seasonality: 0.15,
  };

  const allValues = series.filter(s => activeSeries[s.name]).flatMap((s) => s.data || []);
  const maxY = Math.max(80, Math.ceil(Math.max(...(allValues.length ? allValues : [80])) / 20) * 20);
  const yTicks = [0, Math.round(maxY * 0.25), Math.round(maxY * 0.5), Math.round(maxY * 0.75), maxY];

  const getX = (idx) =>
    chartLabels.length <= 1
      ? padding.left
      : padding.left + (idx / (chartLabels.length - 1)) * chartW;
  const getY = (val) => padding.top + chartH - (val / (maxY || 1)) * chartH;

  const toggleSeries = (name) => {
    setActiveSeries((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const categories = ['All', ...new Set(skuDemandMatrix.map((item) => item.category).filter(Boolean))];

  const filteredMatrix = skuDemandMatrix.filter((item) => {
    const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchSearch = searchTerm.trim() === '' || item.product_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleApplyRebalance = () => {
    setRebalanceApplied(true);
    setTimeout(() => setRebalanceApplied(false), 5000);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      <div
        style={{
          background: 'linear-gradient(135deg, #092e1e 0%, #14462c 100%)',
          borderRadius: '14px',
          padding: '18px 22px',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 14px rgba(9, 46, 30, 0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Cpu size={24} color="#86efac" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 800, fontSize: '15px' }}>
                Darkstore AI Demand Forecaster Active
              </span>
              <span
                style={{
                  background: '#22c55e',
                  color: '#052e16',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '12px',
                  textTransform: 'uppercase',
                }}
              >
                Hyper-Local Predictor
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#bbf7d0', marginTop: '3px' }}>
              Territory Model: Velocity ({(weights.consumer_velocity * 100).toFixed(0)}%), Shelf Life Decay ({(weights.shelf_life_decay * 100).toFixed(0)}%), Pincode Density ({(weights.pincode_density * 100).toFixed(0)}%), Weather & Seasonality ({(weights.weather_factor * 100 + weights.seasonality * 100).toFixed(0)}%)
            </p>
          </div>
        </div>

        <button
          className="btn-secondary"
          onClick={loadForecast}
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: 'none',
            color: '#ffffff',
            fontSize: '12px',
            padding: '7px 14px',
            borderRadius: '8px',
            fontWeight: 600,
          }}
        >
          <RefreshCw size={14} /> Refresh Prediction
        </button>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">7-Day Forecasted Demand</span>
            <TrendingUp size={16} color="#16a34a" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {kpis.totalForecastedDemandKg.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>KG</span>
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext trend-up">
              <ArrowUpRight size={14} /> {kpis.demandVelocityRate} vs Last Week
            </span>
            <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700 }}>Peak Velocity</span>
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Current Available Stock</span>
            <Package size={16} color="#0284c7" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {kpis.totalStockKg.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>KG</span>
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext">
              {(kpis.totalStockKg / 1000).toFixed(2)} MT on Shelves
            </span>
            <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: 700 }}>98.4% Fresh</span>
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Predicted Stockout Deficit</span>
            <ShieldAlert size={16} color={kpis.totalDeficitKg > 0 ? '#dc2626' : '#16a34a'} />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value" style={{ color: kpis.totalDeficitKg > 0 ? '#dc2626' : '#16a34a' }}>
              {kpis.totalDeficitKg.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>KG</span>
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext" style={{ color: kpis.stockoutRiskCount > 0 ? '#dc2626' : '#64748b' }}>
              {kpis.stockoutRiskCount} SKUs at Critical Risk
            </span>
            <span style={{ fontSize: '11px', color: '#dc2626', fontWeight: 700 }}>
              Urgency: {kpis.restockUrgencyScore}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Top Predicted Driver</span>
            <Sparkles size={16} color="#eab308" />
          </div>
          <div className="kpi-value-row">
            <span style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>
              {kpis.highDemandSKU}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext">Consumer Orders Surge</span>
            <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700 }}>High Turnover</span>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>
              7-Day Predictive Consumption Curve (KG/Day)
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              AI Multi-step horizon for {darkstore.name} across target SKU categories
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {series.map((s) => (
              <button
                key={s.name}
                onClick={() => toggleSeries(s.name)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '16px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  border: `1px solid ${s.color}`,
                  background: activeSeries[s.name] ? s.color : 'transparent',
                  color: activeSeries[s.name] ? '#ffffff' : s.color,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: activeSeries[s.name] ? '#ffffff' : s.color }} />
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{ width: '100%', height: 'auto', minWidth: '550px' }}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {yTicks.map((tick, i) => {
              const y = getY(tick);
              return (
                <g key={i}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={width - padding.right}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeDasharray={i === 0 ? 'none' : '3 3'}
                  />
                  <text
                    x={padding.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#94a3b8"
                    fontWeight="500"
                  >
                    {tick} kg
                  </text>
                </g>
              );
            })}

            {chartLabels.map((lbl, idx) => {
              const x = getX(idx);
              const isWeekend = lbl.includes('Peak') || idx >= 5;
              return (
                <g key={idx}>
                  <line
                    x1={x}
                    y1={padding.top}
                    x2={x}
                    y2={height - padding.bottom}
                    stroke={hoveredIdx === idx ? '#cbd5e1' : '#f8fafc'}
                    strokeWidth={hoveredIdx === idx ? '1.5' : '1'}
                  />
                  <text
                    x={x}
                    y={height - padding.bottom + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill={isWeekend ? '#ef4444' : '#64748b'}
                    fontWeight={isWeekend || hoveredIdx === idx ? '700' : '500'}
                  >
                    {lbl}
                  </text>
                </g>
              );
            })}

            {series.map((s) => {
              if (!activeSeries[s.name] || !s.data || s.data.length === 0) return null;
              const points = s.data.map((val, idx) => `${getX(idx)},${getY(val)}`).join(' ');
              const areaPoints = `${getX(0)},${height - padding.bottom} ${points} ${getX(s.data.length - 1)},${height - padding.bottom}`;

              return (
                <g key={s.name}>
                  <polygon
                    points={areaPoints}
                    fill={s.color}
                    fillOpacity="0.08"
                  />
                  <polyline
                    points={points}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {s.data.map((val, idx) => {
                    const cx = getX(idx);
                    const cy = getY(val);
                    const isHovered = hoveredIdx === idx;
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r={isHovered ? 5.5 : 3.5}
                        fill="#ffffff"
                        stroke={s.color}
                        strokeWidth="2"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredIdx(idx)}
                      />
                    );
                  })}
                </g>
              );
            })}

            {hoveredIdx !== null && (
              <g>
                <line
                  x1={getX(hoveredIdx)}
                  y1={padding.top}
                  x2={getX(hoveredIdx)}
                  y2={height - padding.bottom}
                  stroke="#475569"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              </g>
            )}
          </svg>
        </div>

        {hoveredIdx !== null && (
          <div
            style={{
              marginTop: '12px',
              padding: '10px 14px',
              background: '#f8fafc',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={15} color="#64748b" />
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b' }}>
                Forecast for {chartLabels[hoveredIdx]}:
              </span>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {series.filter(s => activeSeries[s.name]).map((s) => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color }} />
                  <span style={{ color: '#64748b' }}>{s.name}:</span>
                  <strong style={{ color: '#1e293b' }}>{s.data[hoveredIdx]} KG</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1e293b' }}>
              AI SKU Replenishment & Demand Matrix
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Predicted consumer consumption, runway analysis, and automated warehouse restock suggestions
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '6px 12px 6px 30px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12.5px',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    border: '1px solid #e2e8f0',
                    background: selectedCategory === cat ? '#16a34a' : '#ffffff',
                    color: selectedCategory === cat ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={handleApplyRebalance}
              className="btn-primary"
              style={{
                fontSize: '12px',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#0f766e',
              }}
            >
              <Sparkles size={14} /> Auto-Generate Restock Plan
            </button>
          </div>
        </div>

        {rebalanceApplied && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              background: '#f0fdf4',
              border: '1px solid #86efac',
              borderRadius: '8px',
              color: '#166534',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <CheckCircle2 size={18} color="#16a34a" />
            <span>
              <strong>AI Restock Plan Generated:</strong> Recommended replenishment quantities calculated for all {kpis.stockoutRiskCount} deficit SKUs. Click "Restock" below to place orders with the Central Warehouse.
            </span>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', minWidth: '700px' }}>
            <thead>
              <tr>
                <th>Product SKU</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Daily Velocity</th>
                <th>7-Day Demand</th>
                <th>Stock Runway</th>
                <th>Predicted Deficit</th>
                <th>AI Suggested Restock</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatrix.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    No matching produce found in Darkstore catalog.
                  </td>
                </tr>
              ) : (
                filteredMatrix.map((item) => {
                  const isLow = item.runway_days <= 2.5;
                  return (
                    <tr key={item.id} style={{ background: isLow ? '#fffbeb' : 'inherit' }}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13px' }}>
                          {item.product_name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          ₹{item.price_per_kg}/kg | AI Conf: {item.ai_confidence_pct}%
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '12px', color: '#475569', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px' }}>
                          {item.category}
                        </span>
                      </td>
                      <td>
                        <strong style={{ fontSize: '13px', color: '#1e293b' }}>
                          {item.current_stock_kg} KG
                        </strong>
                      </td>
                      <td style={{ color: '#0284c7', fontWeight: 600 }}>
                        {item.daily_velocity_kg} kg/day
                      </td>
                      <td style={{ fontWeight: 700, color: '#1e293b' }}>
                        {item.forecasted_demand_7d_kg} KG
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 700,
                              color: item.runway_days <= 1.5 ? '#dc2626' : item.runway_days <= 3.5 ? '#d97706' : '#16a34a',
                            }}
                          >
                            {item.runway_days} Days
                          </span>
                        </div>
                      </td>
                      <td>
                        {item.deficit_kg > 0 ? (
                          <span style={{ color: '#dc2626', fontWeight: 700, fontSize: '12.5px' }}>
                            -{item.deficit_kg} KG
                          </span>
                        ) : (
                          <span style={{ color: '#16a34a', fontSize: '12px', fontWeight: 600 }}>
                            Surplus
                          </span>
                        )}
                      </td>
                      <td>
                        {item.suggested_restock_kg > 0 ? (
                          <span style={{ color: '#0f766e', fontWeight: 700, fontSize: '13px' }}>
                            +{item.suggested_restock_kg} KG
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '12px' }}>-</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={item.priority_badge || 'success'} text={item.priority} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {item.suggested_restock_kg > 0 ? (
                          <button
                            onClick={() => onNavigateToRestock && onNavigateToRestock(item.product_name)}
                            style={{
                              padding: '5px 10px',
                              background: '#16a34a',
                              color: '#ffffff',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Truck size={12} /> Restock
                          </button>
                        ) : (
                          <button
                            onClick={() => onNavigateToRestock && onNavigateToRestock(item.product_name)}
                            style={{
                              padding: '5px 10px',
                              background: '#f1f5f9',
                              color: '#475569',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Order
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <MapPin size={18} color="#16a34a" />
            <h4 style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b' }}>
              Hyper-Local Pincode Demand Distribution
            </h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pincodeDistribution.map((pin) => (
              <div
                key={pin.pincode}
                style={{
                  padding: '12px 14px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '13.5px', color: '#1e293b' }}>Pincode {pin.pincode}</strong>
                    <span style={{ fontSize: '10.5px', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: '10px', fontWeight: 700 }}>
                      {pin.sharePct}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                    {pin.density}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e293b' }}>
                    {pin.forecastedKg} KG
                  </div>
                  <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600 }}>
                    Projected Vol
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Sparkles size={18} color="#0f766e" />
            <h4 style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b' }}>
              AI Intelligence & Territory Advisories
            </h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {aiAdvisories.map((adv, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  background: adv.urgency === 'High' ? '#fef2f2' : '#f0fdf4',
                  borderRadius: '8px',
                  border: `1px solid ${adv.urgency === 'High' ? '#fecaca' : '#bbf7d0'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13px', color: adv.urgency === 'High' ? '#991b1b' : '#166534' }}>
                    {adv.title}
                  </strong>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '8px',
                      background: adv.urgency === 'High' ? '#ef4444' : '#22c55e',
                      color: '#ffffff',
                    }}
                  >
                    {adv.urgency}
                  </span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#334155', marginTop: '4px', lineHeight: 1.4 }}>
                  {adv.description}
                </p>
                <div style={{ marginTop: '6px', fontSize: '11px', fontWeight: 700, color: adv.urgency === 'High' ? '#b91c1c' : '#15803d' }}>
                  → Recommended Action: {adv.action}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
