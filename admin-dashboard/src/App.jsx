import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardOverview from './pages/DashboardOverview';
import OrdersView from './pages/OrdersView';
import DealersView from './pages/DealersView';
import ServicesView from './pages/ServicesView';
import InventoryView from './pages/InventoryView';
import { adminStore } from './services/store';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [syncError, setSyncError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = adminStore.subscribeAll({
      onOrders: (list) => {
        setOrders(list);
        setLastUpdated(new Date());
        setIsLoading(false);
        setSyncError(null);
      },
      onDealers: (list) => {
        setDealers(list);
        setLastUpdated(new Date());
      },
      onServices: (list) => {
        setServices(list);
        setLastUpdated(new Date());
      },
      onProducts: (list) => {
        setProducts(list);
        setLastUpdated(new Date());
      },
      onError: (err) => {
        setSyncError(err?.message || 'Firestore connection issue');
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await adminStore.updateOrderStatus(orderId, newStatus);
      setLastUpdated(new Date());
    } catch (err) {
      alert('Failed to update order status: ' + err.message);
    }
  };

  const handleUpdateDealerStatus = async (dealerId, newStatus, userId) => {
    try {
      await adminStore.updateDealerStatus(dealerId, newStatus, userId);
      setLastUpdated(new Date());
    } catch (err) {
      alert('Failed to update dealer status: ' + err.message);
    }
  };

  const handleUpdateServiceStatus = async (serviceId, newStatus, technician) => {
    try {
      await adminStore.updateServiceStatus(serviceId, newStatus, technician);
      setLastUpdated(new Date());
    } catch (err) {
      alert('Failed to update service ticket: ' + err.message);
    }
  };

  const handleSaveProduct = async (product) => {
    try {
      await adminStore.saveProduct(product);
      setLastUpdated(new Date());
    } catch (err) {
      alert('Failed to save product: ' + err.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await adminStore.deleteProduct(productId);
      setLastUpdated(new Date());
    } catch (err) {
      alert('Failed to delete product: ' + err.message);
    }
  };

  const pendingDealersCount = dealers.filter((d) => d.status === 'pending').length;
  const openServicesCount = services.filter((s) => s.status === 'open' || s.status === 'assigned').length;

  const data = { orders, dealers, services, products };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        counts={{
          orders: orders.length,
          pendingDealers: pendingDealersCount,
          openServices: openServicesCount,
          products: products.length
        }}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onRefresh={() => setLastUpdated(new Date())}
          lastUpdated={lastUpdated}
          syncError={syncError}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {syncError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                Firestore sync warning: {syncError}
              </div>
            )}

            {isLoading && orders.length === 0 && products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
                Connecting to Cloud Firestore (`califnco-water-purifier-2e361`)...
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <DashboardOverview
                    data={data}
                    setActiveTab={setActiveTab}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                  />
                )}
                {activeTab === 'orders' && (
                  <OrdersView
                    orders={orders}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                  />
                )}
                {activeTab === 'dealers' && (
                  <DealersView
                    dealers={dealers}
                    onUpdateDealerStatus={handleUpdateDealerStatus}
                  />
                )}
                {activeTab === 'services' && (
                  <ServicesView
                    services={services}
                    onUpdateServiceStatus={handleUpdateServiceStatus}
                  />
                )}
                {activeTab === 'inventory' && (
                  <InventoryView
                    products={products}
                    onSaveProduct={handleSaveProduct}
                    onDeleteProduct={handleDeleteProduct}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
