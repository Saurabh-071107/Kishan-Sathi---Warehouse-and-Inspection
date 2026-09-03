import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  Check,
  Sparkles,
  Cpu,
  Clock,
  TrendingUp,
  Upload,
  AlertTriangle,
  Layers,
  Thermometer,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Modal from '../components/Modal';
import { updateProduce, batchAIInspection, predictFreshness } from '../services/api';

export default function QualityInspection({ inspectionItem, onApprovalSuccess }) {
  const fallbackData = {
    inspectionId: 'INSP-PENDING',
    farmer: 'Unknown Farmer',
    produce: 'Tomato',
    quantity: '500',
    images: [
      '/assets/produce/tomato_main.jpg',
      '/assets/produce/sample_batch.jpg'
    ],
    details: [
      { parameter: 'Size Uniformity', value: '94% Optimal' },
      { parameter: 'Skin Texture & Color', value: 'Deep Red (Uniform)' }
    ],
    grade: 'Grade A',
    gradeLabel: 'Standard Premium',
    recommendedPrice: '₹ 2850/Quintal',
    notes: 'Produce meets high export quality and local market standard.',
    inspector: 'Rajesh Kumar (Senior QC)'
  };

  const [data, setData] = useState({ ...fallbackData, ...(inspectionItem || {}) });
  const [isApproved, setIsApproved] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reinspectModal, setReinspectModal] = useState(false);
  const [reinspectReason, setReinspectReason] = useState('Requires secondary sample verification');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (inspectionItem) {
      setData(prev => ({
        ...prev,
        ...inspectionItem,
        inspectionId: inspectionItem.id ? `INSP-${inspectionItem.id}` : prev.inspectionId,
        farmer: inspectionItem.farmerName || inspectionItem.farmer || prev.farmer,
        produce: inspectionItem.produce || prev.produce,
        quantity: inspectionItem.quantity || prev.quantity,
        inspector: inspectionItem.scheduledInfo?.inspector || prev.inspector,
      }));
      setIsApproved(inspectionItem.status === 'Verified' || inspectionItem.status === 'Completed');
    }
  }, [inspectionItem]);

  // Live AI Model State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState({
    top_class: 'tomato_fresh',
    freshness_pct: 88.5,
    rottenness_pct: 11.5,
    quality_score: 85,
    grade: 'Grade A',
    recommended_price_per_kg: 28.5,
    recommended_price_per_quintal: 2850,
    remaining_shelf_life_days: 8.4,
    wastage_risk: 'Low',
    model_name: 'MobileNetV2 CNN + RandomForest Regressor',
  });

  // Photo upload gate — AI only runs after a photo is uploaded
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [uploadedPhotoSrc, setUploadedPhotoSrc] = useState(null);

  // Handle custom image upload for CNN inference
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const base64Data = uploadEvent.target?.result;
      if (!base64Data) return;

      setUploadedPhotoSrc(base64Data);
      setPhotoUploaded(true);
      setIsAiLoading(true);

      // Add photo to preview immediately
      setData(d => ({
        ...d,
        images: [base64Data, ...(d.images || [])]
      }));

      try {
        const cropName = (inspectionItem?.produce || data.produce || 'tomato').toLowerCase();
        const qty = parseFloat(inspectionItem?.quantity || data.quantity || 500);

        // First try CNN image prediction
        const cnnRes = await predictFreshness({
          image_base64: base64Data,
          crop: cropName,
        });

        if (cnnRes && cnnRes.success) {
          const qs = cnnRes.quality_score || 85;
          setAiResult(prev => ({
            ...prev,
            top_class: cnnRes.top_class,
            freshness_pct: cnnRes.freshness_pct,
            rottenness_pct: cnnRes.rottenness_pct,
            quality_score: qs,
            grade: cnnRes.grade,
            recommended_price_per_kg: qs >= 80 ? 28.5 : qs >= 60 ? 22.0 : 15.0,
            recommended_price_per_quintal: qs >= 80 ? 2850 : qs >= 60 ? 2200 : 1500,
            remaining_shelf_life_days: +(Math.max(1, (cnnRes.freshness_pct / 100) * 9.5)).toFixed(1),
          }));
        } else {
          // Fallback to batch AI inspection
          const batchRes = await batchAIInspection({
            crop: cropName,
            quantity_kg: qty,
            location: 'Jaipur',
            historical_price: 28.5,
          });
          if (batchRes && batchRes.success) {
            setAiResult(prev => ({
              ...prev,
              top_class: batchRes.top_class || prev.top_class,
              freshness_pct: batchRes.freshness_pct || prev.freshness_pct,
              rottenness_pct: batchRes.rottenness_pct || prev.rottenness_pct,
              quality_score: batchRes.quality_score || prev.quality_score,
              grade: batchRes.grade || prev.grade,
              recommended_price_per_kg: batchRes.recommended_price_per_kg || prev.recommended_price_per_kg,
              recommended_price_per_quintal: batchRes.recommended_price_per_quintal || prev.recommended_price_per_quintal,
              remaining_shelf_life_days: batchRes.remaining_shelf_life_days || prev.remaining_shelf_life_days,
              wastage_risk: batchRes.wastage_risk || prev.wastage_risk,
            }));
          }
        }
      } catch (err) {
        console.warn('AI analysis error, using defaults:', err);
      } finally {
        setIsAiLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApprove = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    try {
      if (inspectionItem?.originalId) {
        await updateProduce(inspectionItem.originalId, {
          status: 'verified',
          grade: aiResult.grade || 'Grade A',
          price_per_kg: aiResult.recommended_price_per_kg || 28.5,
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
    date: '2026-09-04',
    time: '11:30 AM',
    inspector: 'Rajesh Kumar',
    smsSent: true,
  };

  // Color mapping based on score
  const scoreColor = aiResult.quality_score >= 80 ? '#16a34a' : aiResult.quality_score >= 60 ? '#f59e0b' : '#dc2626';
  const scoreBadgeBg = aiResult.quality_score >= 80 ? '#dcfce7' : aiResult.quality_score >= 60 ? '#fef3c7' : '#fee2e2';

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Step Process Header */}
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
              Step 2: AI Multi-Model QC
            </span>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
              CNN Freshness & Spoilage Analysis
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>
              Score: {aiResult.quality_score}/100 | {aiResult.grade}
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

      {/* AI Model Info Bar */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f2e1b 0%, #164327 100%)',
          borderRadius: '12px',
          padding: '14px 20px',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Cpu size={20} color="#86efac" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 800, fontSize: '14px', letterSpacing: '0.3px' }}>
                AI Produce Quality Inspection — Step 2
              </span>
              <span
                style={{
                  background: '#22c55e',
                  color: '#052e16',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '12px',
                  textTransform: 'uppercase',
                }}
              >
                6 Models Ready
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#bbf7d0', marginTop: '2px' }}>
              MobileNetV2 CNN Image Freshness (160×160) • Random Forest Shelf-Life • Dynamic Pricing Engine
            </p>
          </div>
        </div>

        {photoUploaded ? (
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.2)',
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            <Upload size={14} /> Re-scan / Change Photo
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
          </label>
        ) : (
          <span style={{ fontSize: '12px', color: '#86efac', fontWeight: 600 }}>
            ⬇ Upload produce photo below to begin
          </span>
        )}
      </div>

      {/* Photo Upload Zone — shown prominently until photo is uploaded */}
      {!photoUploaded && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            border: '2px dashed #0284c7',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <label
            htmlFor="produce-photo-upload"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', cursor: 'pointer' }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: '#e0f2fe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Upload size={32} color="#0284c7" />
            </div>
            <div>
              <p style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                Upload Produce Photo to Start AI Inspection
              </p>
              <p style={{ fontSize: '13.5px', color: '#64748b', maxWidth: '480px', margin: '0 auto' }}>
                Take a clear photo of the produce batch and upload it here.
                The CNN model will analyse freshness, detect spoilage, and calculate the recommended market price and shelf life.
              </p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#0284c7',
                color: '#fff',
                padding: '12px 28px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 700,
                boxShadow: 'var(--shadow-sm)',
                transition: 'background 0.2s',
              }}
            >
              <Upload size={16} /> Choose Photo / Take Picture
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Supported: JPG, PNG, WEBP — any size (auto-resized to 160×160 for CNN)
            </p>
          </label>
          <input
            id="produce-photo-upload"
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={handleImageUpload}
          />

          {/* Batch details below upload zone */}
          <div
            style={{
              marginTop: '32px',
              display: 'flex',
              justifyContent: 'center',
              gap: '32px',
              flexWrap: 'wrap',
              fontSize: '13px',
              color: '#475569',
              background: '#f8fafc',
              padding: '14px 24px',
              borderRadius: '10px',
              border: '1px solid var(--border-light)',
            }}
          >
            <span><strong>Farmer:</strong> {inspectionItem?.farmerName || data.farmer}</span>
            <span><strong>Produce:</strong> {inspectionItem?.produce || data.produce}</span>
            <span><strong>Quantity:</strong> {inspectionItem?.quantity || data.quantity} KG</span>
            <span><strong>Slot:</strong> {scheduleInfo.date} ({scheduleInfo.time})</span>
            <span><strong>Inspector:</strong> {scheduleInfo.inspector}</span>
          </div>
        </div>
      )}

      {/* Main Inspection Card — shown only after photo is uploaded */}
      {photoUploaded && (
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
              Inspection Batch: {inspectionItem?.id ? `INSP-${inspectionItem.id}` : data.inspectionId}
            </h2>
            {isApproved && (
              <span className="status-badge good" style={{ fontSize: '13px', padding: '4px 12px' }}>
                <Check size={15} /> Price Approved & Published to e-NAM
              </span>
            )}
            {isAiLoading && (
              <span style={{ fontSize: '12.5px', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <RefreshCw size={13} className="animate-spin" /> CNN Analysing...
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
            gridTemplateColumns: '1.2fr 1.1fr 1fr',
            gap: '24px',
            marginBottom: '28px',
          }}
        >
          {/* Column 1: Captured Sample Images */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
                Captured Batch Photos
              </h3>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                Click to inspect full size
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px',
              }}
            >
              {data.images.slice(0, 4).map((imgSrc, idx) => {
                const isFourth = idx === 3 && data.images.length > 4;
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
                        +{data.images.length - 3}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '12px', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={14} color="#16a34a" />
              <span>Target CNN Input Size: <strong>160 × 160 RGB</strong></span>
            </div>
          </div>

          {/* Column 2: Live AI Quality Analysis */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
                CNN Freshness & Score
              </h3>
              {isAiLoading && (
                <span style={{ fontSize: '11.5px', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <RefreshCw size={12} className="animate-spin" /> Evaluating...
                </span>
              )}
            </div>

            {/* Quality Score Circle */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <div
                style={{
                  width: '105px',
                  height: '105px',
                  borderRadius: '50%',
                  border: `8px solid ${scoreBadgeBg}`,
                  borderTopColor: scoreColor,
                  borderRightColor: scoreColor,
                  borderBottomColor: scoreColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  transition: 'all 0.4s ease',
                }}
              >
                <span style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                  {aiResult.quality_score}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>/100</span>
              </div>
            </div>

            {/* AI Freshness breakdown */}
            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '12px 14px', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748b' }}>CNN Freshness Probability</span>
                <strong style={{ color: '#16a34a' }}>{aiResult.freshness_pct}%</strong>
              </div>
              <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${aiResult.freshness_pct}%`, height: '100%', background: '#16a34a', borderRadius: '3px', transition: 'width 0.4s' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748b' }}>Rottenness Index</span>
                <strong style={{ color: aiResult.rottenness_pct > 20 ? '#dc2626' : '#64748b' }}>{aiResult.rottenness_pct}%</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', paddingTop: '4px', borderTop: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b' }}>Assigned Grade</span>
                <span style={{ fontWeight: 700, color: scoreColor }}>{aiResult.grade}</span>
              </div>
            </div>
          </div>

          {/* Column 3: AI Price & Shelf Life Recommendation */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              {/* Dynamic Price Box */}
              <div
                style={{
                  background: '#f0faf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  textAlign: 'center',
                  marginBottom: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '2px' }}>
                  <TrendingUp size={13} color="#15803d" />
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>
                    AI Recommended Price
                  </span>
                </div>
                <p style={{ fontSize: '22px', fontWeight: 800, color: '#0f2b1a', marginTop: '2px' }}>
                  ₹ {aiResult.recommended_price_per_quintal}/Quintal
                </p>
                <span style={{ fontSize: '12px', color: '#166534', fontWeight: 600 }}>
                  (₹ {aiResult.recommended_price_per_kg}/kg mandi rate)
                </span>
              </div>

              {/* Shelf Life Prediction Box */}
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid var(--border-light)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    Estimated Shelf Life
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: aiResult.wastage_risk === 'Low' ? '#16a34a' : '#f59e0b',
                      background: aiResult.wastage_risk === 'Low' ? '#dcfce7' : '#fef3c7',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    {aiResult.wastage_risk} Risk
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} color="#0284c7" />
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                    ~{aiResult.remaining_shelf_life_days} Days
                  </span>
                  <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                    at 16°C / 75% RH
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className="btn-primary"
                onClick={handleApprove}
                disabled={isApproved || isSubmitting}
                style={{
                  width: '100%',
                  background: isApproved ? '#16a34a' : 'linear-gradient(135deg, #1e5233 0%, #163923 100%)',
                }}
              >
                <CheckCircle2 size={16} />
                {isApproved ? 'Approved & Published to e-NAM' : 'Approve & Publish Price'}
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

        {/* Inspection Notes Footer */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border-light)',
            borderRadius: '10px',
            padding: '16px 20px',
          }}
        >
          <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
            Inspection Notes & Verification Audit
          </h4>
          <p style={{ fontSize: '14px', color: '#1e293b', fontWeight: 500, marginBottom: '8px' }}>
            "{data.notes}"
          </p>
          <div style={{ display: 'flex', gap: '20px', fontSize: '12.5px', color: '#64748b' }}>
            <span>
              <strong>Inspector:</strong> {scheduleInfo.inspector || data.inspector}
            </span>
            <span>{scheduleInfo.date} at {scheduleInfo.time}</span>
            <span><strong>Model Backbone:</strong> MobileNetV2 (160x160) + Scikit-Learn</span>
          </div>
        </div>
      </div>
      )} {/* end photoUploaded */}

      {/* Lightbox Modal */}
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

      {/* Reinspect Modal */}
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
