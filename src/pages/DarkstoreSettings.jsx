import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, Store, MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';
import { getDarkstoreProfile, updateDarkstoreSettings } from '../services/api';

export default function DarkstoreSettings() {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [hubName, setHubName] = useState('Kisan Sathi Darkstore - Jaipur Central Hub');
  const [district, setDistrict] = useState('Jaipur');
  const [state, setState] = useState('Rajasthan');
  const [pincodes, setPincodes] = useState('302001, 302002, 302003, 302004, 302015, 302020');
  const [address, setAddress] = useState('Plot 42, Sitapura Industrial Zone, Tonk Road, Jaipur');
  const [managerName, setManagerName] = useState('Jaipur Darkstore Manager');
  const [managerEmail, setManagerEmail] = useState('darkstore.jaipur@kisansathi.gov.in');
  const [operatingHours, setOperatingHours] = useState('06:00 AM - 10:30 PM (7 Days a Week)');
  const [autoReorderMargin, setAutoReorderMargin] = useState('40');

  useEffect(() => {
    async function load() {
      try {
        const res = await getDarkstoreProfile();
        if (res.data) {
          const d = res.data;
          setHubName(d.name || hubName);
          setDistrict(d.district || district);
          setState(d.state || state);
          setPincodes(d.service_pincodes || pincodes);
          setAddress(d.address || address);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDarkstoreSettings({
        name: hubName,
        district,
        state,
        service_pincodes: pincodes,
        address,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.message || 'Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="content-card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Darkstore Node & Service Territory Settings</h2>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Configure delivery territory boundaries, hub parameters, and manager profiles
            </p>
          </div>
        </div>

        {saved && (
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
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={16} /> Darkstore configuration and service area updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          
          {/* Facility Identification */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Store size={16} color="#1e5233" /> Hub Facility Profile
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Darkstore Name / Identifier
                </label>
                <input
                  type="text"
                  required
                  value={hubName}
                  onChange={(e) => setHubName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Operating District & State
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-light)',
                      background: '#f8fafc',
                      fontSize: '13.5px',
                    }}
                  />
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-light)',
                      background: '#f8fafc',
                      fontSize: '13.5px',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Territory & Service Area (Crucial Link Logic) */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={16} color="#1e5233" /> Delivery Territory & Covered Pincodes
            </h3>
            
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                Assigned Service Area Pincodes (Comma-separated)
              </label>
              <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                Consumer orders placed with these postal codes are automatically linked and routed to this Darkstore node.
              </p>
              <textarea
                rows={2}
                value={pincodes}
                onChange={(e) => setPincodes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '13.5px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ marginTop: '14px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Physical Hub Address & Packhouse Location
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-light)',
                  background: '#f8fafc',
                  fontSize: '13.5px',
                }}
              />
            </div>
          </div>

          {/* Operational Hours & Rules */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} color="#1e5233" /> Operational Hours & Reorder Rules
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Express Delivery Service Hours
                </label>
                <input
                  type="text"
                  value={operatingHours}
                  onChange={(e) => setOperatingHours(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  Default Low Stock Threshold (KG)
                </label>
                <input
                  type="number"
                  value={autoReorderMargin}
                  onChange={(e) => setAutoReorderMargin(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-light)',
                    background: '#f8fafc',
                    fontSize: '13.5px',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
