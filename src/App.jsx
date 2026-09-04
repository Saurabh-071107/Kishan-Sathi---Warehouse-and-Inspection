import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DarkstoreOrders from './pages/DarkstoreOrders';
import StockManagement from './pages/StockManagement';
import ProduceVerifications from './pages/ProduceVerifications';
import QualityInspection from './pages/QualityInspection';
import FarmerOrders from './pages/FarmerOrders';
import DemandForecast from './pages/DemandForecast';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

import DarkstoreDashboard from './pages/DarkstoreDashboard';
import DarkstoreCustomerOrders from './pages/DarkstoreCustomerOrders';
import DarkstoreStock from './pages/DarkstoreStock';
import DarkstoreWarehouseOrders from './pages/DarkstoreWarehouseOrders';
import DarkstoreDemandForecast from './pages/DarkstoreDemandForecast';
import DarkstoreReports from './pages/DarkstoreReports';
import DarkstoreSettings from './pages/DarkstoreSettings';

import {
  getNotifications,
  getPendingVerifications,
  getDarkstoreCustomerOrders,
  getCurrentUser,
  logoutWarehouse,
  initPortalSession
} from './services/api';

const screenTitles = {
  dashboard: 'Warehouse Dashboard',
  'darkstore-orders': 'Orders from Darkstore',
  'stock-management': 'Stock Management',
  'produce-verifications': 'Farmer Produce Verifications',
  'quality-inspection': 'Quality Inspection & AI Analysis',
  'farmer-orders': 'Farmer Orders (Purchase)',
  'demand-forecast': 'Demand Forecast & Insights',
  reports: 'Reports & Analytics',
  notifications: 'Notifications',
  settings: 'Warehouse Settings & Profile',

  'darkstore-dashboard': 'Darkstore Hub Dashboard',
  'darkstore-customer-orders': 'Customer Territory Orders',
  'darkstore-stock': 'Darkstore Stock Management',
  'darkstore-warehouse-orders': 'Warehouse Restock Orders',
  'darkstore-demand-forecast': 'Darkstore Demand Forecast & AI Insights',
  'darkstore-reports': 'Darkstore Analytics & Reports',
  'darkstore-settings': 'Darkstore & Territory Settings',
};

const darkstoreOnlyScreens = [
  'darkstore-dashboard',
  'darkstore-customer-orders',
  'darkstore-stock',
  'darkstore-warehouse-orders',
  'darkstore-demand-forecast',
  'darkstore-reports',
  'darkstore-settings',
];

const warehouseOnlyScreens = [
  'dashboard',
  'darkstore-orders',
  'stock-management',
  'produce-verifications',
  'quality-inspection',
  'farmer-orders',
  'demand-forecast',
  'reports',
  'settings',
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    if (typeof window !== 'undefined') {
      const urlPortal = new URLSearchParams(window.location.search).get('portal');
      if (urlPortal === 'darkstore') {
        const restored = initPortalSession('darkstore_manager');
        if (restored) return restored;
      } else if (urlPortal === 'warehouse') {
        const restored = initPortalSession('warehouse_manager');
        if (restored) return restored;
      }
    }
    return getCurrentUser();
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => !!currentUser);
  const userRole = currentUser?.role || 'warehouse_manager';
  const isDarkstore = userRole === 'darkstore_manager';

  const [activeScreen, setActiveScreen] = useState(() =>
    isDarkstore ? 'darkstore-dashboard' : 'dashboard'
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [verificationCount, setVerificationCount] = useState(0);
  const [customerOrderCount, setCustomerOrderCount] = useState(0);
  const [restockPrefillCrop, setRestockPrefillCrop] = useState('');

  const fetchBadgeCounts = async () => {
    try {
      const user = getCurrentUser();
      if (!user) return;

      if (user.role === 'darkstore_manager') {
        const [notifsRes, ordersRes] = await Promise.all([
          getNotifications().catch(() => []),
          getDarkstoreCustomerOrders({ status: 'pending' }).catch(() => ({ data: [] })),
        ]);
        const notifsList = Array.isArray(notifsRes?.data) ? notifsRes.data : Array.isArray(notifsRes) ? notifsRes : [];
        const unread = notifsList.filter(n => n.unread || n.is_read === 0 || n.is_read === false).length;
        setUnreadNotifications(unread);
        setCustomerOrderCount((ordersRes.data || []).length);
      } else {
        const [notifsRes, verifsRes] = await Promise.all([
          getNotifications().catch(() => []),
          getPendingVerifications().catch(() => []),
        ]);
        const notifsList = Array.isArray(notifsRes?.data) ? notifsRes.data : Array.isArray(notifsRes) ? notifsRes : [];
        const verifsList = Array.isArray(verifsRes?.data) ? verifsRes.data : Array.isArray(verifsRes) ? verifsRes : [];

        const unread = notifsList.filter(n => n.unread || n.is_read === 0 || n.is_read === false).length;
        setUnreadNotifications(unread);
        setVerificationCount(verifsList.length);
      }
    } catch (_) {}
  };

  useEffect(() => {
    if (isAuthenticated) {
      const user = getCurrentUser();
      setCurrentUser(user);
      if (user?.role === 'darkstore_manager' && !darkstoreOnlyScreens.includes(activeScreen) && activeScreen !== 'notifications') {
        setActiveScreen('darkstore-dashboard');
      } else if (user?.role === 'warehouse_manager' && !warehouseOnlyScreens.includes(activeScreen) && activeScreen !== 'notifications') {
        setActiveScreen('dashboard');
      }
      fetchBadgeCounts();
      const interval = setInterval(fetchBadgeCounts, 15000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, activeScreen]);

  const handleNavigateToInspection = (item) => {
    setSelectedInspection(item);
    setActiveScreen('quality-inspection');
  };

  const handleApprovalSuccess = () => {
    setVerificationCount((prev) => Math.max(0, prev - 1));
  };

  const handleNavigateToRestock = (cropName) => {
    setRestockPrefillCrop(cropName);
    setActiveScreen('darkstore-warehouse-orders');
  };

  const handleLogout = () => {
    logoutWarehouse();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveScreen('dashboard');
  };

  if (!isAuthenticated) {
    return (
      <Login
        onLoginSuccess={() => {
          const user = getCurrentUser();
          setCurrentUser(user);
          setIsAuthenticated(true);
          setActiveScreen(user?.role === 'darkstore_manager' ? 'darkstore-dashboard' : 'dashboard');
          fetchBadgeCounts();
        }}
      />
    );
  }

  return (
    <div className="app-container">
      <Navbar
        pageTitle={screenTitles[activeScreen] || (isDarkstore ? 'Darkstore Operations Hub' : 'Warehouse Dashboard')}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
        onNavigate={(scr) => setActiveScreen(scr)}
        userRole={userRole}
        unreadCount={unreadNotifications}
      />

      <div className="main-layout">
        <Sidebar
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
          sidebarOpen={sidebarOpen}
          userRole={userRole}
          verificationCount={verificationCount}
          notificationCount={unreadNotifications}
          customerOrderCount={customerOrderCount}
        />

        <main className="content-area">
          <div className="page-content">
            {/* Warehouse Screens */}
            {activeScreen === 'dashboard' && (
              <Dashboard onNavigate={(scr) => setActiveScreen(scr)} />
            )}
            {activeScreen === 'darkstore-orders' && <DarkstoreOrders />}
            {activeScreen === 'stock-management' && <StockManagement />}
            {activeScreen === 'produce-verifications' && (
              <ProduceVerifications
                onNavigateToInspection={handleNavigateToInspection}
              />
            )}
            {activeScreen === 'quality-inspection' && (
              <QualityInspection
                inspectionItem={selectedInspection}
                onApprovalSuccess={handleApprovalSuccess}
              />
            )}
            {activeScreen === 'farmer-orders' && <FarmerOrders />}
            {activeScreen === 'demand-forecast' && <DemandForecast />}
            {activeScreen === 'reports' && <Reports />}
            {activeScreen === 'settings' && <Settings />}

            {activeScreen === 'darkstore-dashboard' && (
              <DarkstoreDashboard onNavigate={(scr) => setActiveScreen(scr)} />
            )}
            {activeScreen === 'darkstore-customer-orders' && (
              <DarkstoreCustomerOrders />
            )}
            {activeScreen === 'darkstore-stock' && (
              <DarkstoreStock onNavigateToRestock={handleNavigateToRestock} />
            )}
            {activeScreen === 'darkstore-warehouse-orders' && (
              <DarkstoreWarehouseOrders prefillCrop={restockPrefillCrop} />
            )}
            {activeScreen === 'darkstore-demand-forecast' && (
              <DarkstoreDemandForecast onNavigateToRestock={handleNavigateToRestock} />
            )}
            {activeScreen === 'darkstore-reports' && <DarkstoreReports />}
            {activeScreen === 'darkstore-settings' && <DarkstoreSettings />}

            {activeScreen === 'notifications' && (
              <Notifications onNavigate={(scr) => setActiveScreen(scr)} />
            )}
          </div>

          <footer className="app-footer">
            <p>© 2026 Nexora Rajiv Gandhi Institute of Petroleum Technology. All rights reserved. | {isDarkstore ? 'Kisan Sathi Darkstore Node' : 'Farm Produce Warehouse Management System'}</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
