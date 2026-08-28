import React, { useState } from 'react';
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
  settings: 'Settings & Profile',
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(5);
  const [verificationCount, setVerificationCount] = useState(12);

  const handleNavigateToInspection = (item) => {
    setSelectedInspection(item);
    setActiveScreen('quality-inspection');
  };

  const handleApprovalSuccess = () => {
    setVerificationCount((prev) => Math.max(0, prev - 1));
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-container">
      <Navbar
        pageTitle={screenTitles[activeScreen] || 'Warehouse Dashboard'}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={() => setIsAuthenticated(false)}
        onNavigate={(scr) => setActiveScreen(scr)}
        unreadCount={unreadNotifications}
      />

      <div className="main-layout">
        <Sidebar
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
          sidebarOpen={sidebarOpen}
          verificationCount={verificationCount}
          notificationCount={unreadNotifications}
        />

        <main className="content-area">
          <div className="page-content">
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
            {activeScreen === 'notifications' && (
              <Notifications onNavigate={(scr) => setActiveScreen(scr)} />
            )}
            {activeScreen === 'reports' && <Reports />}
            {activeScreen === 'settings' && <Settings />}
          </div>

          <footer className="app-footer">
            <p>© 2024 Government of India. All rights reserved. | Farm Produce Warehouse Management System</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
