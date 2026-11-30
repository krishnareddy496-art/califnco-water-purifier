import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  Wrench, 
  Package, 
  ShieldCheck, 
  ExternalLink 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, counts }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders Feed', icon: ShoppingCart, count: counts.orders },
    { id: 'dealers', label: 'Dealer Desk', icon: Users, count: counts.pendingDealers, badgeColor: 'bg-amber-500' },
    { id: 'services', label: 'Service Desk', icon: Wrench, count: counts.openServices, badgeColor: 'bg-sky-500' },
    { id: 'inventory', label: 'Catalog & Stock', icon: Package, count: counts.products },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base leading-tight tracking-tight">Califnco Pure</h1>
          <span className="text-xs text-sky-400 font-medium">Operations HQ</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="p-3 flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'hover:bg-slate-800/80 hover:text-white text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.count !== undefined && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  isActive ? 'bg-white/20 text-white' : item.badgeColor ? `${item.badgeColor} text-white` : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Sync Status Footer */}
      <div className="p-4 m-3 rounded-xl bg-slate-800/60 border border-slate-800 text-xs">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-200 font-semibold">Real-Time Sync Active</span>
        </div>
        <p className="text-slate-400 leading-relaxed">
          Listening to live app orders, dealer signups, and service calls.
        </p>
      </div>
    </aside>
  );
}
