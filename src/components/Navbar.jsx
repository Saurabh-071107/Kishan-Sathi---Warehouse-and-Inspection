import React, { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, Warehouse, Bell, LogOut } from 'lucide-react';

export default function Navbar({
  pageTitle,
  sidebarOpen,
  setSidebarOpen,
  onLogout,
  onNavigate,
  unreadCount = 5,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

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
          onClick={() => onNavigate('dashboard')}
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

      <div className="navbar-right">
        <div
          className="manager-profile"
          ref={dropdownRef}
          onClick={() => setProfileOpen(!profileOpen)}
        >
          <img
            src="/assets/manager_avatar.jpg"
            alt="Warehouse Manager"
            className="manager-avatar-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/farmer.png';
            }}
          />
          <div className="manager-info">
            <span className="manager-name">Warehouse Manager</span>
            <span className="manager-sub">Rajasthan Warehouse</span>
          </div>
          <ChevronDown
            size={16}
            className={`profile-chevron ${profileOpen ? 'open' : ''}`}
          />

          {profileOpen && (
            <div className="profile-dropdown-menu">
              <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-light)' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>Rajesh Sharma</p>
                <p style={{ fontSize: '11px', color: '#64748b' }}>rajesh.wh@gov.in</p>
              </div>
              <button
                className="dropdown-item"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
              >
                <Warehouse size={15} /> Warehouse Profile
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
