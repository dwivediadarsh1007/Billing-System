import React, { useEffect, useState } from 'react';
import { Download, Moon, Receipt, Save, Settings as SettingsIcon } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const Settings = () => {
  const { user, getUserData, setUserData } = useUser();
  const [settings, setSettings] = useState({
    currency: '₹',
    gstEnabled: true,
    invoicePrefix: 'INV',
    darkMode: false
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      getUserData('settings').then(data => {
        setSettings(prev => ({ ...prev, ...(data || {}) }));
      });
    }
  }, [user]);

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    await setUserData('settings', settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const backupData = async () => {
    const [products, customers, invoices, businessInfo, stockHistory] = await Promise.all([
      getUserData('products'),
      getUserData('customers'),
      getUserData('invoices'),
      getUserData('businessInfo'),
      getUserData('stockHistory')
    ]);
    const blob = new Blob([JSON.stringify({ products, customers, invoices, businessInfo, stockHistory }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-pro-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500">Configure billing defaults, invoice behavior, and backups.</p>
      </div>

      {saved && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
          Settings saved successfully.
        </div>
      )}

      <div className="card space-y-5">
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold">General</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Currency</label>
            <select value={settings.currency} onChange={(event) => updateSetting('currency', event.target.value)} className="input-field">
              <option value="₹">₹ (INR)</option>
              <option value="$">$ (USD)</option>
              <option value="€">€ (EUR)</option>
              <option value="£">£ (GBP)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Invoice Prefix</label>
            <input value={settings.invoicePrefix || ''} onChange={(event) => updateSetting('invoicePrefix', event.target.value.toUpperCase())} className="input-field" />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
          <span className="flex items-center gap-3"><Receipt className="h-5 w-5 text-green-600" /> GST enabled</span>
          <input type="checkbox" checked={!!settings.gstEnabled} onChange={(event) => updateSetting('gstEnabled', event.target.checked)} />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
          <span className="flex items-center gap-3"><Moon className="h-5 w-5 text-purple-600" /> Dark mode preference</span>
          <input type="checkbox" checked={!!settings.darkMode} onChange={(event) => updateSetting('darkMode', event.target.checked)} />
        </label>

        <div className="flex justify-end">
          <button onClick={saveSettings} className="btn-primary flex items-center gap-2">
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">Backup Data</h3>
            <p className="text-sm text-gray-500">Download a JSON backup of products, customers, invoices, profile, and stock history.</p>
          </div>
          <button onClick={backupData} className="btn-secondary flex items-center gap-2">
            <Download className="h-4 w-4" /> Backup
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
