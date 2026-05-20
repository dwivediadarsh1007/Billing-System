import React from 'react';
import { FileText, Download, PieChart, Calendar, ChevronRight, Share2, Printer } from 'lucide-react';

const Reports = ({ data }) => {
  const reportTypes = [
    { title: 'Tax & GST Summary', desc: 'Detailed breakdown of collected taxes across all businesses.', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'User Growth Report', desc: 'Platform registration trends and retention analytics.', icon: PieChart, color: 'text-purple-600', bg: 'bg-purple-50' },
    { title: 'Financial Audit', desc: 'Complete system-wide transaction and revenue audit trail.', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Inventory Health', desc: 'Global stock levels and restocking priority report.', icon: Printer, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportTypes.map((report, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all group flex items-start gap-6">
            <div className={`w-16 h-16 rounded-2xl ${report.bg} ${report.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
              <report.icon size={32} />
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-black text-gray-900 mb-2">{report.title}</h4>
              <p className="text-sm text-gray-500 font-medium leading-relaxed mb-6">{report.desc}</p>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl flex items-center gap-2 hover:bg-black transition-colors">
                  <Download size={14} /> Download PDF
                </button>
                <button className="px-4 py-2 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-xl flex items-center gap-2 hover:bg-gray-50 transition-colors">
                  <Share2 size={14} /> Share
                </button>
              </div>
            </div>
            <ChevronRight className="text-gray-200 group-hover:text-blue-500 transition-colors" />
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tighter">Archived System Reports</h3>
        <div className="space-y-4">
          {[
            { date: 'Oct 2023', name: 'Annual SaaS Performance Audit', size: '4.2 MB' },
            { date: 'Sep 2023', name: 'Quarterly GST Compliance Package', size: '2.8 MB' },
            { date: 'Aug 2023', name: 'Global Merchant Transaction History', size: '12.5 MB' },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{item.date}</div>
                <span className="text-sm font-bold text-gray-700 group-hover:text-blue-600 transition-colors">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-gray-400">{item.size}</span>
                <Download size={18} className="text-gray-300 group-hover:text-blue-500" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;
