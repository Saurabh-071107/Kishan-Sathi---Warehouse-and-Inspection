import React, { useState } from 'react';

import StatusBadge from '../components/StatusBadge';
import {
  Calendar,
  CheckCircle2,
  Send,
  ShieldCheck,
  ArrowRight,
  Clock,
  Sparkles,
  Search,
} from 'lucide-react';
import Modal from '../components/Modal';

import { getAllProduceForWarehouse, updateProduce } from '../services/api';

const initialKpis = { pending: 0, todayUploads: 0, verified: 0, rejected: 0 };

export default function ProduceVerifications({ onNavigateToInspection }) {
  const [activeTab, setActiveTab] = useState('Pending');
  const [records, setRecords] = useState([]);
  const [kpis, setKpis] = useState(initialKpis);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scheduleModalItem, setScheduleModalItem] = useState(null);
  const [scheduledSuccessToast, setScheduledSuccessToast] = useState(null);

  const [inspectorName, setInspectorName] = useState('Rajesh Kumar');
  const [inspectionDate, setInspectionDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [inspectionTime, setInspectionTime] = useState('10:30 AM');
  const [sendSms, setSendSms] = useState(true);

  React.useEffect(() => {
    getAllProduceForWarehouse()
      .then(response => {
        const items = response.data || [];
        const formattedRecords = items.map(d => {
          let statusStr = 'Pending';
          let badgeType = 'pending';
          
          if (d.status === 'pending_inspection') { statusStr = 'Pending'; badgeType = 'pending'; }
          else if (d.status === 'in_progress' || d.status === 'scheduled') { statusStr = 'Scheduled'; badgeType = 'in-progress'; }
          else if (d.status === 'verified' || d.status === 'inspected' || d.status === 'approved') { statusStr = 'Verified'; badgeType = 'verified'; }
          else if (d.status === 'rejected') { statusStr = 'Rejected'; badgeType = 'rejected'; }
          else { statusStr = 'Completed'; badgeType = 'verified'; }

          return {
            id: d.id.split('-')[0].toUpperCase(),
            originalId: d.id,
            farmerName: d.farmer_name,
            produce: d.product_name,
            quantity: d.quantity_kg,
            uploadDate: new Date(d.created_at * 1000).toLocaleDateString(),
            status: statusStr,
            badgeType: badgeType,
            scheduledInfo: d.scheduled_visit ? {
              date: d.scheduled_visit,
              time: '',
              inspector: d.inspector_name || 'Rajesh Kumar',
            } : null,
          };
        });
        
        setRecords(formattedRecords);
        
        setKpis({
          pending: formattedRecords.filter(r => r.status === 'Pending').length,
          todayUploads: formattedRecords.length,
          verified: formattedRecords.filter(r => r.status === 'Verified').length,
          rejected: formattedRecords.filter(r => r.status === 'Rejected').length
        });
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to load produce verifications', err);
        setIsLoading(false);
      });
  }, []);

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      (rec?.id || '').toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rec?.farmerName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rec?.produce || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'Pending') return matchesSearch && rec.status === 'Pending';
    if (activeTab === 'Scheduled') return matchesSearch && rec.status === 'Scheduled';
    if (activeTab === 'Completed') return matchesSearch && (rec.status === 'Verified' || rec.status === 'Completed');
    return matchesSearch;
  });

  const handleOpenScheduleModal = (item) => {
    setScheduleModalItem(item);
  };

  const handleSendScheduleToFarmer = async (e, startInspectionDirectly = false) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!scheduleModalItem) return;

    const scheduledInfo = {
      date: inspectionDate,
      time: inspectionTime,
      inspector: inspectorName,
      smsSent: sendSms,
    };

    if (scheduleModalItem.originalId) {
      try {
        await updateProduce(scheduleModalItem.originalId, {
          status: 'scheduled',
          scheduled_visit: `${inspectionDate} at ${inspectionTime}`,
          inspector_name: inspectorName,
        });
      } catch (err) {
        console.error('Failed to update schedule in backend:', err);
      }
    }

    const updatedItem = {
      ...scheduleModalItem,
      status: 'Scheduled',
      badgeType: 'in-progress',
      actionText: 'AI Inspect',
      scheduledInfo,
    };

    setRecords((prev) =>
      prev.map((r) => (r.id === scheduleModalItem.id ? updatedItem : r))
    );

    const scheduledItemName = scheduleModalItem.farmerName;
    setScheduleModalItem(null);

    if (startInspectionDirectly && onNavigateToInspection) {
      onNavigateToInspection(updatedItem);
    } else {
      setScheduledSuccessToast(
        `Inspection scheduled for Farmer ${scheduledItemName} on ${inspectionDate} (${inspectionTime}) by ${inspectorName}. SMS notification sent.`
      );
      setTimeout(() => setScheduledSuccessToast(null), 6000);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Pending Scheduling</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{records.filter(r => r.status === 'Pending').length}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Scheduled for AI QC</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{records.filter(r => r.status === 'Scheduled').length}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Verified & Approved</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{kpis.verified}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Total Batches</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{records.length}</span>
          </div>
        </div>
      </div>

      {isLoading && <div style={{ padding: '20px', textAlign: 'center' }}>Loading produce data...</div>}

      {scheduledSuccessToast && (
        <div
          style={{
            padding: '14px 18px',
            background: '#dcfce7',
            color: '#15803d',
            borderRadius: '10px',
            border: '1px solid #bbf7d0',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
            boxShadow: 'var(--shadow-sm)',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <CheckCircle2 size={18} />
          <span>{scheduledSuccessToast}</span>
        </div>
      )}

      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div className="tab-nav-bar" style={{ margin: 0 }}>
            <button
              className={`tab-btn ${activeTab === 'Pending' ? 'active' : ''}`}
              onClick={() => setActiveTab('Pending')}
            >
              1. Pending Schedule ({records.filter(r => r.status === 'Pending').length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'Scheduled' ? 'active' : ''}`}
              onClick={() => setActiveTab('Scheduled')}
            >
              2. Ready for AI Inspection ({records.filter(r => r.status === 'Scheduled').length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'Completed' ? 'active' : ''}`}
              onClick={() => setActiveTab('Completed')}
            >
              3. Completed / Verified ({records.filter(r => r.status === 'Verified' || r.status === 'Completed').length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'All' ? 'active' : ''}`}
              onClick={() => setActiveTab('All')}
            >
              All Batches ({records.length})
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
            <Search size={15} color="#64748b" />
            <input
              type="text"
              placeholder="Search farmer or crop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '13px',
                width: '180px',
              }}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Upload ID</th>
                <th>Farmer Name</th>
                <th>Produce</th>
                <th>Quantity (KG)</th>
                <th>Upload Date</th>
                <th>Status</th>
                <th>AI QC Grading</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    No records found in this category.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((row) => (
                  <tr key={row.id}>
                    <td className="code-font">{row.id}</td>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.farmerName}</td>
                    <td style={{ color: '#334155' }}>{row.produce}</td>
                    <td style={{ fontWeight: 600 }}>{row.quantity}</td>
                    <td style={{ color: '#64748b' }}>{row.uploadDate}</td>
                    <td>
                      <div>
                        <StatusBadge status={row.status} type={row.badgeType} />
                        {row.status === 'Scheduled' && row.scheduledInfo?.date && (
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                            📅 {row.scheduledInfo.date}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {row.status === 'Verified' || row.status === 'Completed' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: '#16a34a',
                            background: '#dcfce7',
                            padding: '3px 8px',
                            borderRadius: '12px',
                          }}
                        >
                          <ShieldCheck size={12} /> Grade A (Verified)
                        </span>
                      ) : row.status === 'Scheduled' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: '#0284c7',
                            background: '#e0f2fe',
                            padding: '3px 8px',
                            borderRadius: '12px',
                          }}
                        >
                          <Sparkles size={12} /> Ready for AI QC
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            color: '#d97706',
                            background: '#fef3c7',
                            padding: '3px 8px',
                            borderRadius: '12px',
                          }}
                        >
                          <Clock size={12} /> Pending Schedule
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', alignItems: 'center' }}>
                        {row.status === 'Pending' && (
                          <button
                            className="action-btn-schedule"
                            onClick={() => handleOpenScheduleModal(row)}
                            title="Step 1: Schedule inspection date & assign inspector"
                          >
                            <Calendar size={13} /> Schedule
                          </button>
                        )}

                        {row.status === 'Scheduled' && (
                          <button
                            className="btn-primary"
                            onClick={() => onNavigateToInspection(row)}
                            style={{
                              padding: '6px 12px',
                              fontSize: '12px',
                              borderRadius: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                            title="Step 2: Proceed to AI Quality Inspection"
                          >
                            <ShieldCheck size={13} /> AI Inspect <ArrowRight size={12} />
                          </button>
                        )}

                        {(row.status === 'Verified' || row.status === 'Completed') && (
                          <button
                            className="btn-secondary"
                            onClick={() => onNavigateToInspection(row)}
                            style={{
                              padding: '5px 10px',
                              fontSize: '11.5px',
                              borderRadius: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                            title="View AI quality report & grading certificate"
                          >
                            <CheckCircle2 size={13} color="#16a34a" /> View Report
                          </button>
                        )}

                        {row.status === 'Rejected' && (
                          <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>
                            Rejected
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer-actions">
          <button className="btn-view-all" onClick={() => setActiveTab('All')}>
            View All Batches
          </button>
        </div>
      </div>

      {scheduleModalItem && (
        <Modal
          isOpen={!!scheduleModalItem}
          onClose={() => setScheduleModalItem(null)}
          title="Step 1: Schedule Inspection Visit & Notify Farmer"
          maxWidth="560px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>FARMER BATCH DETAILS</span>
                <span className="code-font">{scheduleModalItem.id}</span>
              </div>
              <p style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{scheduleModalItem.farmerName}</p>
              <p style={{ fontSize: '13px', color: '#334155', marginTop: '2px' }}>
                Produce: <strong>{scheduleModalItem.produce}</strong> | Quantity: <strong>{scheduleModalItem.quantity} KG</strong>
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Inspection Date
                </label>
                <input
                  type="date"
                  required
                  value={inspectionDate}
                  onChange={(e) => setInspectionDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#ffffff',
                    fontSize: '13.5px',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Inspection Time Slot
                </label>
                <select
                  value={inspectionTime}
                  onChange={(e) => setInspectionTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-light)',
                    background: '#ffffff',
                    fontSize: '13.5px',
                  }}
                >
                  <option value="09:00 AM - 10:30 AM">09:00 AM - 10:30 AM (Morning Slot 1)</option>
                  <option value="10:30 AM - 12:00 PM">10:30 AM - 12:00 PM (Morning Slot 2)</option>
                  <option value="02:00 PM - 03:30 PM">02:00 PM - 03:30 PM (Afternoon Slot 1)</option>
                  <option value="04:00 PM - 05:30 PM">04:00 PM - 05:30 PM (Evening Slot)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Assign Quality Inspector
              </label>
              <select
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1.5px solid var(--border-light)',
                  background: '#ffffff',
                  fontSize: '13.5px',
                }}
              >
                <option value="Rajesh Kumar">Rajesh Kumar (Senior Agricultural Inspector - Batch QA)</option>
                <option value="Anil Verma">Anil Verma (Quality Assessor & Grader)</option>
                <option value="Sunita Rao">Sunita Rao (Certified Food Safety Officer)</option>
              </select>
            </div>

            <div style={{ background: '#f0faf4', padding: '12px 16px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <input
                  type="checkbox"
                  id="smsCheck"
                  checked={sendSms}
                  onChange={(e) => setSendSms(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#164327' }}
                />
                <label htmlFor="smsCheck" style={{ fontSize: '13px', fontWeight: 700, color: '#164327', cursor: 'pointer' }}>
                  Send Automated SMS / WhatsApp to Farmer
                </label>
              </div>
              <p style={{ fontSize: '12px', color: '#15803d', lineHeight: 1.4 }}>
                Farmer will receive: <em>"Dear {scheduleModalItem.farmerName}, your produce inspection for {scheduleModalItem.produce} ({scheduleModalItem.quantity} KG) has been scheduled on {inspectionDate} at {inspectionTime} by Inspector {inspectorName}."</em>
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" onClick={() => setScheduleModalItem(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={(e) => handleSendScheduleToFarmer(e, false)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Send size={14} /> Send Schedule & Save
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={(e) => handleSendScheduleToFarmer(e, true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <ShieldCheck size={14} /> Schedule & Start AI Inspect <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
