import React, { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, Warehouse, Store, Bell, LogOut, User } from 'lucide-react';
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
            <span className="gov-eng">Government of India</span>
          </div>
        </div>

        <div className="navbar-divider" />

        <div className="app-brand">
          <span className="app-brand-title">
            {isDarkstore ? 'Kisan Sathi Darkstore Portal' : 'Kisan Sathi Warehouse Portal'}
          </span>
          <span className="app-brand-sub">
            {isDarkstore ? 'Live Quick-Commerce Inventory & Dispatch Hub' : 'National Agriculture Logistics Network'}
          </span>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title="Toggle Navigation Menu"
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>

        <h1 className="navbar-page-title">{pageTitle}</h1>
      </div>

      <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          className="manager-profile"
          ref={dropdownRef}
          onClick={() => setProfileOpen(!profileOpen)}
        >
          <div
            className="manager-avatar-icon"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: isDarkstore ? '#eaf5ee' : '#e0f2fe',
              border: isDarkstore ? '2px solid #16a34a' : '2px solid #0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDarkstore ? '#15803d' : '#0369a1',
              flexShrink: 0,
            }}
          >
            <User size={19} />
          </div>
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
