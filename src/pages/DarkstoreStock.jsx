import React, { useState, useEffect } from 'react';
import { Search, Plus, Download, Edit3, ShoppingCart, AlertTriangle, CheckCircle2, Boxes } from 'lucide-react';
import { getDarkstoreStock, updateDarkstoreStockItem, addDarkstoreStockItem } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function DarkstoreStock({ onNavigateToRestock }) {
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editItem, setEditItem] = useState(null);
  const [addModal, setAddModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [editQty, setEditQty] = useState('');
  const [editThreshold, setEditThreshold] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const [newProduct, setNewProduct] = useState({
    product_name: '',
    category: 'Vegetables',
    available_qty: 100,
    min_threshold: 40,
    price_per_unit: 30,
  });

  const loadStock = async () => {
    setLoading(true);
    try {
      const res = await getDarkstoreStock();
      setStockItems(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStock();
  }, []);

  const totalKg = stockItems.reduce((s, i) => s + (Number(i.available_qty) || 0), 0);
  const totalValuation = stockItems.reduce((s, i) => s + (Number(i.available_qty) || 0) * (Number(i.price_per_unit) || 0), 0);
  const lowStockCount = stockItems.filter(
    (i) => i.status === 'Low Stock' || i.status === 'Out of Stock' || Number(i.available_qty) <= Number(i.min_threshold)
  ).length;

  const filteredItems = stockItems.filter((item) => {
    const matchesSearch = item.product_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setEditQty(item.available_qty.toString());
    setEditThreshold(item.min_threshold.toString());
    setEditPrice(item.price_per_unit.toString());
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await updateDarkstoreStockItem(editItem.id, {
        available_qty: Number(editQty),
        min_threshold: Number(editThreshold),
        price_per_unit: Number(editPrice),
      });
      await loadStock();
      setEditItem(null);
    } catch (err) {
      alert(err.message || 'Error updating stock item');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await addDarkstoreStockItem(newProduct);
      await loadStock();
      setAddModal(false);
      setNewProduct({
        product_name: '',
        category: 'Vegetables',
        available_qty: 100,
        min_threshold: 40,
        price_per_unit: 30,
      });
    } catch (err) {
      alert(err.message || 'Error adding produce SKU');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Top KPI Summary */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Darkstore Stock</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{totalKg.toLocaleString('en-IN')} <span style={{ fontSize: '14px', color: '#64748b' }}>KG</span></span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Stock Valuation</span>
          <div className="kpi-value-row">
            <span className="kpi-value" style={{ color: '#16a34a' }}>₹{totalValuation.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Active SKUs</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{stockItems.length}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Low / Out of Stock</span>
          <div className="kpi-value-row">
            <span className="kpi-value red">{lowStockCount}</span>
          </div>
        </div>
      </div>

      {/* Content Table Card */}
      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Darkstore Inventory Ledger</h2>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Real-time stock counts, safety thresholds, and consumer retail prices
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
                placeholder="Search produce SKU..."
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

            <button
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: '13px' }}
              onClick={() => setAddModal(true)}
            >
              <Plus size={15} /> Add SKU
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produce Item</th>
                <th>Category</th>
                <th>Available Qty (KG)</th>
                <th>Min Safety Threshold</th>
                <th>Price / KG</th>
                <th>Stock Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Loading darkstore inventory...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    No stock items found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = item.status === 'Low Stock' || Number(item.available_qty) <= Number(item.min_threshold);
                  const isOut = item.status === 'Out of Stock' || Number(item.available_qty) <= 0;

                  return (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>{item.product_name}</td>
                      <td style={{ color: '#475569' }}>{item.category}</td>
                      <td style={{ fontWeight: 800, fontSize: '14px', color: isOut ? '#dc2626' : isLow ? '#d97706' : '#0f172a' }}>
                        {item.available_qty} {item.unit || 'KG'}
                      </td>
                      <td style={{ color: '#64748b' }}>{item.min_threshold} KG</td>
                      <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{item.price_per_unit}</td>
                      <td>
                        <StatusBadge
                          status={item.status}
                          type={isOut ? 'critical' : isLow ? 'critical' : 'success'}
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                          <button
                            className="action-btn-link"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Stock / Price"
                          >
                            <Edit3 size={15} /> Adjust
                          </button>

                          {isLow && onNavigateToRestock && (
                            <button
                              className="btn-secondary"
                              style={{ padding: '3px 8px', fontSize: '11px', borderColor: '#d97706', color: '#d97706' }}
                              onClick={() => onNavigateToRestock(item.product_name)}
                            >
                              <ShoppingCart size={13} /> Order WH
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Stock Modal */}
      {editItem && (
        <Modal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          title={`Adjust Inventory - ${editItem.product_name}`}
        >
          <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Produce Category</span>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{editItem.category}</p>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Available Physical Stock (KG)
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '14px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Low Stock Safety Threshold (KG)
              </label>
              <input
                type="number"
                required
                min="5"
                step="1"
                value={editThreshold}
                onChange={(e) => setEditThreshold(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '14px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Consumer Retail Price (₹ / KG)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.5"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '14px',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEditItem(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="btn-primary"
              >
                {actionLoading ? 'Saving...' : 'Save Stock Levels'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add Produce SKU Modal */}
      {addModal && (
        <Modal
          isOpen={addModal}
          onClose={() => setAddModal(false)}
          title="Add New Produce SKU to Darkstore"
        >
          <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Produce Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Fresh Spinach, Cauliflower, Shimla Apple"
                value={newProduct.product_name}
                onChange={(e) => setNewProduct({ ...newProduct, product_name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '14px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Category
              </label>
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '14px',
                }}
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Grains">Grains</option>
                <option value="Pulses">Pulses</option>
                <option value="Spices">Spices</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Initial Stock (KG)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newProduct.available_qty}
                  onChange={(e) => setNewProduct({ ...newProduct, available_qty: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '14px',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Price (₹ / KG)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={newProduct.price_per_unit}
                  onChange={(e) => setNewProduct({ ...newProduct, price_per_unit: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setAddModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="btn-primary"
              >
                {actionLoading ? 'Adding...' : 'Add Produce SKU'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
