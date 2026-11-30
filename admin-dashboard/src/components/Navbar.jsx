import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default function Navbar({ onRefresh, lastUpdated, syncError }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {syncError ? (
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Firestore Offline
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Firestore Live Sync: Connected
          </span>
        )}
        <span className="text-xs text-slate-400 hidden sm:inline">
          Synced at {lastUpdated.toLocaleTimeString()}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onRefresh}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium"
          title="Manual Refresh"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden sm:inline">Sync Check</span>
        </button>

        <div className="h-5 w-px bg-slate-200" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-xs border border-brand-200">
            AD
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-semibold text-slate-800 leading-none">Operations Head</p>
            <p className="text-[10px] text-slate-400 leading-none mt-1">califnco-water-purifier-2e361</p>
          </div>
        </div>
      </div>
    </header>
  );
}
