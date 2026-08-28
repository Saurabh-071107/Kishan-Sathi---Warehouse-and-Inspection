import React from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FileCheck2,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  FileBarChart,
  Bell,
  Settings,
} from 'lucide-react';

const baseNavItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'darkstore-orders', label: 'Orders', subLabel: 'From Darkstore', icon: ShoppingBag },
  { id: 'stock-management', label: 'Stock Management', icon: Package },
  { id: 'produce-verifications', label: 'Farmer Produce', subLabel: 'Verifications', icon: FileCheck2, badgeKey: 'verification' },
  { id: 'quality-inspection', label: 'Quality Inspections', icon: ShieldCheck },
  { id: 'farmer-orders', label: 'Farmer Orders', subLabel: '(Purchase)', icon: ShoppingCart },
  { id: 'demand-forecast', label: 'Demand Forecast', subLabel: '& Insights', icon: TrendingUp },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
  { id: 'notifications', label: 'Notifications', icon: Bell, badgeKey: 'notification' },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeScreen,
  setActiveScreen,
  sidebarOpen,
  verificationCount = 12,
  notificationCount = 8,
}) {
  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
      <div
        style={{
          padding: sidebarOpen ? '14px 16px 12px' : '14px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarOpen ? 'flex-start' : 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            borderRadius: '8px',
            padding: sidebarOpen ? '4px 10px' : '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
          }}
        >
          <img
            src="/assets/app_logo.png"
            alt="Kisan Sathi Logo"
            style={{
              height: '24px',
              width: 'auto',
              maxWidth: sidebarOpen ? '130px' : '40px',
              objectFit: 'contain',
            }}
          />
        </div>
      </div>

      <nav style={{ flex: 1, overflowY: 'auto' }}>
        <ul className="sidebar-nav-list">
          {baseNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            const badgeValue =
              item.badgeKey === 'verification'
                ? verificationCount
                : item.badgeKey === 'notification'
                ? notificationCount
                : null;

            return (
              <li key={item.id}>
                <button
                  className={`nav-item-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveScreen(item.id)}
                  title={item.label}
                >
                  <div className="nav-left-group">
                    <Icon className="nav-icon" />
                    {sidebarOpen && (
                      <div className="nav-label-group">
                        <span>{item.label}</span>
                        {item.subLabel && (
                          <span className="nav-sub-label">{item.subLabel}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {sidebarOpen && badgeValue !== null && badgeValue > 0 && (
                    <span className="nav-badge orange">
                      {badgeValue}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {sidebarOpen && (
        <div className="sidebar-footer">
          <p>© 2024 Government of India.</p>
          <p style={{ opacity: 0.75 }}>All rights reserved.</p>
        </div>
      )}
    </aside>
  );
}
