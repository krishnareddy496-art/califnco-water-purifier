import React from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  Users, 
  Wrench, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function DashboardOverview({ data, setActiveTab, onUpdateOrderStatus }) {
  const { orders = [], dealers = [], services = [], products = [] } = data;

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingDealers = dealers.filter(d => d.status === 'pending');
  const openServices = services.filter(s => s.status === 'open' || s.status === 'assigned');
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-sky-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-sky-600/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-200">Califnco Operations Control</span>
          <h2 className="text-2xl font-bold mt-1">Water Purifier E-Commerce & Service Command</h2>
          <p className="text-sky-100 text-sm mt-1 max-w-xl">
            Live order processing, wholesale dealer approvals, customer service ticket dispatching, and 50+ item inventory.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('orders')}
            className="px-4 py-2 bg-white text-brand-700 font-semibold rounded-lg text-sm shadow hover:bg-sky-50 transition"
          >
            Manage Orders
          </button>
          <button 
            onClick={() => setActiveTab('dealers')}
            className="px-4 py-2 bg-sky-800/60 border border-sky-400/40 text-white font-semibold rounded-lg text-sm hover:bg-sky-800 transition"
          >
            Review Dealers ({pendingDealers.length})
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Gross Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          change="+18.4%"
          icon={TrendingUp}
          color="emerald"
        />
        <MetricCard
          title="Total Orders"
          value={orders.length}
          change="+12 today"
          icon={ShoppingCart}
          color="brand"
        />
        <MetricCard
          title="Pending Dealers"
          value={pendingDealers.length}
          icon={Users}
          color="amber"
        />
        <MetricCard
          title="Active Service Calls"
          value={openServices.length}
          icon={Wrench}
          color="violet"
        />
      </div>

      {/* Live Recent Orders Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Live Orders Feed</h3>
              <p className="text-xs text-slate-500">Real-time incoming customer & wholesale dealer purchases</p>
            </div>
            <button 
              onClick={() => setActiveTab('orders')}
              className="text-xs text-brand-600 font-semibold hover:text-brand-700 flex items-center gap-1"
            >
              View All ({orders.length}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No orders recorded yet.</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${
                      order.role === 'dealer' ? 'bg-amber-100 text-amber-800' : 'bg-brand-100 text-brand-800'
                    }`}>
                      {order.role === 'dealer' ? 'DLR' : 'CUS'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-800">{order.customerName}</span>
                        <span className="text-xs font-mono text-slate-400">{order.id}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {order.items?.length || 1} items · ₹{(order.totalAmount || 0).toLocaleString('en-IN')} · {order.paymentMethod?.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                      order.orderStatus === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                      order.orderStatus === 'processing' ? 'bg-sky-100 text-sky-800' :
                      order.orderStatus === 'shipped' ? 'bg-indigo-100 text-indigo-800' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {order.orderStatus}
                    </span>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Action Desk */}
        <div className="space-y-6">
          {/* Dealer Applications Box */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-800 text-sm">Dealer Approvals</h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                {pendingDealers.length} Pending
              </span>
            </div>
            {pendingDealers.length === 0 ? (
              <div className="text-xs text-emerald-600 bg-emerald-50 rounded-lg p-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All dealer verification requests are cleared!</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingDealers.slice(0, 3).map((d) => (
                  <div key={d.id} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 text-xs">
                    <div className="font-semibold text-slate-800">{d.companyName}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{d.ownerName} · {d.city}</div>
                    <div className="text-slate-400 font-mono text-[10px] mt-1">GST: {d.gstNumber}</div>
                  </div>
                ))}
                <button
                  onClick={() => setActiveTab('dealers')}
                  className="w-full mt-2 py-1.5 text-xs text-brand-600 font-semibold hover:bg-brand-50 rounded transition text-center"
                >
                  Go to Dealer Verification &rarr;
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-slate-900 rounded-xl p-5 text-white shadow-sm">
            <h4 className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Platform Health</h4>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-300">Catalog SKUs</span>
                <span className="font-semibold text-white">{products.length} Active</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-300">Razorpay Test Gateway</span>
                <span className="font-semibold text-emerald-400">Ready (rzp_test)</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-300">OpenStreetMap Geocoder</span>
                <span className="font-semibold text-emerald-400">Active</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-300">Firebase Firestore</span>
                <span className="font-semibold text-sky-400">Realtime Listener</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
