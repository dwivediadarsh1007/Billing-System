import React, { useRef } from 'react';
import { Moon, Sun, Upload, FileText, DollarSign, LogOut, User } from 'lucide-react';

const Header = ({ darkMode, setDarkMode, currency: propCurrency, setCurrency, businessLogo, setBusinessLogo, user, onLogout }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const fileInputRef = useRef(null);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBusinessLogo(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const currencies = [
    { symbol: '₹', name: 'INR' },
    { symbol: '$', name: 'USD' },
    { symbol: '£', name: 'GBP' },
    { symbol: '€', name: 'EUR' }
  ];

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and App Name */}
          <div className="flex items-center space-x-4">
            {businessLogo ? (
              <img 
                src={businessLogo} 
                alt="Business Logo" 
                className="h-10 w-10 object-contain rounded"
              />
            ) : (
              <div className="h-10 w-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Invoice Generator Pro
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {user?.shopName || 'Professional GST Invoicing'}
              </p>
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="flex items-center space-x-2 text-sm">
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-gray-700 dark:text-gray-300">
                {user?.ownerName || 'Guest'}
              </span>
            </div>

            {/* Logo Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Upload Logo"
            >
              <Upload className="h-5 w-5" />
            </button>

            {/* Currency Selector */}
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="appearance-none bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
              >
                {currencies.map((curr) => (
                  <option key={curr.name} value={curr.symbol}>
                    {curr.symbol} {curr.name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <DollarSign className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Toggle Dark Mode"
            >
              {darkMode ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
