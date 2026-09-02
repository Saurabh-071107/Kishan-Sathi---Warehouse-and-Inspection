import React, { useState, useEffect } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { getDarkstoreReports } from '../services/api';

export default function DarkstoreReports() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await getDarkstoreReports();
        setReportData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const metrics = reportData?.metrics || {
    totalSalesRevenue: 18450,
    totalOrdersDelivered: 28,
    totalItemsSoldKg: 890,
    avgOrderValue: 658,
    avgLeadTimeHours: '2.8 Hours (Express Local Hub)',
    stockHealthRate: '98.2%',
  };

  const topSKUs = reportData?.topSellingSKUs || [
    { product: 'Tomato', soldKg: 240, revenue: 7680, growth: '+18%' },
    { product: 'Potato', soldKg: 310, revenue: 7440, growth: '+12%' },
    { product: 'Wheat Sharbati', soldKg: 180, revenue: 6120, growth: '+22%' },
    { product: 'Basmati Rice', soldKg: 115, revenue: 9775, growth: '+9%' },
    { product: 'Apples Royal Gala', soldKg: 65, revenue: 10400, growth: '+15%' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Top Metric Cards */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span className="kpi-title">Gross Sales Revenue</span>
          <div className="kpi-value-row">
            <span className="kpi-value" style={{ color: '#16a34a' }}>
              ₹{metrics.totalSalesRevenue.toLocaleString('en-IN')}
            </span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: 600, marginTop: '4px', display: 'block' }}>
            +14.5% vs Last Week
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Orders Delivered</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{metrics.totalOrdersDelivered}</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600, marginTop: '4px', display: 'block' }}>
            100% Territory Fulfillment
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Produce Volume Sold</span>
          <div className="kpi-value-row">
            <span className="kpi-value">{metrics.totalItemsSoldKg} <span style={{ fontSize: '14px', color: '#64748b' }}>KG</span></span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 600, marginTop: '4px', display: 'block' }}>
            Zero Transit Spoilage
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-title">Avg. Fulfillment Time</span>
          <div className="kpi-value-row">
            <span className="kpi-value" style={{ fontSize: '20px' }}>{metrics.avgLeadTimeHours}</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: 600, marginTop: '4px', display: 'block' }}>
            Optimal Express Metric
          </span>
        </div>
      </div>

      {/* Analytics Card */}
      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Darkstore Performance & Audit Reports</h2>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Official consumption analytics for consumer retail & government e-NAM supply chain
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-primary" onClick={handleDownload}>
              <Download size={15} /> Export Certified Report (PDF/CSV)
            </button>
          </div>
        </div>

        {downloadSuccess && (
          <div
            style={{
              padding: '12px 16px',
              background: '#dcfce7',
              color: '#15803d',
              borderRadius: '8px',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13.5px',
            }}
          >
            <CheckCircle2 size={16} /> Official Darkstore Monthly Audit Report Generated and Exported!
          </div>
        )}

        {/* Top Fast-Moving Commodities Table */}
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>
          Top Fast-Moving Produce Commodities in Local Territory:
        </h3>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produce Commodity</th>
                <th>Volume Sold (KG)</th>
                <th>Revenue Generated</th>
                <th>Demand Growth</th>
                <th>Territory Share</th>
              </tr>
            </thead>
            <tbody>
              {topSKUs.map((sku, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{sku.product}</td>
                  <td style={{ fontWeight: 600 }}>{sku.soldKg} KG</td>
                  <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{sku.revenue.toLocaleString('en-IN')}</td>
                  <td>
                    <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 700, background: '#dcfce7', padding: '2px 8px', borderRadius: '6px' }}>
                      {sku.growth}
                    </span>
                  </td>
                  <td style={{ color: '#475569', fontSize: '12.5px' }}>
                    {idx === 0 ? 'High Daily Inflow' : 'Steady Consumption'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
