import React, { useState } from 'react';

import StatusBadge from '../components/StatusBadge';
import {
  Calendar,
  CheckCircle2,
  Send,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import Modal from '../components/Modal';

import { getAllProduceForWarehouse, updateProduce } from '../services/api';

const initialKpis = { pending: 0, todayUploads: 0, verified: 0, rejected: 0 };

export default function ProduceVerifications({ onNavigateToInspection }) {
  const [activeTab, setActiveTab] = useState('Pending');
  const [records, setRecords] = useState([]);
  const [kpis, setKpis] = useState(initialKpis);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery] = useState('');
  const [scheduleModalItem, setScheduleModalItem] = useState(null);
  const [scheduledSuccessToast, setScheduledSuccessToast] = useState(null);

  const [inspectorName, setInspectorName] = useState('Rajesh Kumar');
  const [inspectionDate, setInspectionDate] = useState('2026-09-03');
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

    if (activeTab === 'Pending') return matchesSearch && (rec.status === 'Pending' || rec.status === 'Scheduled');
    if (activeTab === 'In Progress') return matchesSearch && rec.status === 'In Progress';
    if (activeTab === 'Completed') return matchesSearch && (rec.status === 'Verified' || rec.status === 'Completed');
    return matchesSearch;
  });

  const handleOpenScheduleModal = (item) => {
    setScheduleModalItem(item);
  };

  const handleSendScheduleToFarmer = async (e) => {
    e.preventDefault();
    if (scheduleModalItem) {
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

      setRecords((prev) =>
        prev.map((r) =>
          r.id === scheduleModalItem.id
            ? {
                ...r,
                status: 'Scheduled',
                badgeType: 'in-progress',
                actionText: 'Start Inspection',
                scheduledInfo,
              }
            : r
        )
      );

      const scheduledItemName = scheduleModalItem.farmerName;
      setScheduleModalItem(null);
      setScheduledSuccessToast(
        `Inspection schedule sent to Farmer ${scheduledItemName} for ${inspectionDate} at ${inspectionTime} via SMS.`
      );
      setTimeout(() => setScheduledSuccessToast(null), 5000);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-title">Pending Verifications</span>
          <div className="kpi-value-row">
            <span className="kpi-value orange">{kpis.pending}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Today's Uploads</span>
          <div className="kpi-value-row">
            <span className="kpi-value blue">{kpis.todayUploads}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Verified</span>
          <div className="kpi-value-row">
            <span className="kpi-value green">{kpis.verified}</span>
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Rejected</span>
          <div className="kpi-value-row">
            <span className="kpi-value red">{kpis.rejected}</span>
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
        <div className="tab-nav-bar">
          <button
            className={`tab-btn ${activeTab === 'Pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('Pending')}
          >
            Pending / Scheduled ({records.filter(r => r.status === 'Pending' || r.status === 'Scheduled').length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'Completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('Completed')}
          >
            Completed ({records.filter(r => r.status === 'Verified' || r.status === 'Completed').length})
          </button>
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
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((row) => (
                <tr key={row.id}>
                  <td className="code-font">{row.id}</td>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.farmerName}</td>
                  <td style={{ color: '#334155' }}>{row.produce}</td>
                  <td style={{ fontWeight: 600 }}>{row.quantity}</td>
                  <td style={{ color: '#64748b' }}>{row.uploadDate}</td>
                  <td>
                    <StatusBadge status={row.status} type={row.badgeType} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {row.status === 'Pending' ? (
                      <button
                        className="action-btn-schedule"
                        onClick={() => handleOpenScheduleModal(row)}
                        title="Set date/time and notify farmer"
                      >
                        <Calendar size={14} /> Schedule Inspection
                      </button>
                    ) : (
                      <button
                        className="btn-primary"
                        onClick={() => onNavigateToInspection(row)}
                        style={{
                          padding: '5px 12px',
                          fontSize: '12px',
                          borderRadius: '6px',
                        }}
                        title="Proceed to quality inspection"
                      >
                        <ShieldCheck size={14} /> Inspect Now <ArrowRight size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer-actions">
          <button className="btn-view-all">
            View All
          </button>
        </div>
      </div>

      {scheduleModalItem && (
        <Modal
          isOpen={!!scheduleModalItem}
          onClose={() => setScheduleModalItem(null)}
          title="Step 1: Schedule Inspection & Notify Farmer"
          maxWidth="560px"
        >
          <form onSubmit={handleSendScheduleToFarmer} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>FARMER DETAILS</span>
                <span className="code-font">{scheduleModalItem.id}</span>
              </div>
              <p style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{scheduleModalItem.farmerName}</p>
              <p style={{ fontSize: '13px', color: '#334155', marginTop: '2px' }}>
                Produce: <strong>{scheduleModalItem.produce}</strong> | Batch Size: <strong>{scheduleModalItem.quantity} KG</strong>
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
                  <option value="10:30 AM">10:30 AM - 12:00 PM (Morning Slot 2)</option>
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="button" className="btn-secondary" onClick={() => setScheduleModalItem(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                <Send size={15} /> Send Schedule to Farmer
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
