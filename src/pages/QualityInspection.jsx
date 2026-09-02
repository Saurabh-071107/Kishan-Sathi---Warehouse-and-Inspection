import React, { useState } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Modal from '../components/Modal';

import { updateProduce } from '../services/api';

export default function QualityInspection({ inspectionItem, onApprovalSuccess }) {
  const fallbackData = {
    inspectionId: 'INSP-PENDING',
    farmer: 'Unknown Farmer',
    produce: 'Produce',
    quantity: '0',
    images: [],
    details: [
      { parameter: 'Size Uniformity', value: 'N/A' },
      { parameter: 'Color Intensity', value: 'N/A' }
    ],
    grade: 'A',
    gradeLabel: 'Standard',
    recommendedPrice: '₹ 2850/Quintal',
    notes: 'No inspection data available',
    inspector: 'System'
  };
  const [data] = useState({ ...fallbackData, ...(inspectionItem || {}) });
  const [isApproved, setIsApproved] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reinspectModal, setReinspectModal] = useState(false);
  const [reinspectReason, setReinspectReason] = useState('Requires secondary sample verification');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApprove = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    try {
      if (inspectionItem?.originalId) {
        await updateProduce(inspectionItem.originalId, {
          status: 'verified',
          grade: 'Grade A',
          price_per_kg: 28.5,
          inspector_name: 'Rajesh Kumar (Govt Agri QC)',
        });
      }
      
      setIsApproved(true);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Confetti fallback
      }
      if (onApprovalSuccess) {
        onApprovalSuccess(data.inspectionId);
      }
    } catch (err) {
      console.error('Failed to update produce status', err);
      alert('Failed to approve inspection: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const scheduleInfo = inspectionItem?.scheduledInfo || {
    date: '2024-05-24',
    time: '11:30 AM',
    inspector: 'Rajesh Kumar',
    smsSent: true,
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '16px 24px',
          border: '1px solid var(--border-light)',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#dcfce7',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            <Check size={16} />
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700, textTransform: 'uppercase' }}>
              Step 1: Completed
            </span>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
              Scheduled & SMS Sent
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>
              Slot: {scheduleInfo.date} ({scheduleInfo.time})
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: isApproved ? '#dcfce7' : '#1e5233',
              color: isApproved ? '#16a34a' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {isApproved ? <Check size={16} /> : '2'}
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#1e5233', fontWeight: 700, textTransform: 'uppercase' }}>
              Step 2: In Progress
            </span>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
              AI Produce Inspection
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>
              Score: 85/100 | Grade: A
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: isApproved ? '#dcfce7' : '#f1f5f9',
              color: isApproved ? '#16a34a' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {isApproved ? <Check size={16} /> : '3'}
          </div>
          <div>
            <span style={{ fontSize: '11px', color: isApproved ? '#16a34a' : '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
              Step 3
            </span>
            <p style={{ fontSize: '13px', fontWeight: 700, color: isApproved ? '#16a34a' : '#64748b' }}>
              {isApproved ? 'Published to e-NAM' : 'Publish Market Price'}
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>
              {isApproved ? 'Live on National Portal' : 'Pending Manager Approval'}
            </p>
          </div>
        </div>
      </div>

      <div className="content-card" style={{ padding: '24px 28px' }}>
        <div
          style={{
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '18px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
              Inspection ID: {inspectionItem?.inspectionId || data.inspectionId}
            </h2>
            {isApproved && (
              <span className="status-badge good" style={{ fontSize: '13px', padding: '4px 12px' }}>
                <Check size={15} /> Price Approved & Published to e-NAM
              </span>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '24px',
              fontSize: '13.5px',
              color: '#475569',
            }}
          >
            <span>
              <strong>Farmer:</strong> {inspectionItem?.farmerName || data.farmer}
            </span>
            <span>
              <strong>Produce:</strong> {inspectionItem?.produce || data.produce}
            </span>
            <span>
              <strong>Quantity:</strong> {inspectionItem?.quantity ? `${inspectionItem.quantity} KG` : data.quantity}
            </span>
            <span>
              <strong>Scheduled Slot:</strong> {scheduleInfo.date} ({scheduleInfo.time})
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr 1fr',
            gap: '24px',
            marginBottom: '28px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '14px' }}>
              Images Captured
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px',
              }}
            >
              {data.images.slice(0, 4).map((imgSrc, idx) => {
                const isFourth = idx === 3;
                return (
                  <div
                    key={idx}
                    onClick={() => setLightboxIndex(idx)}
                    style={{
                      position: 'relative',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      height: '110px',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-xs)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <img
                      src={imgSrc}
                      alt={`Produce sample ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease',
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/assets/produce/tomato_main.jpg';
                      }}
                    />

                    {isFourth && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundColor: 'rgba(15, 23, 42, 0.75)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '20px',
                          fontWeight: 800,
                        }}
                      >
                        +2
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '14px' }}>
              AI Quality Analysis
            </h3>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <div
                style={{
                  width: '105px',
                  height: '105px',
                  borderRadius: '50%',
                  border: '8px solid #dcfce7',
                  borderTopColor: '#16a34a',
                  borderRightColor: '#16a34a',
                  borderBottomColor: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                }}
              >
                <span style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                  85
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>/100</span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '10px 14px', border: '1px solid #f1f5f9' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                Analysis Details
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {data.details.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: '#64748b' }}>{item.parameter}</span>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid var(--border-light)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  textAlign: 'center',
                  marginBottom: '14px',
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Quality Grade
                </span>
                <p style={{ fontSize: '32px', fontWeight: 800, color: '#16a34a', lineHeight: 1.1 }}>
                  {data.grade}
                </p>
                <p style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                  {data.gradeLabel}
                </p>
              </div>

              <div
                style={{
                  background: '#f0faf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  textAlign: 'center',
                  marginBottom: '16px',
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>
                  AI Recommended Price
                </span>
                <p style={{ fontSize: '20px', fontWeight: 800, color: '#0f2b1a', marginTop: '2px' }}>
                  {data.recommendedPrice}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className="btn-primary"
                onClick={handleApprove}
                disabled={isApproved}
                style={{
                  width: '100%',
                  background: isApproved ? '#16a34a' : 'linear-gradient(135deg, #1e5233 0%, #163923 100%)',
                }}
              >
                <CheckCircle2 size={16} />
                {isApproved ? 'Approved & Published' : 'Approve & Publish Price'}
              </button>

              <button
                className="btn-secondary"
                onClick={() => setReinspectModal(true)}
                style={{ width: '100%', fontSize: '13px' }}
              >
                <RefreshCw size={14} /> Re-Inspect / Reschedule
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border-light)',
            borderRadius: '10px',
            padding: '16px 20px',
          }}
        >
          <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
            Inspection Notes
          </h4>
          <p style={{ fontSize: '14px', color: '#1e293b', fontWeight: 500, marginBottom: '8px' }}>
            "{data.notes}"
          </p>
          <div style={{ display: 'flex', gap: '20px', fontSize: '12.5px', color: '#64748b' }}>
            <span>
              <strong>Inspector:</strong> {scheduleInfo.inspector || data.inspector}
            </span>
            <span>{scheduleInfo.date} at {scheduleInfo.time}</span>
          </div>
        </div>
      </div>

      {lightboxIndex !== null && (
        <Modal
          isOpen={lightboxIndex !== null}
          onClose={() => setLightboxIndex(null)}
          title={`Batch Sample Photos (${lightboxIndex + 1} of ${data.images.length})`}
          maxWidth="700px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <img
              src={data.images[lightboxIndex]}
              alt="Full size sample"
              style={{
                width: '100%',
                maxHeight: '400px',
                objectFit: 'contain',
                borderRadius: '12px',
                background: '#0f172a',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', width: '100%', padding: '4px' }}>
              {data.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt="Thumb"
                  onClick={() => setLightboxIndex(i)}
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'cover',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    border: i === lightboxIndex ? '2px solid #16a34a' : '2px solid transparent',
                  }}
                />
              ))}
            </div>
          </div>
        </Modal>
      )}

      {reinspectModal && (
        <Modal
          isOpen={reinspectModal}
          onClose={() => setReinspectModal(false)}
          title="Request Produce Re-Inspection"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '13.5px', color: '#475569' }}>
              Flag batch <strong>{inspectionItem?.inspectionId || data.inspectionId}</strong> for re-inspection with secondary sample verification.
            </p>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Reason for Re-Inspection
              </label>
              <textarea
                value={reinspectReason}
                onChange={(e) => setReinspectReason(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '13.5px',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setReinspectModal(false)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  alert('Re-inspection request dispatched to Senior Inspector.');
                  setReinspectModal(false);
                }}
              >
                Submit Re-Inspection Order
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
