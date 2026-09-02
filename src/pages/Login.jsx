import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle2, Warehouse, Store } from 'lucide-react';
import { loginWarehouse, loginDarkstore } from '../services/api';

export default function Login({ onLoginSuccess }) {
  const urlPortal = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('portal') : null;
  const urlRole = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('role') : null;
  const isInitialDarkstore = urlPortal === 'darkstore' || urlRole === 'darkstore' || urlRole === 'darkstore_manager';

  const [role, setRole] = useState(isInitialDarkstore ? 'darkstore_manager' : 'warehouse_manager');
  const [username, setUsername] = useState(isInitialDarkstore ? 'darkstore_jaipur' : 'manager_jaipur');
  const [password, setPassword] = useState(isInitialDarkstore ? 'darkstore123' : 'warehouse123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotModal, setForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (newRole === 'warehouse_manager') {
      setUsername('manager_jaipur');
      setPassword('warehouse123');
    } else {
      setUsername('darkstore_jaipur');
      setPassword('darkstore123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (role === 'darkstore_manager') {
        await loginDarkstore(username, password);
      } else {
        await loginWarehouse(username, password);
      }
      onLoginSuccess();
    } catch (err) {
      alert(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (resetEmail) {
      setResetSent(true);
      setTimeout(() => {
        setForgotModal(false);
        setResetSent(false);
        setResetEmail('');
      }, 2000);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-viewport-frame">
        <div
          className="login-wheat-bg"
          style={{
            backgroundImage: `url('/assets/wheat_field.png')`,
          }}
        />

        <div className="login-gradient-overlay" />

        <div
          className="login-farmer-fg"
          style={{
            backgroundImage: `url('/assets/farmer.png')`,
          }}
        />

        <div className="login-top-gov-emblem">
          <img
            src="/assets/national_emblem.png"
            alt="National Emblem of India"
            className="login-national-emblem-img"
          />
          <div className="login-gov-text">
            <span className="login-hindi-gov">भारत सरकार</span>
            <span className="login-eng-gov">GOVERNMENT OF INDIA</span>
          </div>

          <div
            style={{
              paddingLeft: '16px',
              borderLeft: '1.5px solid rgba(0, 0, 0, 0.12)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <img
              src="/assets/app_logo.png"
              alt="Kisan Sathi App Logo"
              style={{
                height: '36px',
                width: 'auto',
                maxWidth: '160px',
                objectFit: 'contain',
              }}
            />
          </div>
        </div>

        <div className="login-left-brand-block">
          <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'center' }}>
            <img
              src="/assets/app_logo.png"
              alt="Kisan Sathi Logo"
              style={{
                height: '46px',
                width: 'auto',
                maxWidth: '220px',
                objectFit: 'contain',
              }}
            />
          </div>

          <h1 className="login-main-title">
            <span>Farm Produce</span>
            <span>{role === 'darkstore_manager' ? 'Darkstore Operations Hub' : 'Warehouse Management System'}</span>
          </h1>

          <p className="login-tagline-hindi">
            किसान समृद्धि, देश समृद्धि
          </p>
        </div>

        <div className="login-card-container">
          <div className="login-card">
            <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
              <img
                src="/assets/app_logo.png"
                alt="App Logo"
                style={{
                  height: '34px',
                  width: 'auto',
                  maxWidth: '160px',
                  objectFit: 'contain',
                }}
              />
            </div>

            <h2 className="login-card-title">
              {role === 'darkstore_manager' ? 'Darkstore Portal' : 'Warehouse Portal'}
            </h2>
            <p className="login-card-subtitle">
              {role === 'darkstore_manager'
                ? 'Local Area Delivery Hub Login'
                : 'Regional Agricultural Warehouse Login'}
            </p>

            {/* Role Switcher Tabs */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                background: '#f1f5f9',
                padding: '4px',
                borderRadius: '10px',
                margin: '12px 0 16px',
              }}
            >
              <button
                type="button"
                onClick={() => handleRoleChange('warehouse_manager')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '8px 10px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '7px',
                  background: role === 'warehouse_manager' ? '#ffffff' : 'transparent',
                  color: role === 'warehouse_manager' ? '#1e5233' : '#64748b',
                  boxShadow: role === 'warehouse_manager' ? '0 2px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <Warehouse size={15} /> Warehouse
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('darkstore_manager')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '8px 10px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '7px',
                  background: role === 'darkstore_manager' ? '#ffffff' : 'transparent',
                  color: role === 'darkstore_manager' ? '#1e5233' : '#64748b',
                  boxShadow: role === 'darkstore_manager' ? '0 2px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <Store size={15} /> Darkstore
              </button>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-input-group">
                <label className="login-label">
                  {role === 'darkstore_manager' ? 'Darkstore Manager ID' : 'Warehouse Manager ID'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={role === 'darkstore_manager' ? 'e.g. darkstore_jaipur' : 'e.g. manager_jaipur'}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="login-input"
                />
              </div>

              <div className="login-input-group">
                <label className="login-label">Password</label>
                <div className="login-password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="login-input login-input-password"
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff size={18} color="#94a3b8" />
                    ) : (
                      <Eye size={18} color="#94a3b8" />
                    )}
                  </button>
                </div>
              </div>

              <div className="login-forgot-row">
                <button
                  type="button"
                  onClick={() => setForgotModal(true)}
                  className="login-forgot-link"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="login-submit-btn"
              >
                {loading ? 'Authenticating...' : role === 'darkstore_manager' ? 'Login as Darkstore' : 'Login as Warehouse'}
              </button>

              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleRoleChange('warehouse_manager');
                    setUsername('manager_jaipur');
                    setPassword('warehouse123');
                  }}
                  style={{
                    flex: 1,
                    padding: '5px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    color: '#475569',
                  }}
                >
                  Demo: Warehouse
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleRoleChange('darkstore_manager');
                    setUsername('darkstore_jaipur');
                    setPassword('darkstore123');
                  }}
                  style={{
                    flex: 1,
                    padding: '5px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    background: '#f0faf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: '6px',
                    color: '#16a34a',
                  }}
                >
                  Demo: Darkstore
                </button>
              </div>
            </form>

            <div className="login-card-footer">
              <p className="login-copyright">
                © 2026 Nexora Rajiv Gandhi Institute of Petroleum Technology. All rights reserved.
              </p>

              <div className="login-partner-logos">
                <img
                  src="/assets/digital_india.png"
                  alt="Digital India"
                  className="login-logo-digital-india"
                />

                <div className="login-enam-badge">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2ZM11 16.5L6.5 12L7.9 10.6L11 13.7L16.1 8.6L17.5 10L11 16.5Z" />
                  </svg>
                  <span>e-NAM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {forgotModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            padding: '20px',
          }}
          onClick={() => setForgotModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '28px',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Forgot Password
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '18px' }}>
              Enter your registered official username or email address to receive password reset instructions.
            </p>
            {resetSent ? (
              <div
                style={{
                  padding: '14px',
                  background: '#dcfce7',
                  color: '#15803d',
                  borderRadius: '8px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <CheckCircle2 size={18} /> Password reset link has been dispatched.
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <input
                  type="email"
                  required
                  placeholder="name@gov.in"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  style={{
                    padding: '10px 14px',
                    border: '1.5px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '14px',
                    width: '100%',
                  }}
                />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setForgotModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Send Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
