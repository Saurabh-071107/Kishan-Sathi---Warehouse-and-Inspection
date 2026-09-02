import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../services/api';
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
  const [activeTab, setActiveTab] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await getNotifications();
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setItems(list);
      } catch (err) {
        console.error('Failed to load notifications', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifs();
  }, []);

  const unreadCount = items.filter((i) => i.unread || i.is_read === 0 || i.is_read === false).length;
  const inspectionsCount = items.filter((i) => i.category === 'inspections' || i.type === 'ai').length;
  const ordersCount = items.filter((i) => i.category === 'orders' || i.type === 'order').length;
  const alertsCount = items.filter((i) => i.category === 'stock-alerts' || i.type === 'alert').length;

  const getFilteredItems = () => {
    switch (activeTab) {
      case 'unread':
        return items.filter((i) => i.unread || i.is_read === 0 || i.is_read === false);
      case 'inspections':
        return items.filter((i) => i.category === 'inspections' || i.type === 'ai');
      case 'orders':
        return items.filter((i) => i.category === 'orders' || i.type === 'order');
      case 'stock-alerts':
        return items.filter((i) => i.category === 'stock-alerts' || i.type === 'alert');
      default:
        return items;
    }
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((i) => ({ ...i, unread: false, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (item) => {
    if (item.unread || item.is_read === 0) {
      try {
        await markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, unread: false, is_read: 1 } : i))
        );
      } catch (err) {
        console.error(err);
      }
    }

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
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All {items.length > 0 ? `(${items.length})` : ''}
            </button>
            <button
              className={`tab-btn ${activeTab === 'unread' ? 'active' : ''}`}
              onClick={() => setActiveTab('unread')}
            >
              Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
            </button>
            <button
              className={`tab-btn ${activeTab === 'inspections' ? 'active' : ''}`}
              onClick={() => setActiveTab('inspections')}
            >
              Inspections {inspectionsCount > 0 ? `(${inspectionsCount})` : ''}
            </button>
            <button
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Orders {ordersCount > 0 ? `(${ordersCount})` : ''}
            </button>
            <button
              className={`tab-btn ${activeTab === 'stock-alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('stock-alerts')}
            >
              Stock Alerts {alertsCount > 0 ? `(${alertsCount})` : ''}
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
          {loading ? (
            <p style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Loading notifications...</p>
          ) : filtered.length === 0 ? (
            <p style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No notifications found.</p>
          ) : (
            filtered.map((notif) => {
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
                    <span>{notif.time || notif.created_at}</span>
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
            })
          )}
        </div>
      </div>
    </div>
  );
}
