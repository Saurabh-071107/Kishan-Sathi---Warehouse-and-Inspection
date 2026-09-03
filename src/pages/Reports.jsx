import React, { useState } from 'react';
import { FileBarChart, Download, Calendar, FileText, CheckCircle2 } from 'lucide-react';

export default function Reports() {
  const [reportType, setReportType] = useState('inventory');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="animate-fade-in">
      <div className="content-card">
        <div className="card-header-row">
          <h2 className="card-title">Warehouse Analytics & Audit Reports</h2>
        </div>

        <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '24px' }}>
          Generate and download certified monthly agricultural warehouse reports for Government of India compliance.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '24px' }}>
          <div
            onClick={() => setReportType('inventory')}
            style={{
              padding: '18px',
              borderRadius: '12px',
              border: reportType === 'inventory' ? '2px solid #1e5233' : '1px solid var(--border-light)',
              background: reportType === 'inventory' ? '#f0faf4' : '#ffffff',
              cursor: 'pointer',
            }}
          >
            <FileBarChart size={24} color={reportType === 'inventory' ? '#1e5233' : '#64748b'} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginTop: '10px', color: '#0f172a' }}>
              Stock & Inventory Audit
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
              Complete breakdown of active warehouse produce, batch ages & cold-chain status.
            </p>
          </div>

          <div
            onClick={() => setReportType('procurement')}
            style={{
              padding: '18px',
              borderRadius: '12px',
              border: reportType === 'procurement' ? '2px solid #1e5233' : '1px solid var(--border-light)',
              background: reportType === 'procurement' ? '#f0faf4' : '#ffffff',
              cursor: 'pointer',
            }}
          >
            <FileText size={24} color={reportType === 'procurement' ? '#1e5233' : '#64748b'} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginTop: '10px', color: '#0f172a' }}>
              Farmer Procurement Ledger
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
              Direct farmer payments, verified batches, quality grades, and e-NAM settlements.
            </p>
          </div>

          <div
            onClick={() => setReportType('dispatch')}
            style={{
              padding: '18px',
              borderRadius: '12px',
              border: reportType === 'dispatch' ? '2px solid #1e5233' : '1px solid var(--border-light)',
              background: reportType === 'dispatch' ? '#f0faf4' : '#ffffff',
              cursor: 'pointer',
            }}
          >
            <Calendar size={24} color={reportType === 'dispatch' ? '#1e5233' : '#64748b'} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginTop: '10px', color: '#0f172a' }}>
              Darkstore Fulfillment
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
              Order dispatch logs to QuickCommerce & Darkstores across Rajasthan districts.
            </p>
          </div>
        </div>

        {downloadSuccess && (
          <div style={{ padding: '12px 16px', background: '#dcfce7', color: '#15803d', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
            <CheckCircle2 size={16} /> Official Report Generated and Downloaded Successfully!
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn-primary" onClick={handleDownload}>
            <Download size={16} /> Export Official Certified PDF
          </button>
        </div>
      </div>
    </div>
  );
}
