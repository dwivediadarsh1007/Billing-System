import React from 'react';
import { Settings as SettingsIcon, Shield, Bell, Globe, Database, Save, Lock, AlertCircle } from 'lucide-react';

const Settings = ({ data }) => {
  const sections = [
    { title: 'Platform Identity', icon: Globe, desc: 'Manage system name, branding, and global contact details.' },
    { title: 'Security & Auth', icon: Lock, desc: 'Configure admin access rules, JWT secrets, and session policies.' },
    { title: 'Database Maintenance', icon: Database, desc: 'Backup schedules, data retention, and system cleanups.' },
    { title: 'Global Notifications', icon: Bell, desc: 'System-wide alerts, email SMTP settings, and webhooks.' },
  ];

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200">
              <SettingsIcon size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">SaaS Global Configuration</h3>
              <p className="text-sm text-gray-500 font-medium">Control core platform behaviors and security</p>
            </div>
          </div>
          <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
            <Save size={18} /> Save All Changes
          </button>
        </div>

        <div className="divide-y divide-gray-50">
          {sections.map((section, i) => (
            <div key={i} className="p-8 hover:bg-blue-50/20 transition-colors cursor-pointer group">
              <div className="flex items-start gap-6">
                <div className="p-4 bg-gray-50 text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 rounded-2xl transition-all">
                  <section.icon size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-lg font-black text-gray-900">{section.title}</h4>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">System Standard</span>
                  </div>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-xl">{section.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-red-50 border border-red-100 rounded-3xl p-8 flex items-start gap-6">
        <div className="p-4 bg-red-100 text-red-600 rounded-2xl">
          <AlertCircle size={28} />
        </div>
        <div className="flex-1">
          <h4 className="text-lg font-black text-red-900">Advanced: Danger Zone</h4>
          <p className="text-sm text-red-600 font-medium mb-6">These operations are irreversible and may disrupt live SaaS operations.</p>
          <div className="flex gap-4">
            <button className="px-5 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors">
              Flush Global Cache
            </button>
            <button className="px-5 py-2.5 bg-white border border-red-200 text-red-600 text-xs font-bold rounded-xl hover:bg-red-50 transition-colors">
              Reset Analytics Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
