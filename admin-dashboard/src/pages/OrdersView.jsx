import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  MapPin, 
  Phone, 
  CreditCard, 
  Calendar,
  CheckCircle,
  Truck,
  Package,
  XCircle
} from 'lucide-react';
import { ORDER_STATUSES } from '../config/schema';

export default function OrdersView({ orders = [], onUpdateOrderStatus }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = 
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customerPhone && o.customerPhone.includes(searchTerm));
    
    const matchesRole = roleFilter === 'all' || o.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || o.orderStatus === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Orders Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time customer and wholesale dealer orders with live fulfillment status updates
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by ID, name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 w-60"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-700 font-medium"
          >
            <option value="all">All Channels</option>
            <option value="customer">Customer Orders</option>
            <option value="dealer">Dealer Bulk Orders</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-700 font-medium capitalize"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUSES.map(s => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Customer / Channel</th>
                <th className="px-5 py-3.5">Items & Quantity</th>
                <th className="px-5 py-3.5">Total & Payment</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Fulfillment Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-slate-400">
                    No orders matching criteria. Place an order from the mobile app to see it sync live!
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-slate-900">
                      {order.id}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">{order.customerName}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                          order.role === 'dealer' ? 'bg-amber-100 text-amber-800' : 'bg-brand-50 text-brand-700'
                        }`}>
                          {order.role}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{order.customerPhone}</div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="max-w-xs truncate text-slate-700 font-medium">
                        {order.items?.map(i => `${i.name} (x${i.quantity})`).join(', ') || 'N/A'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Total {order.items?.reduce((s, i) => s + (i.quantity || 1), 0) || 1} units
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900">
                        ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${order.paymentStatus === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                        <span className="text-[11px] text-slate-500 font-medium uppercase">
                          {order.paymentMethod} ({order.paymentStatus})
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                      <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleTimeString()}</div>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer capitalize focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                          order.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          order.orderStatus === 'processing' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                          order.orderStatus === 'shipped' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          order.orderStatus === 'cancelled' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {ORDER_STATUSES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-xs text-slate-400 font-mono">ORDER SUMMARY</span>
                <h3 className="text-lg font-bold text-slate-900">{selectedOrder.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Customer Details */}
            <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-800">Customer:</span>
                <span>{selectedOrder.customerName} ({selectedOrder.role})</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-800">Phone:</span>
                <span>{selectedOrder.customerPhone || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-800">Delivery Address:</span>
                <span className="text-right max-w-xs">
                  {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                </span>
              </div>
              {selectedOrder.razorpayPaymentId && (
                <div className="flex justify-between font-mono">
                  <span className="font-semibold text-slate-800">Razorpay Ref:</span>
                  <span className="text-emerald-700 font-bold">{selectedOrder.razorpayPaymentId}</span>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Purchased Items</h4>
              <div className="space-y-2">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-slate-100 text-xs">
                    <div className="flex items-center gap-2.5">
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded-md" />
                      )}
                      <div>
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <div className="text-slate-400">Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</div>
                      </div>
                    </div>
                    <div className="font-bold text-slate-900">
                      ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="pt-3 border-t flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-600">Total Paid Amount:</span>
              <span className="font-bold text-lg text-brand-600">
                ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
