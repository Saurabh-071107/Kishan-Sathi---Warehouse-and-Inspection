import React, { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, Warehouse, Store, Bell, LogOut } from 'lucide-react';
import { getCurrentUser } from '../services/api';

export default function Navbar({
  pageTitle,
  sidebarOpen,
  setSidebarOpen,
  onLogout,
  onNavigate,
  userRole = 'warehouse_manager',
  unreadCount = 0,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const currentUser = getCurrentUser();

  const isDarkstore = userRole === 'darkstore_manager';

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="gov-brand">
          <img
            src="/assets/national_emblem.png"
            alt="National Emblem of India"
            className="gov-emblem"
          />
          <div className="gov-brand-text">
            <span className="gov-hindi">भारत सरकार</span>
            <span className="gov-english">GOVERNMENT OF INDIA</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            paddingRight: '16px',
            borderRight: '1px solid var(--border-light)',
            cursor: 'pointer',
          }}
          onClick={() => onNavigate(isDarkstore ? 'darkstore-dashboard' : 'dashboard')}
          title="Kisan Sathi Portal - Home"
        >
          <img
            src="/assets/app_logo.png"
            alt="Kisan Sathi App Logo"
            style={{
              height: '32px',
              width: 'auto',
              maxWidth: '150px',
              objectFit: 'contain',
            }}
          />
        </div>

        <button
          className="nav-toggle-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title="Toggle Navigation Menu"
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>

        <h1 className="navbar-page-title">{pageTitle}</h1>
      </div>

      <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Open other portal in separate browser tab */}
        <button
          className="portal-switch-btn"
          onClick={() => {
            const targetPortal = isDarkstore ? 'warehouse' : 'darkstore';
            window.open(`/?portal=${targetPortal}`, '_blank');
          }}
          title={isDarkstore ? 'Open Warehouse Manager Portal in a new browser tab' : 'Open Darkstore Hub Portal in a new browser tab'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 600,
            borderRadius: '20px',
            border: isDarkstore ? '1px solid #15803d' : '1px solid #0284c7',
            background: isDarkstore ? '#f0fdf4' : '#f0f9ff',
            color: isDarkstore ? '#15803d' : '#0369a1',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {isDarkstore ? <Warehouse size={14} /> : <Store size={14} />}
          <span>{isDarkstore ? 'Open Warehouse in New Tab ↗' : 'Open Darkstore in New Tab ↗'}</span>
        </button>

        <div
          className="manager-profile"
          ref={dropdownRef}
          onClick={() => setProfileOpen(!profileOpen)}
        >
          <img
            src="/assets/manager_avatar.jpg"
            alt="Manager"
            className="manager-avatar-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/farmer.png';
            }}
          />
          <div className="manager-info">
            <span className="manager-name">
              {currentUser?.full_name || (isDarkstore ? 'Darkstore Manager' : 'Warehouse Manager')}
            </span>
            <span className="manager-sub">
              {isDarkstore ? '🏪 Jaipur Metro Darkstore Hub' : '🏬 Rajasthan Central Warehouse'}
            </span>
          </div>
          <ChevronDown
            size={16}
            className={`profile-chevron ${profileOpen ? 'open' : ''}`}
          />

          {profileOpen && (
            <div className="profile-dropdown-menu">
              <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-light)' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                  {currentUser?.full_name || (isDarkstore ? 'Darkstore Operations' : 'Warehouse Operations')}
                </p>
                <p style={{ fontSize: '11px', color: '#64748b' }}>
                  {isDarkstore ? 'darkstore.hub@kisansathi.gov.in' : 'warehouse.hub@gov.in'}
                </p>
              </div>
              <button
                className="dropdown-item"
                onClick={() => {
                  onNavigate(isDarkstore ? 'darkstore-settings' : 'settings');
                  setProfileOpen(false);
                }}
              >
                {isDarkstore ? <Store size={15} /> : <Warehouse size={15} />}
                {isDarkstore ? 'Darkstore Profile' : 'Warehouse Profile'}
              </button>
              <button
                className="dropdown-item"
                onClick={() => {
                  onNavigate('notifications');
                  setProfileOpen(false);
                }}
              >
                <Bell size={15} /> Notifications ({unreadCount})
              </button>
              <div className="dropdown-divider" />
              <button
                className="dropdown-item"
                style={{ color: '#dc2626' }}
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
