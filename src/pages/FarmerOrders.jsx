import React, { useState } from 'react';
import { farmerPurchaseOrders } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';
import { Plus, Search, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';

export default function FarmerOrders() {
  const [orders, setOrders] = useState(farmerPurchaseOrders.orders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newOrderModal, setNewOrderModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [farmerName, setFarmerName] = useState('');
  const [produce, setProduce] = useState('Tomato');
  const [quantity, setQuantity] = useState('');
  const [unitPrice] = useState('18.50');

  const filteredOrders = orders.filter((o) => {
    return (
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.produce.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const newId = `PUR${Math.floor(10000 + Math.random() * 90000)}`;
    const total = (parseFloat(quantity || 0) * parseFloat(unitPrice || 0)).toLocaleString('en-IN');
    const newRecord = {
      id: newId,
      farmerName,
      produce,
      quantity: parseInt(quantity, 10),
      orderDate: '28 Aug 2026',
      status: 'Pending',
      badgeType: 'pending',
      totalPrice: `₹ ${total}`,
    };

    setOrders([newRecord, ...orders]);
    setNewOrderModal(false);
    setFarmerName('');
    setQuantity('');
  };

  return (
    <div className="animate-fade-in">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Orders</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{farmerPurchaseOrders.kpis.totalOrders}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Pending</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{farmerPurchaseOrders.kpis.pending}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Confirmed</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{farmerPurchaseOrders.kpis.confirmed}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Delivered</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{farmerPurchaseOrders.kpis.delivered}</span>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <h2 className="card-title">Purchase Orders</h2>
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
                placeholder="Search orders, farmers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '180px' }}
              />
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={() => setNewOrderModal(true)}
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            <Plus size={16} /> New Order
          </button>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Farmer Name</th>
                <th>Produce</th>
                <th>Quantity (KG)</th>
                <th>Order Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="code-font">{order.id}</td>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{order.farmerName}</td>
                  <td style={{ color: '#475569' }}>{order.produce}</td>
                  <td style={{ fontWeight: 600 }}>{order.quantity}</td>
                  <td style={{ color: '#64748b' }}>{order.orderDate}</td>
                  <td>
                    <StatusBadge status={order.status} type={order.badgeType} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="action-btn-link"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Farmer Purchase Order - ${selectedOrder.id}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '14px', borderRadius: '10px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Farmer / Producer</span>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>{selectedOrder.farmerName}</p>
              </div>
              <StatusBadge status={selectedOrder.status} type={selectedOrder.badgeType} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Produce Item</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.produce}</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Quantity Procured</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.quantity} KG</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Order Date</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.orderDate}</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Total Settlement</span>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#16a34a' }}>{selectedOrder.totalPrice || '₹ 18,500'}</p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button className="btn-secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
              {selectedOrder.status === 'Pending' && (
                <button
                  className="btn-primary"
                  onClick={() => {
                    setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: 'Confirmed', badgeType: 'confirmed' } : o));
                    setSelectedOrder(prev => ({ ...prev, status: 'Confirmed', badgeType: 'confirmed' }));
                  }}
                >
                  <CheckCircle2 size={16} /> Confirm Order
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {newOrderModal && (
        <Modal
          isOpen={newOrderModal}
          onClose={() => setNewOrderModal(false)}
          title="Create Direct Farmer Purchase Order"
        >
          <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Farmer Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Chandra"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  fontSize: '14px',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Produce Item
                </label>
                <select
                  value={produce}
                  onChange={(e) => setProduce(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    fontSize: '14px',
                    background: 'white',
                  }}
                >
                  <option value="Tomato">Tomato (Grade A)</option>
                  <option value="Onion">Onion (Nasik Red)</option>
                  <option value="Potato">Potato (Jyoti)</option>
                  <option value="Green Chilli">Green Chilli</option>
                  <option value="Wheat">Wheat (Sharbati)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Quantity (KG)
                </label>
                <input
                  type="number"
                  required
                  placeholder="500"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
              <button type="button" className="btn-secondary" onClick={() => setNewOrderModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Create Purchase Order
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
