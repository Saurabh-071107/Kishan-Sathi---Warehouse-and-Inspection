import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Truck, CheckCircle2, Clock, AlertCircle, MapPin, Boxes,
  ShieldCheck, ArrowRight, PackageCheck, Zap, Navigation, XCircle, RefreshCw, AlertTriangle
} from 'lucide-react';
import {
  getDarkstoreWarehouseOrders,
  getAvailableWarehousesForRestock,
  placeDarkstoreWarehouseOrder,
  receiveDarkstoreWarehouseOrder
} from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function DarkstoreWarehouseOrders({ prefillCrop }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Restock Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardLoading, setWizardLoading] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(prefillCrop || 'Tomato');
  const [orderQty, setOrderQty] = useState('500');
  const [unitRate, setUnitRate] = useState('22');
  const [warehousesList, setWarehousesList] = useState([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [orderNotes, setOrderNotes] = useState('Urgent regional restock for daily consumer fulfillment.');
  const [actionSuccess, setActionSuccess] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await getDarkstoreWarehouseOrders();
      setOrders(res.data || []);
    } catch (err) {
      console.error('Error loading warehouse restock orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    if (prefillCrop) {
      setSelectedCrop(prefillCrop);
      setWizardOpen(true);
      fetchWarehouses(prefillCrop);
    }
  }, [prefillCrop]);

  const fetchWarehouses = async (cropName) => {
    setWizardLoading(true);
    try {
      const res = await getAvailableWarehousesForRestock(cropName);
      const list = res.data || [];
      setWarehousesList(list);
      if (list.length > 0 && !selectedWarehouseId) {
        setSelectedWarehouseId(list[0].warehouse_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWizardLoading(false);
    }
  };

  const handleOpenWizard = (crop = selectedCrop) => {
    setSelectedCrop(crop);
    setWizardOpen(true);
    fetchWarehouses(crop);
  };

  const handleCropChange = (crop) => {
    setSelectedCrop(crop);
    fetchWarehouses(crop);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedWarehouseId) {
      alert('Please select a supplier warehouse');
      return;
    }

    setWizardLoading(true);
    try {
      const payload = {
        warehouse_id: selectedWarehouseId,
        items: [
          {
            name: selectedCrop,
            qty: Number(orderQty),
            unit: 'KG',
            price: Number(unitRate),
          },
        ],
        notes: orderNotes,
      };

      await placeDarkstoreWarehouseOrder(payload);
      setActionSuccess('Restock order placed! Sent to Warehouse Manager for acceptance.');
      setWizardOpen(false);
      await loadOrders();
      setTimeout(() => setActionSuccess(''), 6000);
    } catch (err) {
      alert(err.message || 'Error placing warehouse order');
    } finally {
      setWizardLoading(false);
    }
  };

  const handleReceiveOrder = async (orderId) => {
    if (!confirm('Confirm produce delivery at Darkstore hub? This will update status to Delivered and increment your local inventory.')) {
      return;
    }

    setLoading(true);
    try {
      await receiveDarkstoreWarehouseOrder(orderId);
      setActionSuccess(`Consignment ${orderId} confirmed delivered! Darkstore inventory ledger updated.`);
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
      setTimeout(() => setActionSuccess(''), 6000);
    } catch (err) {
      alert(err.message || 'Error confirming delivery');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const itemsStr = Array.isArray(order.items) ? order.items.map((i) => i.name).join(' ') : '';
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.to_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.notes || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      itemsStr.toLowerCase().includes(searchQuery.toLowerCase());

    const status = (order.status || '').toLowerCase();
    const matchesStatus =
      statusFilter === 'All' ||
      status === statusFilter.toLowerCase() ||
      (statusFilter === 'pending' && status === 'pending') ||
      (statusFilter === 'in_progress' && ['accepted', 'in_progress', 'processing'].includes(status)) ||
      (statusFilter === 'dispatched' && status === 'dispatched') ||
      (statusFilter === 'completed' && ['completed', 'delivered'].includes(status)) ||
      (statusFilter === 'rejected' && ['rejected', 'cancelled'].includes(status));

    return matchesSearch && matchesStatus;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const inTransitCount = orders.filter((o) => o.status === 'dispatched' || o.status === 'in_progress' || o.status === 'accepted').length;
  const completedCount = orders.filter((o) => o.status === 'completed' || o.status === 'delivered').length;
  const rejectedCount = orders.filter((o) => o.status === 'rejected' || o.status === 'cancelled').length;

  const renderWorkflowStepIndicator = (status) => {
    const isPending = status === 'pending';
    const isAccepted = ['accepted', 'in_progress', 'processing'].includes(status);
    const isDispatched = status === 'dispatched';
    const isCompleted = ['completed', 'delivered'].includes(status);
    const isRejected = ['rejected', 'cancelled'].includes(status);

    if (isRejected) {
      return (
        <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#991b1b', fontSize: '13px', fontWeight: 600 }}>
          <XCircle size={18} color="#dc2626" /> Order Declined by Warehouse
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
          <span style={{ fontSize: '11px', fontWeight: 700, color: isDispatched ? '#0284c7' : '#0f172a' }}>3. In Transit</span>
          <p style={{ fontSize: '10px', color: '#64748b' }}>{isDispatched ? 'Truck Dispatched' : isCompleted ? 'Delivered' : 'Packing Bay'}</p>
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
      
      {/* Top Banner on Action */}
      {actionSuccess && (
        <div
          style={{
            padding: '14px 18px',
            background: '#dcfce7',
            color: '#15803d',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
            boxShadow: '0 2px 6px rgba(21, 128, 61, 0.1)',
          }}
        >
          <CheckCircle2 size={18} /> {actionSuccess}
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span className="kpi-title">Total Restock POs</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{orders.length}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#64748b' }}>Submitted to state warehouses</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Awaiting WH Decision</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{pendingCount}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#d97706' }}>Pending acceptance</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Active / In Transit</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{inTransitCount}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#0284c7' }}>Dispatched or loading</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Received & Closed</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{completedCount}</span>
          </div>
          <span className="kpi-subtext" style={{ color: '#16a34a' }}>Stock incremented</span>
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="content-card" style={{ marginBottom: 0 }}>
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Warehouse Restock Inbound Tracker</h2>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Replenishment workflow tracking from regional state agricultural warehouses
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
                placeholder="Search warehouse, crop, PO..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '200px', outline: 'none' }}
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
              <option value="pending">Awaiting Acceptance</option>
              <option value="in_progress">Accepted / Packing</option>
              <option value="dispatched">Dispatched (In Transit)</option>
              <option value="completed">Delivered & Received</option>
              <option value="rejected">Rejected by Warehouse</option>
            </select>

            <button
              className="btn-primary"
              onClick={() => handleOpenWizard()}
              style={{ padding: '7px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={15} /> New Restock Order
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>PO ID</th>
                <th>Supplier Warehouse</th>
                <th>Items & Total Qty</th>
                <th>PO Value (₹)</th>
                <th>Order Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Darkstore Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 8px auto' }} />
                    <p>Loading warehouse restock orders...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    No warehouse restock orders found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  const totalKg = items.reduce((s, i) => s + (Number(i.qty) || 0), 0);
                  const itemsDesc = items.map((i) => `${i.qty}${i.unit || 'kg'} ${i.name}`).join(', ');
                  const rawStatus = (order.status || 'pending').toLowerCase();
                  const isPending = rawStatus === 'pending';
                  const isAccepted = ['accepted', 'in_progress', 'processing'].includes(rawStatus);
                  const isDispatched = rawStatus === 'dispatched';
                  const isCompleted = ['completed', 'delivered'].includes(rawStatus);
                  const isRejected = ['rejected', 'cancelled'].includes(rawStatus);

                  let dateStr = 'Recent';
                  if (order.created_at) {
                    const raw = Number(order.created_at);
                    const ms = !isNaN(raw) && raw < 1e11 ? raw * 1000 : order.created_at;
                    const d = new Date(ms);
                    if (!isNaN(d.getTime())) {
                      dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                    }
                  }

                  let statusLabel = 'Pending Review';
                  let badgeType = 'pending';
                  if (isPending) {
                    statusLabel = 'Awaiting Acceptance';
                    badgeType = 'pending';
                  } else if (isAccepted) {
                    statusLabel = 'Accepted / Packing';
                    badgeType = 'in-progress';
                  } else if (isDispatched) {
                    statusLabel = 'Dispatched (In Transit)';
                    badgeType = 'in-progress';
                  } else if (isCompleted) {
                    statusLabel = 'Delivered & Stocked';
                    badgeType = 'completed';
                  } else if (isRejected) {
                    statusLabel = 'Rejected by Warehouse';
                    badgeType = 'cancelled';
                  }

                  return (
                    <tr key={order.id}>
                      <td className="code-font" style={{ fontWeight: 700 }}>{order.id}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{order.to_name}</span>
                          <span style={{ fontSize: '11px', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <Navigation size={11} /> Regional Network Supplier
                          </span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{totalKg.toLocaleString('en-IN')} KG</span>
                        <p style={{ fontSize: '11.5px', color: '#64748b', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {itemsDesc || order.notes}
                        </p>
                      </td>
                      <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{Number(order.total_amount).toLocaleString('en-IN')}</td>
                      <td style={{ color: '#64748b', fontSize: '12px' }}>{dateStr}</td>
                      <td>
                        <StatusBadge status={statusLabel} type={badgeType} />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {isDispatched ? (
                          <button
                            className="btn-primary"
                            style={{ padding: '5px 12px', fontSize: '12px', background: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            onClick={() => handleReceiveOrder(order.id)}
                            title="Confirm Truck Arrival & Ingest into Darkstore Stock"
                          >
                            <PackageCheck size={14} /> Confirm Delivery & Restock
                          </button>
                        ) : isRejected ? (
                          <button
                            className="btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '11.5px', color: '#dc2626', borderColor: '#fca5a5', background: '#fef2f2' }}
                            onClick={() => setSelectedOrder(order)}
                          >
                            View Rejection Reason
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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Rejection Tracker Modal */}
      {selectedOrder && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Restock PO Lifecycle - ${selectedOrder.id}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Step Visualizer */}
            {renderWorkflowStepIndicator(selectedOrder.status)}

            {/* Warehouse Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
              <div>
                <span style={{ fontSize: '11.5px', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Supplier Warehouse</span>
                <p style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedOrder.to_name}</p>
              </div>
              <StatusBadge status={selectedOrder.status} type={selectedOrder.status === 'completed' ? 'completed' : selectedOrder.status === 'rejected' ? 'cancelled' : 'in-progress'} />
            </div>

            {/* Rejection Alert Box */}
            {(selectedOrder.status === 'rejected' || selectedOrder.status === 'cancelled') && (
              <div style={{ padding: '14px 16px', background: '#fef2f2', border: '1.5px solid #fca5a5', borderRadius: '10px', color: '#991b1b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <XCircle size={18} color="#dc2626" />
                  <strong style={{ fontSize: '14px' }}>Reason for Rejection by Warehouse:</strong>
                </div>
                <p style={{ fontSize: '13px', margin: 0, paddingLeft: '26px' }}>
                  {selectedOrder.notes || 'Warehouse declined this replenishment order due to stock/operational constraints.'}
                </p>
                <div style={{ marginTop: '12px', paddingLeft: '26px' }}>
                  <button
                    className="btn-primary"
                    style={{ fontSize: '12px', padding: '6px 14px' }}
                    onClick={() => {
                      setSelectedOrder(null);
                      const crop = selectedOrder.items?.[0]?.name || 'Tomato';
                      handleOpenWizard(crop);
                    }}
                  >
                    Re-order from Alternative Warehouse ↗
                  </button>
                </div>
              </div>
            )}

            {/* In-transit / Dispatch details box */}
            {selectedOrder.status === 'dispatched' && (
              <div style={{ padding: '14px 16px', background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '10px', color: '#1e40af' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Truck size={18} color="#0284c7" />
                  <strong style={{ fontSize: '14px' }}>Consignment In Transit!</strong>
                </div>
                <p style={{ fontSize: '13px', margin: 0, paddingLeft: '26px' }}>
                  {selectedOrder.notes || 'Dispatched from regional warehouse. Awaiting darkstore hub gate arrival.'}
                </p>
                <div style={{ marginTop: '12px', paddingLeft: '26px' }}>
                  <button
                    className="btn-primary"
                    style={{ fontSize: '12px', padding: '6px 14px', background: '#16a34a' }}
                    onClick={() => handleReceiveOrder(selectedOrder.id)}
                  >
                    <PackageCheck size={14} /> Confirm Delivery & Ingest Stock
                  </button>
                </div>
              </div>
            )}

            {/* Line items list */}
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
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0f172a' }}>{item.name}</td>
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
                        Produce Replenishment Consignment
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {selectedOrder.notes && selectedOrder.status !== 'rejected' && selectedOrder.status !== 'dispatched' && (
              <div style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', fontSize: '12.5px', color: '#475569', border: '1px solid #f1f5f9' }}>
                <strong>Logistics Notes:</strong> {selectedOrder.notes}
              </div>
            )}

          </div>
        </Modal>
      )}

      {/* Smart Restock Wizard Modal with Nearest Priority Ranking */}
      {wizardOpen && (
        <Modal
          isOpen={wizardOpen}
          onClose={() => setWizardOpen(false)}
          title="Place Replenishment Order from Regional Warehouse"
          maxWidth="720px"
        >
          <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              Step 1 of Workflow: Submit replenishment request. Nearest regional warehouses are automatically ranked for lowest transit time and freshest dispatch.
            </p>

            {/* Produce Selection Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Select Produce Item
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => handleCropChange(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                    fontWeight: 600,
                  }}
                >
                  <option value="Tomato">Tomato</option>
                  <option value="Potato">Potato</option>
                  <option value="Onion">Onion</option>
                  <option value="Green Chilli">Green Chilli</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Rice">Rice</option>
                  <option value="Chana Dal">Chana Dal</option>
                  <option value="Toor Dal">Toor Dal</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Quantity Required (KG)
                </label>
                <input
                  type="number"
                  required
                  min="50"
                  step="50"
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Unit Rate (₹ / KG)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={unitRate}
                  onChange={(e) => setUnitRate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                  }}
                />
              </div>
            </div>

            {/* Smart Nearest-Warehouse Ranking List */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                  Available Supplier Warehouses (Sorted by Proximity Priority):
                </label>
                <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700, background: '#dcfce7', padding: '2px 8px', borderRadius: '10px' }}>
                  <Zap size={11} /> Smart Routing Active
                </span>
              </div>

              {wizardLoading ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Checking warehouse stocks & distances...</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
                  {warehousesList.map((wh) => {
                    const isSelected = selectedWarehouseId === wh.warehouse_id;
                    const stockObj = wh.availableStock?.find((s) => s.product_name.toLowerCase().includes(selectedCrop.toLowerCase())) || wh.availableStock?.[0];
                    const availKg = stockObj ? (stockObj.available_kg || Math.round((stockObj.available_mt || 0) * 1000)) : 0;

                    return (
                      <div
                        key={wh.warehouse_id}
                        onClick={() => setSelectedWarehouseId(wh.warehouse_id)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: isSelected ? '2px solid #16a34a' : '1px solid var(--border-light)',
                          background: isSelected ? '#f0fdf4' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <input
                            type="radio"
                            name="wh_selection"
                            checked={isSelected}
                            onChange={() => setSelectedWarehouseId(wh.warehouse_id)}
                            style={{ accentColor: '#16a34a', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>
                                {wh.warehouse_name}
                              </span>
                              {wh.isNearest && (
                                <span style={{ fontSize: '10.5px', background: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                                  NEAREST
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>
                              {wh.district}, {wh.state} ({wh.distanceEst} away • Lead Time: {wh.leadTime})
                            </span>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Stock Available:</span>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: availKg > 0 ? '#16a34a' : '#ea580c' }}>
                            {availKg > 0 ? `${availKg.toLocaleString('en-IN')} KG` : 'Buffer Sourcing'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Delivery & Gate Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: '#f8fafc', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setWizardOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                style={{ flex: 1, background: '#16a34a' }}
                disabled={wizardLoading}
              >
                Submit Restock Request to Warehouse ↗
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
