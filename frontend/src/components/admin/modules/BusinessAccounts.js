import React from 'react';
import { Building2, MapPin, Phone, Globe, ExternalLink, ShieldCheck } from 'lucide-react';

const BusinessAccounts = ({ data }) => {
  const users = data.users || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500">
      {users.map((user) => (
        <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-start justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200">
              <Building2 className="text-white" size={28} />
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase rounded-full">
                SaaS Plus
              </span>
              {user.businessInfo?.gstin && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <ShieldCheck size={10} />
                  GST Verified
                </div>
              )}
            </div>
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-1">{user.shopName || 'Unnamed Business'}</h3>
          <p className="text-sm text-gray-500 mb-6">{user.ownerName}</p>

          <div className="space-y-3 pt-6 border-t border-gray-50">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <MapPin size={16} className="text-gray-400" />
              <span className="truncate">{user.businessInfo?.address || 'No address registered'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Phone size={16} className="text-gray-400" />
              <span>{user.phone || 'No phone number'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Globe size={16} className="text-gray-400" />
              <span className="truncate">{user.email}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-gray-50 p-3 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Invoices</p>
              <p className="text-lg font-bold text-gray-800">
                {data.invoices?.filter(i => i.userId === user.id).length || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Products</p>
              <p className="text-lg font-bold text-gray-800">
                {data.products?.filter(p => p.userId === user.id).length || 0}
              </p>
            </div>
          </div>

          <button className="w-full mt-6 py-3 border border-gray-100 hover:bg-gray-50 text-blue-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all">
            Manage Enterprise <ExternalLink size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default BusinessAccounts;
