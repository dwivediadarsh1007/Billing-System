import React, { useEffect, useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { UserProvider, useUser } from './contexts/UserContext';
import AdminApp from './components/admin/AdminApp';

function AppContent() {
  const { user, getAllInitialData, setUserData } = useUser();
  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState('₹');
  const [businessLogo, setBusinessLogo] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!user) return;

    getAllInitialData()
      .then(data => {
        if (data?.settings) {
          setCurrency(data.settings.currency || '₹');
          setDarkMode(Boolean(data.settings.darkMode));
          setBusinessLogo(data.settings.businessLogo || null);
        }
      })
      .catch(error => {
        console.error('Error loading initial data:', error);
      });
  }, [user, getAllInitialData]);

  useEffect(() => {
    if (!user) return;

    setUserData('settings', {
      currency,
      darkMode,
      businessLogo
    }).catch(error => {
      console.error('Error saving settings:', error);
    });
  }, [currency, darkMode, businessLogo, user, setUserData]);

  const handleLogin = (userData) => {
    console.log(`Welcome ${userData.ownerName || userData.email}! Logged in successfully.`);
    setActiveTab('dashboard');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />;
}

function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return <AdminApp />;
  }

  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
