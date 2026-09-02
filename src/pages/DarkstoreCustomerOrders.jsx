import React, { useState, useEffect } from 'react';
import { Search, CheckCircle2, Clock, Truck, XCircle, PackageCheck, MapPin, Phone, User, Calendar } from 'lucide-react';
import { getDarkstoreCustomerOrders, updateDarkstoreCustomerOrderStatus } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const badgeTypeMap = {
  pending: 'pending',
  processing: 'in-progress',
  in_progress: 'in-progress',
  dispatched: 'in-progress',
  delivered: 'completed',
  completed: 'completed',
  cancelled: 'cancelled',
};

export default function DarkstoreCustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState(false);

  const [kpis, setKpis] = useState({ total: 0, pending: 0, processing: 0, dispatched: 0, completed: 0 });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await getDarkstoreCustomerOrders();
      const list = res.data || [];
      setOrders(list);

      setKpis({
        total: list.length,
        pending: list.filter((o) => o.status === 'pending').length,
        processing: list.filter((o) => o.status === 'processing' || o.status === 'in_progress').length,
        dispatched: list.filter((o) => o.status === 'dispatched').length,
        completed: list.filter((o) => o.status === 'completed' || o.status === 'delivered').length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(true);
    try {
      await updateDarkstoreCustomerOrderStatus(orderId, newStatus, `Updated by darkstore manager to ${newStatus}`);
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          status: newStatus,
        }));
      }
    } catch (err) {
      alert(err.message || 'Error updating order status');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const itemsStr = Array.isArray(order.items) ? order.items.map((i) => i.name).join(' ') : '';
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.from_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.notes || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      itemsStr.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      order.status?.toLowerCase() === statusFilter.toLowerCase() ||
      (statusFilter === 'completed' && order.status === 'delivered');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="animate-fade-in">
      {/* Top KPIs Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Customer Orders</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.total}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Pending Orders</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.pending}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Packing / Processing</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.processing}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Out for Delivery</span>
          <div className="kpi-value-row">
            <span className="kpi-value" style={{ color: '#0891b2' }}>{kpis.dispatched}</span>
          </div>
        </div>
      </div>

      {/* Orders Table Content Card */}
      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Customer Territory Orders</h2>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Consumer orders serviced within this Darkstore node's geographical area
            </p>
          </div>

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
                placeholder="Search by customer, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '200px' }}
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
              <option value="pending">Pending</option>
              <option value="processing">Processing (Packing)</option>
              <option value="dispatched">Out for Delivery</option>
              <option value="completed">Completed / Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer Details</th>
                <th>Items Ordered</th>
                <th>Total Bill</th>
                <th>Order Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    No customer orders found matching your search.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  const itemsSummary = items.map((i) => `${i.qty}${i.unit || 'kg'} ${i.name}`).join(', ');
                  const dateStr = order.created_at
                    ? new Date(order.created_at * 1000).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Recent';

                  return (
                    <tr key={order.id}>
                      <td className="code-font">{order.id}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{order.from_name}</span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{order.district} Territory</span>
                        </div>
                      </td>
                      <td style={{ maxWidth: '240px', color: '#334155', fontSize: '12.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={itemsSummary}>
                        {itemsSummary}
                      </td>
                      <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{order.total_amount}</td>
                      <td style={{ color: '#64748b', fontSize: '12px' }}>{dateStr}</td>
                      <td>
                        <StatusBadge
                          status={order.status}
                          type={badgeTypeMap[order.status?.toLowerCase()] || 'pending'}
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="action-btn-link"
                          onClick={() => setSelectedOrder(order)}
                        >
                          View & Fulfill
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Order Fulfillment Modal */}
      {selectedOrder && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Fulfill Customer Order - ${selectedOrder.id}`}
          maxWidth="640px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Customer & Status Card */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#f8fafc',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid var(--border-light)',
              }}
            >
              <div>
                <span style={{ fontSize: '11.5px', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                  Customer Name
                </span>
                <p style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={16} color="#1e5233" /> {selectedOrder.from_name}
                </p>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} /> {selectedOrder.notes || `${selectedOrder.district} Metro Service Area`}
                </p>
              </div>
              <StatusBadge
                status={selectedOrder.status}
                type={badgeTypeMap[selectedOrder.status?.toLowerCase()] || 'pending'}
              />
            </div>

            {/* Itemized Order Breakdown */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                Order Items Breakdown:
              </h4>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px' }}>Produce Item</th>
                      <th style={{ padding: '8px 12px' }}>Quantity</th>
                      <th style={{ padding: '8px 12px' }}>Rate (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(selectedOrder.items) ? selectedOrder.items : []).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0f172a' }}>{item.name}</td>
                        <td style={{ padding: '8px 12px' }}>{item.qty} {item.unit || 'KG'}</td>
                        <td style={{ padding: '8px 12px', color: '#64748b' }}>₹{item.price} / {item.unit || 'kg'}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>₹{(Number(item.qty) || 1) * (Number(item.price) || 0)}</td>
                      </tr>
                    ))}
                    <tr style={{ background: '#f0faf4', fontWeight: 700 }}>
                      <td colSpan={3} style={{ padding: '10px 12px', color: '#1e5233' }}>Grand Total</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#16a34a', fontSize: '14px' }}>₹{selectedOrder.total_amount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Darkstore Workflow Action Controls */}
            <div>
              <label style={{ fontSize: '13px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '8px' }}>
                Fulfillment Workflow Action:
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <button
                  type="button"
                  disabled={actionLoading || selectedOrder.status === 'processing'}
                  className="btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                    borderColor: '#0284c7',
                    color: '#0284c7',
                    background: selectedOrder.status === 'processing' ? '#e0f2fe' : '#ffffff',
                  }}
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')}
                >
                  <PackageCheck size={16} /> 1. Mark Packed
                </button>

                <button
                  type="button"
                  disabled={actionLoading || selectedOrder.status === 'dispatched'}
                  className="btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                    borderColor: '#0891b2',
                    color: '#0891b2',
                    background: selectedOrder.status === 'dispatched' ? '#cffafe' : '#ffffff',
                  }}
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'dispatched')}
                >
                  <Truck size={16} /> 2. Out for Delivery
                </button>

                <button
                  type="button"
                  disabled={actionLoading || selectedOrder.status === 'completed' || selectedOrder.status === 'delivered'}
                  className="btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                  }}
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'completed')}
                >
                  <CheckCircle2 size={16} /> 3. Mark Delivered
                </button>
              </div>

              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'completed' && selectedOrder.status !== 'delivered' && (
                <div style={{ marginTop: '12px', textAlign: 'right' }}>
                  <button
                    type="button"
                    style={{ fontSize: '12px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => {
                      if (confirm('Are you sure you want to cancel this customer order?')) {
                        handleUpdateStatus(selectedOrder.id, 'cancelled');
                      }
                    }}
                  >
                    Cancel Order
                  </button>
                </div>
              )}
            </div>

          </div>
        </Modal>
      )}
    </div>
  );
}
