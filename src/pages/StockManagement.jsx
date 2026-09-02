import React, { useState, useEffect } from 'react';
import { Search, Download } from 'lucide-react';
import { getStock, getDashboardStats } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function StockManagement() {
  const [stockItems, setStockItems] = useState([]);
  const [kpis, setKpis] = useState({ totalStockMT: 0, totalValueINR: '₹0', noOfItems: 0, lowStockItems: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [reportModal, setReportModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const stockRes = await getStock();
        const statsRes = await getDashboardStats();
        
        const items = stockRes.data || [];
        setStockItems(items.map(i => ({
          item: i.product_name,
          category: i.category,
          availableStock: i.available_mt,
          reserved: i.reserved_mt,
          unit: 'MT',
          status: i.status || 'Good',
          badgeType: i.status === 'Low' || i.status === 'Critical' ? 'critical' : 'success'
        })));
        
        if (statsRes.data && statsRes.data.kpis) {
          setKpis({
            totalStockMT: statsRes.data.kpis.totalStockMT,
            totalValueINR: '₹28,75,450', // Mock value for now
            noOfItems: items.length,
            lowStockItems: statsRes.data.kpis.lowStockItems
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredItems = stockItems.filter((item) => {
    const matchesSearch = item.item.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (loading) return <div>Loading stock data...</div>;

  return (
    <div className="animate-fade-in">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Stock (MT)</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.totalStockMT}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Total Value (₹)</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.totalValueINR}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">No. of Items</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.noOfItems}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Low Stock Items</span>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.lowStockItems}</span>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header-row">
          <h2 className="card-title">Stock Summary</h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                background: '#f8fafc',
                fontSize: '13px',
              }}
            >
              <Search size={15} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search produce item..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '180px' }}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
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
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Grains">Grains</option>
              <option value="Pulses">Pulses</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Available Stock (MT)</th>
                <th>Reserved (MT)</th>
                <th>Unit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.item}</td>
                  <td style={{ color: '#475569' }}>{row.category}</td>
                  <td style={{ fontWeight: 700 }}>{row.availableStock}</td>
                  <td style={{ color: '#64748b' }}>{row.reserved}</td>
                  <td style={{ color: '#64748b', fontWeight: 500 }}>{row.unit}</td>
                  <td>
                    <StatusBadge status={row.status} type={row.badgeType} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer-actions">
          <button
            className="btn-view-all"
            onClick={() => setReportModal(true)}
          >
            View Full Stock Report
          </button>
        </div>
      </div>

      {reportModal && (
        <Modal
          isOpen={reportModal}
          onClose={() => setReportModal(false)}
          title="Warehouse Stock Ledger Summary"
          maxWidth="680px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '13.5px', color: '#475569' }}>
              Official monthly inventory audit report for <strong>Rajasthan Central Agricultural Warehouse #04</strong>.
            </p>

            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>Total Cold Storage Occupancy:</span>
                <span style={{ fontWeight: 700 }}>78.4% (890 MT)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>Dry Grain Silo Occupancy:</span>
                <span style={{ fontWeight: 700 }}>45.2% (355.5 MT)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>Estimated Gross Valuation:</span>
                <span style={{ fontWeight: 700, color: '#16a34a' }}>₹ 28,75,450.00</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button className="btn-secondary" onClick={() => setReportModal(false)}>
                Close
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  alert('Generating official PDF Stock Audit Report...');
                  setReportModal(false);
                }}
              >
                <Download size={16} /> Download CSV / PDF
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
