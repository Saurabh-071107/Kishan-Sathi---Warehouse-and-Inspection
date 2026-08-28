import React, { useState } from 'react';
import { notificationsList } from '../data/mockData';
import {
  Upload,
  Calendar,
  ShoppingBag,
  AlertTriangle,
  Sparkles,
  Truck,
  CheckCircle2,
  Clock,
  Check,
} from 'lucide-react';

const iconConfig = {
  upload: { icon: <Upload size={18} />, bg: '#dcfce7', color: '#16a34a' },
  schedule: { icon: <Calendar size={18} />, bg: '#e0f2fe', color: '#0284c7' },
  order: { icon: <ShoppingBag size={18} />, bg: '#e0e7ff', color: '#4f46e5' },
  alert: { icon: <AlertTriangle size={18} />, bg: '#fee2e2', color: '#dc2626' },
  ai: { icon: <Sparkles size={18} />, bg: '#f3e8ff', color: '#9333ea' },
  delivery: { icon: <Truck size={18} />, bg: '#dcfce7', color: '#16a34a' },
  default: { icon: <CheckCircle2 size={18} />, bg: '#f1f5f9', color: '#64748b' },
};

export default function Notifications({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('All');
  const [items, setItems] = useState(notificationsList);

  const getFilteredItems = () => {
    switch (activeTab) {
      case 'Unread (5)':
      case 'Unread':
        return items.filter((i) => i.unread);
      case 'Inspections (3)':
      case 'Inspections':
        return items.filter((i) => i.category === 'inspections');
      case 'Orders (2)':
      case 'Orders':
        return items.filter((i) => i.category === 'orders');
      case 'Stock Alerts (2)':
      case 'Stock Alerts':
        return items.filter((i) => i.category === 'stock-alerts');
      default:
        return items;
    }
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, unread: false })));
  };

  const handleNotificationClick = (item) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, unread: false } : i))
    );

    if (item.category === 'inspections' || item.type === 'ai') {
      onNavigate('quality-inspection');
    } else if (item.category === 'orders') {
      onNavigate('darkstore-orders');
    } else if (item.category === 'stock-alerts') {
      onNavigate('stock-management');
    }
  };

  const filtered = getFilteredItems();

  return (
    <div className="animate-fade-in">
      <div className="content-card" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`tab-btn ${activeTab === 'All' ? 'active' : ''}`}
              onClick={() => setActiveTab('All')}
            >
              All
            </button>
            <button
              className={`tab-btn ${activeTab === 'Unread (5)' ? 'active' : ''}`}
              onClick={() => setActiveTab('Unread (5)')}
            >
              Unread (5)
            </button>
            <button
              className={`tab-btn ${activeTab === 'Inspections (3)' ? 'active' : ''}`}
              onClick={() => setActiveTab('Inspections (3)')}
            >
              Inspections (3)
            </button>
            <button
              className={`tab-btn ${activeTab === 'Orders (2)' ? 'active' : ''}`}
              onClick={() => setActiveTab('Orders (2)')}
            >
              Orders (2)
            </button>
            <button
              className={`tab-btn ${activeTab === 'Stock Alerts (2)' ? 'active' : ''}`}
              onClick={() => setActiveTab('Stock Alerts (2)')}
            >
              Stock Alerts (2)
            </button>
          </div>

          <button
            onClick={markAllRead}
            style={{
              fontSize: '12.5px',
              color: '#2563eb',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Check size={14} /> Mark all as read
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((notif) => {
            const { icon, bg, color } = iconConfig[notif.type] || iconConfig.default;
            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  backgroundColor: notif.unread ? '#ffffff' : '#f8fafc',
                  border: notif.unread ? '1px solid #cbd5e1' : '1px solid #f1f5f9',
                  boxShadow: notif.unread ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = notif.unread ? '#ffffff' : '#f8fafc')
                }
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: bg,
                      color: color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {icon}
                  </div>

                  <div>
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: notif.unread ? 700 : 500,
                        color: notif.unread ? '#0f172a' : '#334155',
                      }}
                    >
                      {notif.title}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '12px', whiteSpace: 'nowrap' }}>
                  <Clock size={13} />
                  <span>{notif.time}</span>
                  {notif.unread && (
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#ea580c',
                        marginLeft: '8px',
                        display: 'inline-block',
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
