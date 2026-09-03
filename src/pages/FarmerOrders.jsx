import React, { useState, useEffect } from 'react';
import { getBroadcasts, publishBroadcastRequirement, completeBroadcastPickup } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { Plus, Search, CheckCircle2, Truck, Radio, Check, FileCheck, Phone, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';

const QUALITY_PRICE_SLOTS = {
  pulse: {
    'Grade A+': { min: 58.00, max: 64.00, def: 60.00, label: 'Premium Export (Moisture < 9%)' },
    'Grade A': { min: 54.00, max: 57.50, def: 56.00, label: 'Standard Mandi Grade A (Moisture 9-11%)' },
    'Grade B': { min: 48.00, max: 53.50, def: 50.00, label: 'Commercial FAQ (Moisture 11-13%)' },
  },
  wheat: {
    'Grade A+': { min: 28.50, max: 31.00, def: 29.50, label: 'Sharbati Bold (Moisture < 10%)' },
    'Grade A': { min: 26.50, max: 28.00, def: 27.50, label: 'Standard Good Lot (Moisture 10-12%)' },
    'Grade B': { min: 24.00, max: 26.00, def: 25.00, label: 'FAQ Lot (Moisture 12-14%)' },
  },
  mustard: {
    'Grade A+': { min: 58.00, max: 62.00, def: 59.50, label: 'High Oil Content > 42%' },
    'Grade A': { min: 54.00, max: 57.50, def: 56.00, label: 'Standard Mandi Grade A (Oil 40-42%)' },
    'Grade B': { min: 50.00, max: 53.50, def: 52.00, label: 'Commercial FAQ' },
  },
  rice: {
    'Grade A+': { min: 36.00, max: 44.00, def: 38.50, label: 'Basmati Premium Aromatic' },
    'Grade A': { min: 27.50, max: 31.00, def: 28.50, label: 'Standard Non-Basmati Grade A' },
    'Grade B': { min: 22.50, max: 26.50, def: 24.00, label: 'Common FAQ' },
  },
  tomatoes: {
    'Grade A+': { min: 22.00, max: 26.00, def: 24.00, label: 'Firm Table Hybrid' },
    'Grade A': { min: 18.00, max: 22.00, def: 20.00, label: 'Standard Red Table' },
    'Grade B': { min: 13.00, max: 17.50, def: 15.00, label: 'Local Processing' },
  },
  potatoes: {
    'Grade A+': { min: 19.00, max: 23.00, def: 21.00, label: 'Table Size 45mm+' },
    'Grade A': { min: 16.00, max: 19.00, def: 18.00, label: 'Standard Table' },
    'Grade B': { min: 12.00, max: 15.50, def: 14.00, label: 'Medium 30-45mm' },
  },
};

export default function FarmerOrders() {
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBroadcast, setSelectedBroadcast] = useState(null);
  const [publishModal, setPublishModal] = useState(false);
  const [pickupModal, setPickupModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Form states for publishing requirement
  const [cropName, setCropName] = useState('pulse');
  const [category, setCategory] = useState('Pulses & Lentils');
  const [quantity, setQuantity] = useState('10000');
  const [unitType, setUnitType] = useState('KG'); // KG or MT or Qtl
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [pricePerKg, setPricePerKg] = useState('56.00');
  const [targetDistrict, setTargetDistrict] = useState('Jaipur');
  const [notes, setNotes] = useState('Urgent Procurement: 100% Escrow Funded. Direct Farm Gate Vehicle Arranged.');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getBroadcasts();
      const data = res.data || [];
      setBroadcasts(data);
    } catch (err) {
      console.error('Error fetching broadcasts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handlePublishRequirement = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      let qtyInKg = parseFloat(quantity) || 0;
      if (unitType === 'MT') qtyInKg *= 1000;
      if (unitType === 'Quintal') qtyInKg *= 100;

      const payload = {
        crop_name: cropName.trim().toLowerCase(),
        category,
        required_quantity_kg: qtyInKg,
        price_per_kg: parseFloat(pricePerKg) || 0,
        district: targetDistrict,
        quality_grade: qualityGrade,
        notes,
      };

      const res = await publishBroadcastRequirement(payload);
      if (res.success) {
        showToast(`🎉 Broadcast Published! All farmers in ${targetDistrict} have been notified.`);
        setPublishModal(false);
        loadData();
      }
    } catch (err) {
      alert(err.message || 'Failed to broadcast procurement requirement');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompletePickup = async (broadcast) => {
    setActionLoading(true);
    try {
      const res = await completeBroadcastPickup(broadcast.id);
      if (res.success) {
        showToast(`✅ Gate Entry Confirmed! ₹ ${Number(broadcast.total_payout).toLocaleString('en-IN')} DBT Payout credited to ${broadcast.accepted_by_farmer_name || 'Farmer'}.`);
        setPickupModal(false);
        setSelectedBroadcast(null);
        loadData();
      }
    } catch (err) {
      alert(err.message || 'Failed to complete pickup');
    } finally {
      setActionLoading(false);
    }
  };

  // KPIs
  const totalCount = broadcasts.length;
  const openCount = broadcasts.filter(b => b.status === 'open').length;
  const acceptedCount = broadcasts.filter(b => b.status === 'accepted').length;
  const completedCount = broadcasts.filter(b => b.status === 'completed').length;

  const filteredBroadcasts = broadcasts.filter(b => {
    if (activeTab === 'open' && b.status !== 'open') return false;
    if (activeTab === 'accepted' && b.status !== 'accepted') return false;
    if (activeTab === 'completed' && b.status !== 'completed') return false;

    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (b.id || '').toLowerCase().includes(q) ||
      (b.crop_name || '').toLowerCase().includes(q) ||
      (b.district || '').toLowerCase().includes(q) ||
      (b.accepted_by_farmer_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      {/* Toast Notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#0f172a',
          color: '#fff',
          padding: '14px 22px',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '14px',
          fontWeight: 600,
          border: '1px solid #334155',
        }}>
          {toastMsg}
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Total Demands</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{totalCount}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <span className="kpi-title">Open Broadcasts</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{openCount}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <span className="kpi-title">Accepted (Pickup Ready)</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{acceptedCount}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #10b981' }}>
          <span className="kpi-title">Completed & DBT Settled</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{completedCount}</span>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="content-card">
        <div className="card-header-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div>
              <h2 className="card-title" style={{ margin: 0 }}>Procurement Demands & POs</h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Broadcast demand to regional farmers &bull; Track acceptance &bull; Release DBT upon pickup
              </span>
            </div>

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
                placeholder="Search crops, farmers, districts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: '13px', width: '200px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              className="btn-secondary"
              onClick={loadData}
              style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
            </button>

            <button
              className="btn-primary"
              onClick={() => setPublishModal(true)}
              style={{
                padding: '9px 18px',
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                color: '#fff',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Radio size={16} /> Publish Procurement Requirement
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
          {[
            { id: 'all', label: `All Demands (${totalCount})` },
            { id: 'open', label: `Open Broadcasts (${openCount})` },
            { id: 'accepted', label: `In Process / Accepted (${acceptedCount})` },
            { id: 'completed', label: `DBT Settled (${completedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                border: activeTab === tab.id ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                background: activeTab === tab.id ? '#f0fdf4' : '#fff',
                color: activeTab === tab.id ? '#15803d' : '#64748b',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table / Results */}
        <div className="table-responsive" style={{ marginTop: '12px' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Demand ID</th>
                <th>Crop & Grade</th>
                <th>Target District</th>
                <th>Quantity Required</th>
                <th>Offered Rate</th>
                <th>Total Payout</th>
                <th>Status / Accepted By</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBroadcasts.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    No procurement demands found matching this criteria.
                  </td>
                </tr>
              ) : (
                filteredBroadcasts.map((b) => {
                  const isAccepted = b.status === 'accepted';
                  const isCompleted = b.status === 'completed';
                  const qtyDisplay = b.required_quantity_kg >= 1000
                    ? `${(b.required_quantity_kg / 1000).toFixed(0)} MT (${b.required_quantity_kg} KG)`
                    : `${b.required_quantity_kg} KG`;

                  return (
                    <tr key={b.id}>
                      <td className="code-font" style={{ fontWeight: 700 }}>{b.id}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, textTransform: 'capitalize', color: '#0f172a' }}>{b.crop_name}</span>
                          <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600 }}>{b.quality_grade} &bull; {b.category}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569', fontSize: '13px' }}>
                          <MapPin size={13} color="#94a3b8" /> {b.district}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{qtyDisplay}</td>
                      <td style={{ color: '#0f172a', fontWeight: 600 }}>₹ {b.price_per_kg} / kg</td>
                      <td style={{ fontWeight: 700, color: '#15803d' }}>
                        ₹ {Number(b.total_payout).toLocaleString('en-IN')}
                      </td>
                      <td>
                        {isCompleted ? (
                          <div>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: '#dcfce7',
                              color: '#15803d',
                              fontSize: '11.5px',
                              fontWeight: 700,
                            }}>
                              <FileCheck size={12} /> DBT Settled
                            </span>
                            {b.enwr_receipt && (
                              <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px', fontFamily: 'monospace' }}>
                                {b.enwr_receipt}
                              </div>
                            )}
                          </div>
                        ) : isAccepted ? (
                          <div>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: '#dbeafe',
                              color: '#1d4ed8',
                              fontSize: '11.5px',
                              fontWeight: 700,
                            }}>
                              <CheckCircle2 size={12} /> Accepted by Farmer
                            </span>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
                              {b.accepted_by_farmer_name || 'Ramesh Farmer'}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>
                              {b.accepted_by_farmer_phone || '+91 98765 43210'}
                            </div>
                          </div>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: '#fef3c7',
                            color: '#b45309',
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}>
                            <Radio size={12} /> Open to Regional Farmers
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {isAccepted ? (
                          <button
                            onClick={() => {
                              setSelectedBroadcast(b);
                              setPickupModal(true);
                            }}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '6px',
                              background: '#16a34a',
                              color: '#fff',
                              fontSize: '12px',
                              fontWeight: 600,
                              border: 'none',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            <Truck size={14} /> Confirm Pickup & DBT
                          </button>
                        ) : (
                          <button
                            className="action-btn-link"
                            onClick={() => setSelectedBroadcast(b)}
                          >
                            View Details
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

      {/* Modal: Publish Procurement Requirement */}
      {publishModal && (
        <Modal
          isOpen={publishModal}
          onClose={() => setPublishModal(false)}
          title="Publish Crop Procurement Requirement (Regional Broadcast)"
          scrollable
        >
          <form onSubmit={handlePublishRequirement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', fontSize: '12.5px', color: '#166534' }}>
              📢 <strong>Broadcast Policy:</strong> When you publish this requirement, all registered farmers in the specified district with verified produce will see this order in their mobile app and can accept to fulfill it.
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Crop / Produce Name
                </label>
                <select
                  value={cropName}
                  onChange={(e) => {
                    const c = e.target.value;
                    setCropName(c);
                    if (['pulse', 'chana dal', 'toor dal', 'moong'].includes(c)) setCategory('Pulses & Lentils');
                    else if (['mustard', 'soybean', 'groundnut'].includes(c)) setCategory('Oilseeds');
                    else if (['tomato', 'potato', 'onion'].includes(c)) setCategory('Vegetables');
                    else setCategory('Grains');
                  }}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="pulse">Pulse / Dal (Chana / Moong / Urad)</option>
                  <option value="wheat">Wheat (Sharbati / Lokwan)</option>
                  <option value="rice">Rice (Basmati / Common)</option>
                  <option value="mustard">Mustard Seed (Sarson)</option>
                  <option value="soybean">Soybean (Yellow)</option>
                  <option value="tomatoes">Tomato (Hybrid)</option>
                  <option value="potatoes">Potato (Jyoti / Pukhraj)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Target District (Area)
                </label>
                <select
                  value={targetDistrict}
                  onChange={(e) => setTargetDistrict(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="Jaipur">Jaipur (Regional Hub)</option>
                  <option value="Jodhpur">Jodhpur</option>
                  <option value="Kota">Kota</option>
                  <option value="Ajmer">Ajmer</option>
                  <option value="Udaipur">Udaipur</option>
                  <option value="All Rajasthan">All Rajasthan (State-wide)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Quantity Required
                </label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="10000"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Unit
                </label>
                <select
                  value={unitType}
                  onChange={(e) => setUnitType(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="KG">KG</option>
                  <option value="MT">MT (Metric Ton)</option>
                  <option value="Quintal">Quintal (100 kg)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Quality Grade Required
                </label>
                <select
                  value={qualityGrade}
                  onChange={(e) => {
                    const g = e.target.value;
                    setQualityGrade(g);
                    const k = cropName.includes('pulse') ? 'pulse' : cropName.includes('mustard') ? 'mustard' : cropName.includes('rice') ? 'rice' : 'wheat';
                    if (QUALITY_PRICE_SLOTS[k] && QUALITY_PRICE_SLOTS[k][g]) {
                      setPricePerKg(QUALITY_PRICE_SLOTS[k][g].def.toFixed(2));
                    }
                  }}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="Grade A+">Grade A+ (Premium / Export Quality)</option>
                  <option value="Grade A">Grade A (Quality Verified Mandi Lot)</option>
                  <option value="Grade B">Grade B (Fair Average Quality - FAQ)</option>
                </select>
              </div>
            </div>

            {/* Quality Standard Price Slot Benchmark Card */}
            {(() => {
              const k = cropName.includes('pulse') ? 'pulse' : cropName.includes('mustard') ? 'mustard' : cropName.includes('rice') ? 'rice' : cropName.includes('tomato') ? 'tomatoes' : cropName.includes('potato') ? 'potatoes' : 'wheat';
              const slot = (QUALITY_PRICE_SLOTS[k] && QUALITY_PRICE_SLOTS[k][qualityGrade]) || { min: 25, max: 30, def: 27.5, label: 'Standard' };
              const currentP = slot.def;

              let q = parseFloat(quantity) || 0;
              if (unitType === 'MT') q *= 1000;
              if (unitType === 'Quintal') q *= 100;
              const totalEst = q * currentP;

              return (
                <div style={{
                  background: '#f0fdf4',
                  border: '1.5px solid #86efac',
                  borderRadius: '10px',
                  padding: '14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#166534' }}>
                        ⚖️ APMC Certified Quality Rate ({qualityGrade}):
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#15803d' }}>
                        ₹ {currentP.toFixed(2)} / KG (₹ {(currentP * 100).toFixed(0)} / Qtl)
                      </span>
                    </div>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: '#dcfce7',
                      color: '#15803d',
                    }}>
                      🔒 APMC Standard Locked
                    </span>
                  </div>

                  <div style={{ fontSize: '11.5px', color: '#475569', marginBottom: '8px' }}>
                    Quality Parameters: <em>{slot.label}</em> (Authorized Band: ₹ {slot.min.toFixed(2)} - ₹ {slot.max.toFixed(2)} / kg)
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: '#fff',
                    borderRadius: '8px',
                    border: '1px solid #bbf7d0',
                  }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
                      Certified Guaranteed Farmer DBT Payout:
                    </span>
                    <span style={{ fontSize: '16px', fontWeight: 800, color: '#15803d' }}>
                      ₹ {totalEst.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                Procurement Terms / Pickup Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setPublishModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={actionLoading}
                style={{ background: '#16a34a', borderColor: '#16a34a' }}
              >
                {actionLoading ? 'Broadcasting...' : '📢 Broadcast Requirement to Farmers'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal: Confirm Pickup & Release DBT */}
      {pickupModal && selectedBroadcast && (
        <Modal
          isOpen={pickupModal}
          onClose={() => setPickupModal(false)}
          title={`Confirm Farm-Gate Pickup & Release DBT Payout`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#166534', marginBottom: '4px' }}>
                🎉 Direct Benefit Transfer (DBT) Escrow Release
              </div>
              <div style={{ fontSize: '12.5px', color: '#15803d' }}>
                Confirming pickup certifies physical produce gate-in. The full payment of <strong>₹ {Number(selectedBroadcast.total_payout).toLocaleString('en-IN')}</strong> will be immediately credited to the farmer's registered bank account and an e-NWR receipt generated.
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Fulfilling Farmer</span>
                <p style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '3px 0 0' }}>
                  {selectedBroadcast.accepted_by_farmer_name || 'Ramesh Farmer'}
                </p>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {selectedBroadcast.accepted_by_farmer_phone || '+91 98765 43210'}
                </span>
              </div>

              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Produce & Grade</span>
                <p style={{ fontSize: '15px', fontWeight: 700, textTransform: 'capitalize', color: '#0f172a', margin: '3px 0 0' }}>
                  {selectedBroadcast.crop_name}
                </p>
                <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                  {selectedBroadcast.quality_grade} &bull; {selectedBroadcast.required_quantity_kg} KG
                </span>
              </div>
            </div>

            <div style={{
              padding: '14px',
              background: '#ecfdf5',
              border: '1.5px solid #a7f3d0',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <span style={{ fontSize: '12px', color: '#065f46' }}>Total DBT Settlement Amount</span>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#047857' }}>
                  ₹ {Number(selectedBroadcast.total_payout).toLocaleString('en-IN')}
                </div>
              </div>
              <span style={{
                background: '#059669',
                color: '#fff',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700,
              }}>
                100% Escrow Funded
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                className="btn-secondary"
                onClick={() => setPickupModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => handleCompletePickup(selectedBroadcast)}
                disabled={actionLoading}
                style={{
                  background: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 700,
                }}
              >
                <Check size={16} /> {actionLoading ? 'Processing Settlement...' : 'Confirm Gate Entry & Release DBT'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: View Details */}
      {selectedBroadcast && !pickupModal && (
        <Modal
          isOpen={!!selectedBroadcast}
          onClose={() => setSelectedBroadcast(null)}
          title={`Procurement Requirement - ${selectedBroadcast.id}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '14px', borderRadius: '10px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Crop Item</span>
                <p style={{ fontSize: '18px', fontWeight: 700, textTransform: 'capitalize', color: '#0f172a', margin: 0 }}>
                  {selectedBroadcast.crop_name}
                </p>
              </div>
              <span style={{
                padding: '4px 10px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '12px',
                background: selectedBroadcast.status === 'completed' ? '#dcfce7' : selectedBroadcast.status === 'accepted' ? '#dbeafe' : '#fef3c7',
                color: selectedBroadcast.status === 'completed' ? '#15803d' : selectedBroadcast.status === 'accepted' ? '#1d4ed8' : '#b45309',
              }}>
                {selectedBroadcast.status.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Quantity Required</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedBroadcast.required_quantity_kg} KG</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Offered Rate</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>₹ {selectedBroadcast.price_per_kg} / kg</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Target District</span>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedBroadcast.district}</p>
              </div>
              <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Total Value</span>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#16a34a' }}>
                  ₹ {Number(selectedBroadcast.total_payout).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {selectedBroadcast.accepted_by_farmer_name && (
              <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                <span style={{ fontSize: '11.5px', color: '#1d4ed8', fontWeight: 600 }}>Accepted Farmer</span>
                <p style={{ fontSize: '15px', fontWeight: 700, color: '#1e3a8a', margin: '2px 0' }}>
                  {selectedBroadcast.accepted_by_farmer_name}
                </p>
                <p style={{ fontSize: '12.5px', color: '#3b82f6', margin: 0 }}>
                  Phone: {selectedBroadcast.accepted_by_farmer_phone || '+91 98765 43210'}
                </p>
              </div>
            )}

            {selectedBroadcast.enwr_receipt && (
              <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 600 }}>Electronic Negotiable Warehouse Receipt</span>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#14532d', margin: '2px 0', fontFamily: 'monospace' }}>
                  {selectedBroadcast.enwr_receipt}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setSelectedBroadcast(null)}>
                Close
              </button>
              {selectedBroadcast.status === 'accepted' && (
                <button
                  className="btn-primary"
                  onClick={() => setPickupModal(true)}
                  style={{ background: '#16a34a', borderColor: '#16a34a' }}
                >
                  <Truck size={15} /> Confirm Pickup & DBT
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
