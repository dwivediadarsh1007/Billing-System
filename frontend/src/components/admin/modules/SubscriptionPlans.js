import React from 'react';
import { CreditCard, Check, Zap, Shield, Crown, Edit3, Trash2 } from 'lucide-react';

const SubscriptionPlans = ({ data }) => {
  const plans = [
    { 
      name: 'Starter', 
      price: 'rs.0', 
      period: '/month',
      icon: Zap, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      features: ['Up to 50 Invoices', '1 Admin User', 'Email Support', 'Basic Reports']
    },
    { 
      name: 'Professional', 
      price: 'rs.999', 
      period: '/month',
      icon: Shield, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50',
      features: ['Unlimited Invoices', '5 Staff Accounts', 'Priority Support', 'GST Filing Help', 'Custom Branding'],
      popular: true
    },
    { 
      name: 'Enterprise', 
      price: 'rs.2,499', 
      period: '/month',
      icon: Crown, 
      color: 'text-amber-600', 
      bg: 'bg-amber-50',
      features: ['Multi-store Support', 'Dedicated Manager', 'API Access', 'Whitelabel Portal', 'Custom Contracts']
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">SaaS Tiers & Pricing</h3>
          <p className="text-sm text-gray-500 mt-1">Manage public subscription plans and feature sets</p>
        </div>
        <button className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <Zap size={18} /> Create New Tier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {plans.map((plan, i) => (
          <div key={i} className={`relative bg-white rounded-3xl p-8 border ${plan.popular ? 'border-blue-500 shadow-xl shadow-blue-100 scale-105 z-10' : 'border-gray-100 shadow-sm'} flex flex-col`}>
            {plan.popular && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
                Most Popular
              </span>
            )}
            
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-12 h-12 ${plan.bg} ${plan.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                <plan.icon size={24} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-900 uppercase tracking-tighter">{plan.name}</h4>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-gray-900">{plan.price}</span>
                  <span className="text-xs font-bold text-gray-400">{plan.period}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-10 flex-1">
              {plan.features.map((feat, j) => (
                <div key={j} className="flex items-center gap-3 text-sm font-medium text-gray-600">
                  <div className={`p-1 ${plan.bg} ${plan.color} rounded-full`}>
                    <Check size={12} strokeWidth={3} />
                  </div>
                  {feat}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="py-3 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all">
                <Edit3 size={16} /> Edit
              </button>
              <button className="py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all">
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-900 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl shadow-blue-200">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-3xl font-black mb-4">Plan Usage Analytics</h3>
          <p className="text-blue-100 mb-8 font-medium leading-relaxed">
            Monitor how users are distributed across your subscription tiers and identify conversion bottlenecks in real-time.
          </p>
          <div className="flex gap-10">
            <div>
              <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">Active Trials</p>
              <p className="text-3xl font-black">128</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">Paying Customers</p>
              <p className="text-3xl font-black">1,420</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">Churn Rate</p>
              <p className="text-3xl font-black">2.4%</p>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 pointer-events-none">
          <CreditCard size={300} strokeWidth={1} />
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPlans;
