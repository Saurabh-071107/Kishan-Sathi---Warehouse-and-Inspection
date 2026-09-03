import React, { useState, useEffect } from 'react';
import {
  FileCheck2, AlertTriangle, ShoppingBag, ArrowUpRight, Clock, CheckCircle2, Upload, ChevronRight, Thermometer, Droplets, Boxes,
} from 'lucide-react';
import { getDashboardStats, getDarkstoreOrders, getDemandData } from '../services/api';

const storageChambers = [
  { name: 'Cold Room 01 (Perishables)', temp: '3.8°C', humidity: '90% RH', occupancy: '84.5%', status: 'Optimal' },
  { name: 'Cold Room 02 (Vegetables)', temp: '4.2°C', humidity: '88% RH', occupancy: '78.4%', status: 'Optimal' },
  { name: 'Grain Silos A-C (Dry Storage)', temp: '21.5°C', humidity: '44% RH', occupancy: '45.2%', status: 'Optimal' },
  { name: 'Ripening Chamber 01', temp: '16.2°C', humidity: '92% RH', occupancy: '62.0%', status: 'Active' },
];

const size = 180;
const strokeWidth = 26;
const radius = (size - strokeWidth) / 2;
const circumference = 2 * Math.PI * radius;

export default function Dashboard({ onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [activeDispatches, setActiveDispatches] = useState([]);
  const [demandInsights, setDemandInsights] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const statsRes = await getDashboardStats();
        const ordersRes = await getDarkstoreOrders();
        const demandRes = await getDemandData();
        
        setStats(statsRes.data);
        const allOrders = ordersRes.data || [];
        const activeOrders = allOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
        setActiveDispatches(activeOrders.length > 0 ? activeOrders : allOrders.slice(0, 5));
        
        // Mocking demand insights from mandi rates if needed, or keeping it empty
        setDemandInsights((demandRes.data || []).slice(0, 4).map(d => ({
          item: d.commodity, status: 'Rising', color: '#f59e0b'
        })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (!stats) return <div>Error loading dashboard</div>;

  let cumulativePercent = 0;
  const kpis = stats.kpis;
  const totalStockNum = Number(kpis.totalStockMT) || 1;
  const categoryColors = {
    Grains: '#16a34a',
    Vegetables: '#eab308',
    Fruits: '#dc2626',
    Pulses: '#8b5cf6',
    Spices: '#ea580c',
  };
  const stockOverview = stats.stockOverview.map(s => ({
    category: s.category || 'Other',
    mt: s.available_mt,
    percentage: s.percentage !== undefined ? s.percentage : Math.round(((s.available_mt || 0) / totalStockNum) * 100),
    color: categoryColors[s.category] || '#3b82f6'
  }));
  const recentActivities = stats.recentActivity;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card" onClick={() => onNavigate('stock-management')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Total Stock (MT)</span>
            <Boxes size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.totalStockMT}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext trend-up">
              <ArrowUpRight size={14} /> Active Storage
            </span>
            <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
              Val: ₹{kpis.totalValueINR ? (kpis.totalValueINR / 100000).toFixed(2) + 'L' : '0.00L'}
            </span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('darkstore-orders')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Orders Received</span>
            <ShoppingBag size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.ordersReceived}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext blue">
              Steady
            </span>
            <span style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: 600 }}>23 Completed</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('produce-verifications')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Pending Verifications</span>
            <FileCheck2 size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.pendingVerifications}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext orange">
              Action Req.
            </span>
            <span style={{ fontSize: '11.5px', color: '#d97706', fontWeight: 600 }}>8 Sched Today</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('stock-management')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Low Stock Items</span>
            <AlertTriangle size={16} color="#dc2626" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.lowStockItems}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext red">
              Critical
            </span>
            <span style={{ fontSize: '11.5px', color: '#dc2626', fontWeight: 600 }}>Reorder Alert</span>
          </div>
        </div>
      </div>

      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '16px 20px',
          border: '1px solid var(--border-light)',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
        }}
      >
        {storageChambers.map((ch, idx) => (
          <div
            key={idx}
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              backgroundColor: '#f8fafc',
              border: '1px solid #f1f5f9',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{ch.name}</span>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '1px 6px', borderRadius: '4px' }}>
                {ch.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748b' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Thermometer size={13} color="#2563eb" /> {ch.temp}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Droplets size={13} color="#0891b2" /> {ch.humidity}
              </span>
              <span style={{ fontWeight: 600, color: '#334155' }}>Cap: {ch.occupancy}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '22px' }}>
        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Stock Overview & Capacity</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Total {kpis.totalStockMT} MT inventory distributed across cold chain and dry silos
              </p>
            </div>
            <button
              className="card-action-link"
              onClick={() => onNavigate('stock-management')}
            >
              Manage Stock <ChevronRight size={15} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: '24px',
              padding: '12px 0',
            }}
          >
            <div style={{ position: 'relative', width: size, height: size }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
                  {stockOverview.map((item, idx) => {
                    const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
                    const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                    cumulativePercent += item.percentage;

                    return (
                      <circle
                        key={idx}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        style={{
                          transition: 'stroke-dasharray 0.5s ease, stroke 0.2s',
                          cursor: 'pointer',
                        }}
                      />
                    );
                  })}
                </g>
              </svg>

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <span style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  {kpis.totalStockMT}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                  MT Total
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="content-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-row">
              <div>
                <h2 className="card-title">Demand Insights</h2>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  7-Day consumption surge across Rajasthan darkstores
                </p>
              </div>
              <span style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: 700, backgroundColor: '#dcfce7', padding: '3px 8px', borderRadius: '12px' }}>
                Active Market Trends
              </span>
            </div>

            <p style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '12px' }}>
              High Demand Commodities
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {demandInsights.map((insight, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: insight.color,
                        display: 'inline-block',
                      }}
                    />
                    <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#1e293b' }}>
                      {insight.item}
                    </span>
                  </div>
                  <span className="rising-pill">
                    {insight.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '14px', textAlign: 'right' }}>
            <button
              onClick={() => onNavigate('demand-forecast')}
              style={{
                fontSize: '13px',
                color: '#2563eb',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View Detailed Market Intelligence <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '22px' }}>
        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Active Darkstore Dispatches</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Latest fulfillment requests queued for dispatch loading
              </p>
            </div>
            <button
              className="card-action-link"
              onClick={() => onNavigate('darkstore-orders')}
            >
              View Orders <ChevronRight size={15} />
            </button>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Darkstore</th>
                  <th>Qty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeDispatches.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                      No active replenishment dispatches queued
                    </td>
                  </tr>
                ) : (
                  activeDispatches.map((ord) => {
                    const itemsList = Array.isArray(ord.items) ? ord.items : [];
                    const totalQty = itemsList.reduce((sum, i) => sum + (Number(i.qty) || 0), Number(ord.total_kg) || 0);
                    const itemsLabel = itemsList.length > 0 ? itemsList.map(i => `${i.name || i.crop_name}`).join(', ') : 'Produce';
                    const displayStatus = (ord.status || 'in_progress').replace('_', ' ');
                    return (
                      <tr key={ord.id}>
                        <td className="code-font" style={{ fontWeight: 600 }}>{ord.id}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{ord.from_name || 'Darkstore Hub'}</span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>{itemsLabel}</span>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600 }}>{totalQty > 0 ? `${totalQty.toLocaleString('en-IN')} KG` : '—'}</td>
                        <td>
                          <span className={`status-badge in-progress`}>{displayStatus}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Recent Operational Activities</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Live warehouse audit log
              </p>
            </div>
            <button
              className="card-action-link"
              onClick={() => onNavigate('notifications')}
            >
              View All <ChevronRight size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentActivities.map((activity, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #f1f5f9',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: activity.type === 'produce' ? '#e0f2fe' : '#dcfce7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: activity.type === 'produce' ? '#0284c7' : '#16a34a',
                    }}
                  >
                    {activity.type === 'produce' ? <Upload size={16} /> : <CheckCircle2 size={16} />}
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                      {activity.title}
                    </p>
                    <p style={{ fontSize: '11px', color: '#64748b' }}>By {activity.actor}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8', fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                  <Clock size={12} />
                  <span>{new Date(activity.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
