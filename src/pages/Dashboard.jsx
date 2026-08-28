import React from 'react';
import {
  FileCheck2,
  AlertTriangle,
  ShoppingBag,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Upload,
  ChevronRight,
  Thermometer,
  Droplets,
  Boxes,
} from 'lucide-react';
import {
  dashboardStats,
  stockOverview,
  demandInsights,
  recentActivities,
} from '../data/mockData';

const storageChambers = [
  { name: 'Cold Room 01 (Perishables)', temp: '3.8°C', humidity: '90% RH', occupancy: '84.5%', status: 'Optimal' },
  { name: 'Cold Room 02 (Vegetables)', temp: '4.2°C', humidity: '88% RH', occupancy: '78.4%', status: 'Optimal' },
  { name: 'Grain Silos A-C (Dry Storage)', temp: '21.5°C', humidity: '44% RH', occupancy: '45.2%', status: 'Optimal' },
  { name: 'Ripening Chamber 01', temp: '16.2°C', humidity: '92% RH', occupancy: '62.0%', status: 'Active' },
];

const activeDispatches = [
  { id: 'ORD12345', store: 'FreshCart Jaipur', items: 'Tomato, Onion, Potato', qty: '500 KG', status: 'Pending', badge: 'pending' },
  { id: 'ORD12344', store: 'QuickMart Jodhpur', items: 'Onion, Potato', qty: '300 KG', status: 'In Progress', badge: 'in-progress' },
  { id: 'ORD12342', store: 'DailyBasket Kota', items: 'Potato, Onion', qty: '400 KG', status: 'Completed', badge: 'completed' },
];

const size = 180;
const strokeWidth = 26;
const radius = (size - strokeWidth) / 2;
const circumference = 2 * Math.PI * radius;

export default function Dashboard({ onNavigate }) {
  let cumulativePercent = 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card" onClick={() => onNavigate('stock-management')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Total Stock (MT)</span>
            <Boxes size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{dashboardStats.totalStockMT}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext trend-up">
              <ArrowUpRight size={14} /> {dashboardStats.stockTrend}
            </span>
            <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>Val: ₹28.75L</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('darkstore-orders')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Orders Received</span>
            <ShoppingBag size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{dashboardStats.ordersReceived}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext blue">
              {dashboardStats.ordersTrend}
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
            <span className="kpi-value orange">{dashboardStats.pendingVerifications}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext orange">
              {dashboardStats.pendingSubtext}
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
            <span className="kpi-value red">{dashboardStats.lowStockItems}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext red">
              {dashboardStats.lowStockSubtext}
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
                Total 1,245.50 MT inventory distributed across cold chain and dry silos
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
                  1,245.50
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                  MT Total
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '170px' }}>
              {stockOverview.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        width: '9px',
                        height: '9px',
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        display: 'inline-block',
                      }}
                    />
                    <span style={{ color: '#334155', fontWeight: 500 }}>{item.category}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ color: '#64748b', fontSize: '12px' }}>{item.mt.toFixed(0)} MT</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.percentage}%</span>
                  </div>
                </div>
              ))}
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
                {activeDispatches.map((ord) => (
                  <tr key={ord.id}>
                    <td className="code-font">{ord.id}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{ord.store}</span>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>{ord.items}</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{ord.qty}</td>
                    <td>
                      <span className={`status-badge ${ord.badge}`}>{ord.status}</span>
                    </td>
                  </tr>
                ))}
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
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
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
                      backgroundColor: activity.type === 'upload' ? '#e0f2fe' : '#dcfce7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: activity.type === 'upload' ? '#0284c7' : '#16a34a',
                    }}
                  >
                    {activity.type === 'upload' ? <Upload size={16} /> : <CheckCircle2 size={16} />}
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                      {activity.title}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8', fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                  <Clock size={12} />
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
