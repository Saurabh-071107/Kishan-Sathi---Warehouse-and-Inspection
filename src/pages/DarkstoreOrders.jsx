import React, { useState, useEffect } from 'react';
import {
  Search, CheckCircle2, Clock, Truck, Store, MapPin, Package,
  Calendar, DollarSign, Filter, RefreshCw, AlertCircle, XCircle,
  ArrowRight, ShieldCheck, UserCheck, AlertTriangle
} from 'lucide-react';
import { getDarkstoreOrders, updateOrderStatus } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const badgeTypeMap = {
  pending: 'pending',
  accepted: 'in-progress',
  'in progress': 'in-progress',
  in_progress: 'in-progress',
  processing: 'in-progress',
  dispatched: 'in-progress',
  completed: 'completed',
  delivered: 'completed',
  rejected: 'cancelled',
  cancelled: 'cancelled',
};

export default function DarkstoreOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState(false);

  // Rejection modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReasonCategory, setRejectReasonCategory] = useState('Insufficient Stock in Warehouse');
  const [rejectCustomNotes, setRejectCustomNotes] = useState('');

  // Dispatch modal state
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchVehicle, setDispatchVehicle] = useState('RJ-14-GA-8921');
  const [dispatchBay, setDispatchBay] = useState('Bay 04 (Cold Dispatch Gate)');
  const [dispatchNotes, setDispatchNotes] = useState('Fresh produce consignment loaded and sealed. Standard refrigerated transit.');

  const [kpis, setKpis] = useState({ total: 0, pending: 0, inProgress: 0, dispatched: 0, completed: 0, rejected: 0 });

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await getDarkstoreOrders();
      const data = res.data || [];

      const mapped = data.map((o) => {
        const itemsList = Array.isArray(o.items) ? o.items : [];
        const itemsSummary = itemsList.length > 0
          ? itemsList.map((i) => `${i.name || i.crop_name} (${i.qty} ${i.unit || 'KG'})`).join(', ')
          : (o.notes || 'Produce Replenishment');

        const totalQty = itemsList.reduce(
          (sum, i) => sum + (Number(i.qty) || 0),
          Number(o.total_kg) || 0
        );

        let dateStr = 'Recent';
        if (o.created_at) {
          const raw = Number(o.created_at);
          const ms = !isNaN(raw) && raw < 1e11 ? raw * 1000 : o.created_at;
          const parsedDate = new Date(ms);
          if (!isNaN(parsedDate.getTime())) {
            dateStr = parsedDate.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
          }
        }

        const rawStatus = (o.status || 'pending').toLowerCase();
        const normalizedStatus = rawStatus.replace('_', ' ');

        return {
          id: o.id.toString(),
          darkstoreName: o.from_name || `Darkstore ${o.from_id}`,
          district: o.district || 'Jaipur',
          items: itemsSummary,
          itemsList,
          quantity: totalQty || (itemsList[0]?.qty ? Number(itemsList[0].qty) : 500),
          totalAmount: Number(o.total_amount) || 0,
          orderDate: dateStr,
          rawCreatedAt: o.created_at,
          status: rawStatus,
          normalizedStatus,
          badgeType: badgeTypeMap[rawStatus] || badgeTypeMap[normalizedStatus] || 'pending',
          notes: o.notes || '',
        };
      });

      setOrders(mapped);

      setKpis({
        total: mapped.length,
        pending: mapped.filter((o) => o.status === 'pending').length,
        inProgress: mapped.filter((o) => ['accepted', 'in_progress', 'in progress', 'processing'].includes(o.status)).length,
        dispatched: mapped.filter((o) => o.status === 'dispatched').length,
        completed: mapped.filter((o) => ['completed', 'delivered'].includes(o.status)).length,
        rejected: mapped.filter((o) => ['rejected', 'cancelled'].includes(o.status)).length,
      });
    } catch (err) {
      console.error('Error loading darkstore orders:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.darkstoreName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.district.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      order.status === statusFilter.toLowerCase() ||
      order.normalizedStatus === statusFilter.toLowerCase() ||
      (statusFilter === 'in progress' && ['accepted', 'in_progress', 'in progress', 'processing'].includes(order.status)) ||
      (statusFilter === 'dispatched' && order.status === 'dispatched') ||
      (statusFilter === 'completed' && ['completed', 'delivered'].includes(order.status)) ||
      (statusFilter === 'rejected' && ['rejected', 'cancelled'].includes(order.status));

    return matchesSearch && matchesStatus;
  });

  // Step 2A: Accept Order
  const handleAcceptOrder = async (orderId) => {
    setActionLoading(true);
    try {
      await updateOrderStatus(
        orderId,
        'accepted',
        'PO Accepted by Warehouse Manager. Scheduled for packing and bay loading.'
      );
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          status: 'accepted',
          normalizedStatus: 'accepted',
          badgeType: 'in-progress',
          notes: 'PO Accepted by Warehouse Manager. Scheduled for packing and bay loading.',
        }));
      }
    } catch (err) {
      alert(err.message || 'Error accepting order');
    } finally {
      setActionLoading(false);
    }
  };

  // Step 2B: Reject Order with Reason
  const handleRejectOrderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const finalReason = rejectCustomNotes ? `${rejectReasonCategory} - ${rejectCustomNotes}` : rejectReasonCategory;

    setActionLoading(true);
    try {
      await updateOrderStatus(selectedOrder.id, 'rejected', `Rejected by Warehouse: ${finalReason}`);
      await loadOrders();
      setSelectedOrder((prev) => ({
        ...prev,
        status: 'rejected',
        normalizedStatus: 'rejected',
        badgeType: 'cancelled',
        notes: `Rejected by Warehouse: ${finalReason}`,
      }));
      setRejectModalOpen(false);
      setRejectCustomNotes('');
    } catch (err) {
      alert(err.message || 'Error rejecting order');
    } finally {
      setActionLoading(false);
    }
  };

  // Step 3: Dispatch Order
  const handleDispatchOrderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const dispatchDetails = `Dispatched via Vehicle [${dispatchVehicle}] from [${dispatchBay}]. ${dispatchNotes}`;

    setActionLoading(true);
    try {
      await updateOrderStatus(selectedOrder.id, 'dispatched', dispatchDetails);
      await loadOrders();
      setSelectedOrder((prev) => ({
        ...prev,
        status: 'dispatched',
        normalizedStatus: 'dispatched',
        badgeType: 'in-progress',
        notes: dispatchDetails,
      }));
      setDispatchModalOpen(false);
    } catch (err) {
      alert(err.message || 'Error dispatching order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevertOrUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(true);
    try {
      await updateOrderStatus(orderId, {
        status: newStatus,
        notes: `Order status manually updated/reverted to ${newStatus}`,
      });
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? {
          ...prev,
          status: newStatus,
          normalizedStatus: newStatus.replace('_', ' '),
          badgeType: badgeTypeMap[newStatus] || 'pending',
        } : null));
      }
    } catch (err) {
      alert(err.message || 'Error reverting/updating order status');
    } finally {
      setActionLoading(false);
    }
  };

  const renderWorkflowStepIndicator = (status) => {
    const isPending = status === 'pending';
    const isAccepted = ['accepted', 'in_progress', 'in progress', 'processing'].includes(status);
    const isDispatched = status === 'dispatched';
    const isCompleted = ['completed', 'delivered'].includes(status);
    const isRejected = ['rejected', 'cancelled'].includes(status);

    if (isRejected) {
      return (
        <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#991b1b', fontSize: '13px', fontWeight: 600 }}>
          <XCircle size={18} color="#dc2626" /> Order Rejected by Warehouse
        </div>
      );
    }

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '12px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px auto', fontSize: '12px', fontWeight: 700 }}>✓</div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a' }}>1. Placed</span>
          <p style={{ fontSize: '10px', color: '#64748b' }}>By Darkstore</p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: (isAccepted || isDispatched || isCompleted) ? '#16a34a' : isPending ? '#d97706' : '#cbd5e1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px auto', fontSize: '12px', fontWeight: 700 }}>
            {isAccepted || isDispatched || isCompleted ? '✓' : '2'}
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: isPending ? '#d97706' : '#0f172a' }}>2. WH Decision</span>
          <p style={{ fontSize: '10px', color: '#64748b' }}>{isPending ? 'Pending' : 'Accepted'}</p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: (isDispatched || isCompleted) ? '#16a34a' : isAccepted ? '#0284c7' : '#cbd5e1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px auto', fontSize: '12px', fontWeight: 700 }}>
            {isCompleted ? '✓' : '3'}
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: isDispatched ? '#0284c7' : '#0f172a' }}>3. Dispatch</span>
          <p style={{ fontSize: '10px', color: '#64748b' }}>{isDispatched ? 'In Transit' : isCompleted ? 'Delivered' : 'Ready to Load'}</p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: isCompleted ? '#16a34a' : '#cbd5e1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px auto', fontSize: '12px', fontWeight: 700 }}>
            {isCompleted ? '✓' : '4'}
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: isCompleted ? '#16a34a' : '#64748b' }}>4. Received</span>
          <p style={{ fontSize: '10px', color: '#64748b' }}>{isCompleted ? 'Stock Ingested' : 'Darkstore Gate'}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

      {/* Top Title & Refresh */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>Orders from Darkstores</h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
            Replenishment Workflow: <strong>Darkstore PO</strong> → <strong>Warehouse Accept / Reject</strong> → <strong>Warehouse Dispatch</strong> → <strong>Darkstore Delivered</strong>
          </p>
        </div>
        <button
          onClick={loadOrders}
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', padding: '7px 14px' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Orders
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span className="kpi-title">Total POs</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{kpis.total}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#64748b' }}>Connected darkstores</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Pending Decision</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.pending}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#d97706' }}>Action Required: Accept / Reject</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Accepted / Packing</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.inProgress}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#0284c7' }}>Ready for dispatch loading</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Dispatched (Transit)</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.dispatched}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#0369a1' }}>On route to Darkstore</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Delivered & Closed</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{kpis.completed}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#16a34a' }}>Acknowledged by Darkstore</span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="content-card" style={{ marginBottom: 0 }}>
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Replenishment Consignment Orders</h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Review, accept, dispatch, or reject darkstore stock replenishment requests
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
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
                placeholder="Search PO, darkstore, crop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '220px', outline: 'none' }}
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
                cursor: 'pointer',
              }}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending Warehouse Decision</option>
              <option value="in progress">Accepted / Packing</option>
              <option value="dispatched">Dispatched (In Transit)</option>
              <option value="completed">Delivered & Closed</option>
              <option value="rejected">Rejected Orders</option>
            </select>
          </div>
        </div>

        {loading && orders.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px auto' }} />
            <p>Loading Darkstore replenishment orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            <Package size={36} color="#cbd5e1" style={{ margin: '0 auto 10px auto' }} />
            <p style={{ fontWeight: 600, color: '#334155' }}>No darkstore orders found</p>
            <p style={{ fontSize: '12px', color: '#64748b' }}>
              {searchQuery || statusFilter !== 'All'
                ? 'Try clearing your search query or status filter.'
                : 'Darkstores will submit replenishment requests here when low on stock.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PO Reference</th>
                  <th>Destination Darkstore</th>
                  <th>Produce Requested</th>
                  <th>Total Quantity</th>
                  <th>Est. Value</th>
                  <th>PO Date</th>
                  <th>Current State</th>
                  <th style={{ textAlign: 'center' }}>Warehouse Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const isPending = order.status === 'pending';
                  const isAccepted = ['accepted', 'in_progress', 'in progress', 'processing'].includes(order.status);
                  const isDispatched = order.status === 'dispatched';
                  const isCompleted = ['completed', 'delivered'].includes(order.status);
                  const isRejected = ['rejected', 'cancelled'].includes(order.status);

                  return (
                    <tr key={order.id}>
                      <td className="code-font" style={{ fontWeight: 700 }}>
                        {order.id}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{order.darkstoreName}</span>
                          <span style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <MapPin size={11} /> {order.district} Territory Hub
                          </span>
                        </div>
                      </td>
                      <td style={{ color: '#334155', maxWidth: '280px' }}>
                        <span style={{ fontWeight: 500 }}>{order.items}</span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>
                        {order.quantity.toLocaleString('en-IN')} KG
                      </td>
                      <td style={{ fontWeight: 600, color: '#16a34a' }}>
                        {order.totalAmount > 0 ? `₹${order.totalAmount.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td style={{ color: '#64748b', fontSize: '12.5px' }}>
                        {order.orderDate}
                      </td>
                      <td>
                        <StatusBadge status={order.normalizedStatus} type={order.badgeType} />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {isPending ? (
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <button
                              className="btn-primary"
                              style={{ padding: '4px 10px', fontSize: '11.5px', background: '#16a34a' }}
                              onClick={() => {
                                setSelectedOrder(order);
                                handleAcceptOrder(order.id);
                              }}
                              title="Accept Order"
                            >
                              <CheckCircle2 size={13} /> Accept
                            </button>
                            <button
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '11.5px', color: '#dc2626', borderColor: '#fca5a5', background: '#fef2f2' }}
                              onClick={() => {
                                setSelectedOrder(order);
                                setRejectModalOpen(true);
                              }}
                              title="Reject with reason"
                            >
                              <XCircle size={13} /> Reject
                            </button>
                          </div>
                        ) : isAccepted ? (
                          <button
                            className="btn-primary"
                            style={{ padding: '4px 12px', fontSize: '11.5px', background: '#0284c7' }}
                            onClick={() => {
                              setSelectedOrder(order);
                              setDispatchModalOpen(true);
                            }}
                          >
                            <Truck size={13} /> Dispatch Consignment
                          </button>
                        ) : (
                          <button
                            className="action-btn-link"
                            onClick={() => setSelectedOrder(order)}
                            style={{ fontWeight: 600 }}
                          >
                            View Lifecycle Details
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Main Lifecycle & Consignment Details Modal */}
      {selectedOrder && !rejectModalOpen && !dispatchModalOpen && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order Lifecycle - ${selectedOrder.id}`}
          scrollable
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* Workflow Step Tracker */}
            {renderWorkflowStepIndicator(selectedOrder.status)}

            {/* Darkstore details header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '8px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
                  <Store size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '11.5px', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Destination Darkstore</span>
                  <p style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedOrder.darkstoreName}</p>
                  <p style={{ fontSize: '11.5px', color: '#64748b' }}>{selectedOrder.district} Node Territory</p>
                </div>
              </div>
              <StatusBadge status={selectedOrder.normalizedStatus} type={selectedOrder.badgeType} />
            </div>

            {/* Line items table */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', background: '#f1f5f9', fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                Consignment Items
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', background: '#fafafa', color: '#64748b', fontSize: '11.5px' }}>
                    <th style={{ padding: '8px 12px', textAlign: 'left' }}>Item / Crop</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Quantity</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Unit Rate</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.itemsList && selectedOrder.itemsList.length > 0 ? (
                    selectedOrder.itemsList.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0f172a' }}>{item.name || item.crop_name}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>{item.qty} {item.unit || 'KG'}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#64748b' }}>{item.price ? `₹${item.price}/KG` : '—'}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>
                          {item.price && item.qty ? `₹${(item.price * item.qty).toLocaleString('en-IN')}` : '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ padding: '12px', textAlign: 'center', color: '#64748b' }}>
                        {selectedOrder.items} ({selectedOrder.quantity} KG)
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Quick Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Total Quantity</span>
                <p style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px', color: '#0f172a' }}>{selectedOrder.quantity} KG</p>
              </div>
              <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Order Value</span>
                <p style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px', color: '#16a34a' }}>
                  {selectedOrder.totalAmount > 0 ? `₹${selectedOrder.totalAmount.toLocaleString('en-IN')}` : 'Settled on Transfer'}
                </p>
              </div>
              <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '11px', color: '#64748b' }}>PO Date</span>
                <p style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px', color: '#0f172a' }}>{selectedOrder.orderDate}</p>
              </div>
            </div>

            {selectedOrder.notes && (
              <div style={{ padding: '10px 14px', background: selectedOrder.status === 'rejected' ? '#fef2f2' : '#eff6ff', borderRadius: '8px', fontSize: '12.5px', color: selectedOrder.status === 'rejected' ? '#991b1b' : '#1e40af', border: selectedOrder.status === 'rejected' ? '1px solid #fecaca' : '1px solid #dbeafe' }}>
                <strong>Logistics Audit & Notes:</strong> {selectedOrder.notes}
              </div>
            )}

            {/* Action Bar Depending on Step */}
            {selectedOrder.status === 'pending' && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  disabled={actionLoading}
                  onClick={() => handleAcceptOrder(selectedOrder.id)}
                >
                  <CheckCircle2 size={16} /> Accept Restock PO
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, borderColor: '#fca5a5', color: '#dc2626', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  disabled={actionLoading}
                  onClick={() => setRejectModalOpen(true)}
                >
                  <XCircle size={16} /> Reject with Reason
                </button>
              </div>
            )}

            {['accepted', 'in_progress', 'in progress', 'processing'].includes(selectedOrder.status) && (
              <div style={{ marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%', background: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px' }}
                  disabled={actionLoading}
                  onClick={() => setDispatchModalOpen(true)}
                >
                  <Truck size={17} /> Dispatch Consignment (Truck Departure)
                </button>
              </div>
            )}

            {selectedOrder.status === 'dispatched' && (
              <div style={{ padding: '12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', color: '#166534', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={18} />
                <span><strong>Consignment Dispatched!</strong> Awaiting Darkstore hub gate entry and stock acknowledgment.</span>
              </div>
            )}

            {['completed', 'delivered'].includes(selectedOrder.status) && (
              <div style={{ padding: '12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', color: '#166534', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} />
                <span><strong>Consignment Delivered & Received!</strong> Darkstore has integrated this produce into their retail stock ledger.</span>
              </div>
            )}

            {/* Quick Status Override & Revert Control from Anywhere */}
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <RefreshCw size={13} color="#0284c7" /> Revert / Change Order Status
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Current: <strong>{selectedOrder.status}</strong></span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['pending', 'in_progress', 'dispatched', 'completed', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={actionLoading || selectedOrder.status === st}
                    onClick={() => handleRevertOrUpdateStatus(selectedOrder.id, st)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: selectedOrder.status === st ? 'not-allowed' : 'pointer',
                      border: '1px solid',
                      borderColor: selectedOrder.status === st ? '#e2e8f0' : '#cbd5e1',
                      background: selectedOrder.status === st ? '#f1f5f9' : '#ffffff',
                      color: selectedOrder.status === st ? '#94a3b8' : '#334155',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {st === 'pending' && '↺ Revert to Pending'}
                    {st === 'in_progress' && '⚡ Set In Progress'}
                    {st === 'dispatched' && '🚚 Set Dispatched'}
                    {st === 'completed' && '✓ Mark Delivered'}
                    {st === 'cancelled' && '✕ Cancel / Reject'}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </Modal>
      )}

      {/* Step 2B Rejection Reason Modal */}
      {rejectModalOpen && selectedOrder && (
        <Modal
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          title={`Reject Restock PO - ${selectedOrder.id}`}
        >
          <form onSubmit={handleRejectOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '13px' }}>
              <AlertTriangle size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} />
              Rejecting this order will cancel fulfillment and notify the Darkstore Manager with your stated reason.
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Select Rejection Reason Category *
              </label>
              <select
                value={rejectReasonCategory}
                onChange={(e) => setRejectReasonCategory(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13.5px', fontWeight: 600 }}
              >
                <option value="Insufficient Stock in Warehouse Silos">Insufficient Stock in Warehouse Silos</option>
                <option value="Produce Quality Below Required Grade">Produce Quality Below Required Grade</option>
                <option value="Cold Storage Bay Under Maintenance">Cold Storage Bay Under Maintenance</option>
                <option value="Logistics Fleet & Dispatch Congestion">Logistics Fleet & Dispatch Congestion</option>
                <option value="Price/Quantity Discrepancy">Price/Quantity Discrepancy</option>
                <option value="Other Operational Reason">Other Operational Reason</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Detailed Explanation for Darkstore (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Explain the reason or suggest alternative warehouses/batches..."
                value={rejectCustomNotes}
                onChange={(e) => setRejectCustomNotes(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setRejectModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                style={{ flex: 1, background: '#dc2626', borderColor: '#dc2626' }}
                disabled={actionLoading}
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Step 3 Dispatch Consignment Modal */}
      {dispatchModalOpen && selectedOrder && (
        <Modal
          isOpen={dispatchModalOpen}
          onClose={() => setDispatchModalOpen(false)}
          title={`Dispatch Consignment - ${selectedOrder.id}`}
        >
          <form onSubmit={handleDispatchOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', color: '#1e40af', fontSize: '13px' }}>
              <Truck size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} />
              Mark this consignment as dispatched. The darkstore hub will be notified that the truck is in transit.
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Dispatch Vehicle / Truck No. *
                </label>
                <input
                  type="text"
                  required
                  value={dispatchVehicle}
                  onChange={(e) => setDispatchVehicle(e.target.value)}
                  placeholder="e.g. RJ-14-GA-8921"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Dispatch Bay / Gate *
                </label>
                <input
                  type="text"
                  required
                  value={dispatchBay}
                  onChange={(e) => setDispatchBay(e.target.value)}
                  placeholder="e.g. Bay 04 (Cold Gate)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13px' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Transit & Packaging Notes
              </label>
              <textarea
                rows={2}
                value={dispatchNotes}
                onChange={(e) => setDispatchNotes(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setDispatchModalOpen(false)}
              >
                Back
              </button>
              <button
                type="submit"
                className="btn-primary"
                style={{ flex: 1, background: '#0284c7' }}
                disabled={actionLoading}
              >
                <Truck size={15} /> Confirm Truck Departure
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
