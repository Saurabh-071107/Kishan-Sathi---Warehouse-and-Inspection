import React, { useState } from 'react';
import { Search, CheckCircle2, Clock } from 'lucide-react';
import { darkstoreOrders } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const badgeTypeMap = {
  Pending: 'pending',
  'In Progress': 'in-progress',
  Completed: 'completed',
};

export default function DarkstoreOrders() {
  const [orders, setOrders] = useState(darkstoreOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.darkstoreName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: newStatus, badgeType: badgeTypeMap[newStatus] } : o
      )
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => ({
        ...prev,
        status: newStatus,
        badgeType: badgeTypeMap[newStatus],
      }));
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Orders</span>
          <div className="kpi-value-row">
            <span className="kpi-value">48</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Pending</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">15</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">In Progress</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">10</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Completed</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">23</span>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header-row">
          <h2 className="card-title">All Orders</h2>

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
                placeholder="Search orders, darkstore..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '180px' }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-light)',
                background: '#f8fafc',
                fontSize: '13px',
                color: '#334155',
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Darkstore Name</th>
                <th>Items</th>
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
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{order.darkstoreName}</td>
                  <td style={{ color: '#475569' }}>{order.items}</td>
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

        <div className="table-footer-actions">
          <button className="btn-view-all">
            View All Orders
          </button>
        </div>
      </div>

      {selectedOrder && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order Details - ${selectedOrder.id}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '14px', borderRadius: '10px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Darkstore Facility</span>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>{selectedOrder.darkstoreName}</p>
              </div>
              <StatusBadge status={selectedOrder.status} type={selectedOrder.badgeType} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Items Requested</span>
                <p style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{selectedOrder.items}</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Total Quantity</span>
                <p style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{selectedOrder.quantity} KG</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Order Date</span>
                <p style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{selectedOrder.orderDate}</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Dispatch Gate</span>
                <p style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>Bay 04 (Cold Bay)</p>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '8px' }}>
                Update Fulfillment Status:
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, borderColor: '#0284c7', color: '#0284c7' }}
                  onClick={() => updateOrderStatus(selectedOrder.id, 'In Progress')}
                >
                  <Clock size={15} /> Mark In Progress
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => updateOrderStatus(selectedOrder.id, 'Completed')}
                >
                  <CheckCircle2 size={15} /> Mark Completed
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
