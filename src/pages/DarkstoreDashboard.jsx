import React, { useState, useEffect } from 'react';
import {
  Boxes, ShoppingBag, Truck, AlertTriangle, ArrowUpRight, Clock, CheckCircle2,
  ChevronRight, Thermometer, Droplets, MapPin, Store, RefreshCw, PlusCircle,
  TrendingUp, Sparkles, Cpu
} from 'lucide-react';
import { getDarkstoreStats, getDarkstoreWarehouseOrders } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const darkstoreChambers = [
  { name: 'Cold Bins (Chilled Produce)', temp: '4.0°C', humidity: '85% RH', capacity: '78%', status: 'Optimal' },
  { name: 'Ambient Dry Bins (Grains/Pulses)', temp: '22.0°C', humidity: '42% RH', capacity: '52%', status: 'Optimal' },
  { name: 'Packhouse Sorting Station', temp: '20.5°C', humidity: '50% RH', capacity: 'Active', status: 'In Use' },
  { name: 'Fast Outbound Dispatch Bay', temp: 'Ambient', humidity: 'Live', capacity: '4 Runners', status: 'Ready' },
];

export default function DarkstoreDashboard({ onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [inboundOrders, setInboundOrders] = useState([]);

  const loadData = async () => {
    try {
      const [statsRes, inboundRes] = await Promise.all([
        getDarkstoreStats().catch(() => ({ data: null })),
        getDarkstoreWarehouseOrders('in_progress').catch(() => ({ data: [] })),
      ]);
      setData(statsRes.data);
      setInboundOrders(inboundRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 20000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
        Loading Darkstore Dashboard...
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalStockKg: 0,
    totalStockMT: '0.00',
    totalRevenue: 0,
    customerOrdersTotal: 0,
    pendingOrders: 0,
    processingOrders: 0,
    dispatchedOrders: 0,
    completedOrders: 0,
    activeWarehouseRestocks: 0,
    lowStockItems: 0,
  };

  const darkstore = data?.darkstore || {
    name: 'Kisan Sathi Darkstore - Jaipur Central Hub',
    district: 'Jaipur',
    service_pincodes: '302001, 302002, 302003, 302004',
  };

  const recentOrders = data?.recentOrders || [];
  const lowStockList = (data?.stockSummary || []).filter(
    (s) => s.status === 'Low Stock' || s.status === 'Critical' || Number(s.available_qty) <= Number(s.min_threshold)
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      <div
        style={{
          background: 'linear-gradient(135deg, #1e5233 0%, #153823 100%)',
          borderRadius: '14px',
          padding: '20px 24px',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 12px rgba(13, 35, 22, 0.15)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Store size={26} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>{darkstore.name}</h2>
              <span style={{ fontSize: '11px', background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                Active Node
              </span>
            </div>
            <p style={{ fontSize: '12.5px', color: '#e2f6eb', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={13} /> District: <strong>{darkstore.district}</strong> | Covered Pincodes: <strong>{darkstore.service_pincodes || '302001, 302002, 302003'}</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onNavigate('darkstore-demand-forecast')}
            className="btn-secondary"
            style={{ background: 'rgba(255, 255, 255, 0.18)', color: '#ffffff', fontWeight: 700, border: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <TrendingUp size={16} color="#86efac" /> AI Demand Forecast
          </button>
          <button
            onClick={() => onNavigate('darkstore-warehouse-orders')}
            className="btn-primary"
            style={{ background: '#ffffff', color: '#1e5233', fontWeight: 700, border: 'none' }}
          >
            <PlusCircle size={16} /> Order from Warehouse
          </button>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card" onClick={() => onNavigate('darkstore-stock')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Darkstore Stock (KG)</span>
            <Boxes size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.totalStockKg.toLocaleString('en-IN')} <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>KG</span></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext trend-up">
              <ArrowUpRight size={14} /> {kpis.totalStockMT} MT Equivalent
            </span>
            <span style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: 600 }}>98% Fresh</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('darkstore-customer-orders')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Customer Orders</span>
            <ShoppingBag size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.customerOrdersTotal}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext orange" style={{ background: '#fef3c7', color: '#d97706' }}>
              {kpis.pendingOrders} Pending Action
            </span>
            <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>{kpis.completedOrders} Delivered</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('darkstore-warehouse-orders')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Inbound WH Restocks</span>
            <Truck size={16} color="#64748b" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.activeWarehouseRestocks}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext blue">
              Nearest WH Priority
            </span>
            <span style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 600 }}>Express Delivery</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('darkstore-stock')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-title">Low Stock Alert</span>
            <AlertTriangle size={16} color="#dc2626" />
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.lowStockItems}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
            <span className="kpi-subtext red">
              Reorder Needed
            </span>
            <span style={{ fontSize: '11.5px', color: '#dc2626', fontWeight: 600 }}>1-Click WH PO</span>
          </div>
        </div>
      </div>

      {/* Hub Chambers & Packing Bays */}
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
        {darkstoreChambers.map((ch, idx) => (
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
              <span style={{ fontWeight: 600, color: '#334155' }}>Cap: {ch.capacity}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Split View: Customer Orders & Inbound Restock */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '22px' }}>
        
        {/* Recent Customer Orders */}
        <div className="content-card" style={{ marginBottom: 0 }}>
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Live Customer Orders (Territory)</h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Consumer delivery requests routed to this darkstore hub
              </p>
            </div>
            <button
              className="card-action-link"
              onClick={() => onNavigate('darkstore-customer-orders')}
            >
              View All Orders <ChevronRight size={15} />
            </button>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items Summary</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>
                      No recent customer orders found in this area.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((ord) => {
                    const itemsText = Array.isArray(ord.items)
                      ? ord.items.map((i) => `${i.qty}${i.unit || 'kg'} ${i.name}`).join(', ')
                      : 'Produce Items';
                    return (
                      <tr key={ord.id}>
                        <td className="code-font">{ord.id}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{ord.from_name}</span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>{ord.district}</span>
                          </div>
                        </td>
                        <td style={{ color: '#475569', fontSize: '12.5px', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={itemsText}>
                          {itemsText}
                        </td>
                        <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{ord.total_amount}</td>
                        <td>
                          <StatusBadge status={ord.status} type={ord.status === 'completed' ? 'completed' : ord.status === 'dispatched' ? 'in-progress' : 'pending'} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inbound Restock from Warehouses */}
        <div className="content-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-row">
              <div>
                <h2 className="card-title">Inbound Warehouse Restocks</h2>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Shipments in transit from regional warehouses
                </p>
              </div>
              <button
                className="card-action-link"
                onClick={() => onNavigate('darkstore-warehouse-orders')}
              >
                Manage Restocks <ChevronRight size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {inboundOrders.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px' }}>No active inbound warehouse shipments currently in transit.</p>
                  <button
                    className="btn-secondary"
                    onClick={() => onNavigate('darkstore-warehouse-orders')}
                    style={{ fontSize: '12px', padding: '6px 14px' }}
                  >
                    + Place Warehouse PO
                  </button>
                </div>
              ) : (
                inboundOrders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{ord.id}</span>
                        <span style={{ fontSize: '10px', background: '#e0f2fe', color: '#0284c7', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          Nearest WH
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{ord.to_name}</p>
                      <p style={{ fontSize: '11px', color: '#64748b' }}>Total PO Value: ₹{Number(ord.total_amount).toLocaleString('en-IN')}</p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className="status-badge in-progress" style={{ fontSize: '11px' }}>In Transit</span>
                      <p style={{ fontSize: '10.5px', color: '#0284c7', marginTop: '4px', fontWeight: 600 }}>ETA: 1-2 Hours</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Low Stock Quick Replenish Box */}
          {lowStockList.length > 0 && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px 16px',
                background: '#fef2f2',
                borderRadius: '8px',
                border: '1px solid #fee2e2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#991b1b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertTriangle size={14} /> {lowStockList.length} SKUs Below Reorder Threshold
                </span>
                <p style={{ fontSize: '11px', color: '#7f1d1d', marginTop: '2px' }}>
                  {lowStockList.map((i) => i.product_name).slice(0, 3).join(', ')}
                </p>
              </div>
              <button
                className="btn-primary"
                style={{ fontSize: '11.5px', padding: '5px 10px', background: '#dc2626' }}
                onClick={() => onNavigate('darkstore-warehouse-orders')}
              >
                Quick Restock
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
