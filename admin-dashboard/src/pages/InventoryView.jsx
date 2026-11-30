import React, { useState } from 'react';
import { Search, Star, Plus, UploadCloud, Trash2 } from 'lucide-react';
import defaultCatalog from '../config/products.json';

export default function InventoryView({ products = [], onSaveProduct, onDeleteProduct }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSeeding, setIsSeeding] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'purifiers',
    brand: 'Califnco Pure',
    retailPrice: 12999,
    wholesalePrice: 8200,
    minWholesaleQty: 5,
    inStock: 25,
    description: '',
    imageUrl: '/images/products/pur-copper-ro.jpg'
  });

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'purifiers', label: 'RO Purifiers' },
    { id: 'dispensers', label: 'Dispensers' },
    { id: 'pumps', label: 'Booster Pumps' },
    { id: 'filters', label: 'Filters & Cartridges' },
    { id: 'spares', label: 'Spares & Fittings' }
  ];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSeedCatalog = async () => {
    setIsSeeding(true);
    try {
      for (const item of defaultCatalog) {
        await onSaveProduct({ ...item, createdAt: item.createdAt || new Date().toISOString() });
      }
    } finally {
      setIsSeeding(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const id = `${newProd.category.slice(0, 3)}-${Math.floor(100 + Math.random() * 899)}`;
    await onSaveProduct({
      id,
      ...newProd,
      retailPrice: Number(newProd.retailPrice),
      wholesalePrice: Number(newProd.wholesalePrice),
      minWholesaleQty: Number(newProd.minWholesaleQty),
      inStock: Number(newProd.inStock),
      rating: 4.8,
      reviewsCount: 1,
      createdAt: new Date().toISOString()
    });
    setShowAddModal(false);
    setNewProd({
      name: '',
      category: 'purifiers',
      brand: 'Califnco Pure',
      retailPrice: 12999,
      wholesalePrice: 8200,
      minWholesaleQty: 5,
      inStock: 25,
      description: '',
      imageUrl: '/images/products/pur-copper-ro.jpg'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Inventory & Catalog Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {products.length} Firestore SKUs with Retail vs Dealer Wholesale Pricing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 w-52"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-lg flex items-center gap-1 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add SKU
          </button>

          {products.length < 50 && (
            <button
              onClick={handleSeedCatalog}
              disabled={isSeeding}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1 shadow-sm"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              {isSeeding ? 'Syncing 52 Items...' : 'Seed 52 Items'}
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition ${
              selectedCategory === c.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredProducts.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow transition">
            <div>
              <div className="relative h-44 bg-white border-b border-slate-100 overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-full h-full object-contain p-2"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-900/80 text-white backdrop-blur-sm">
                  {p.category}
                </span>
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-white text-slate-800 shadow flex items-center gap-0.5">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  {p.rating}
                </span>
              </div>

              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{p.id} · {p.brand}</span>
                  <button
                    onClick={() => onDeleteProduct?.(p.id)}
                    className="text-slate-300 hover:text-rose-500 transition"
                    title="Delete SKU"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{p.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{p.description}</p>
              </div>
            </div>

            <div className="p-4 pt-0">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Retail (MRP):</span>
                  <span className="font-bold text-slate-800">₹{p.retailPrice?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-emerald-700 font-semibold">
                  <span>Dealer Wholesale:</span>
                  <span>₹{p.wholesalePrice?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                  <span>Min Wholesale: {p.minWholesaleQty} units</span>
                  <span className={`font-medium ${p.inStock < 20 ? 'text-rose-500' : 'text-slate-500'}`}>
                    Stock: {p.inStock}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateProduct} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-base font-bold text-slate-900">Add New Catalog Product</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <input
              required
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="w-full p-2 border rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newProd.category}
                onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                className="p-2 border rounded-lg"
              >
                <option value="purifiers">purifiers</option>
                <option value="dispensers">dispensers</option>
                <option value="pumps">pumps</option>
                <option value="filters">filters</option>
                <option value="spares">spares</option>
              </select>
              <input
                placeholder="Brand"
                value={newProd.brand}
                onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                className="p-2 border rounded-lg"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-500">Retail ₹</label>
                <input type="number" required value={newProd.retailPrice} onChange={(e) => setNewProd({ ...newProd, retailPrice: e.target.value })} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="text-[10px] text-slate-500">Dealer ₹</label>
                <input type="number" required value={newProd.wholesalePrice} onChange={(e) => setNewProd({ ...newProd, wholesalePrice: e.target.value })} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="text-[10px] text-slate-500">Stock</label>
                <input type="number" required value={newProd.inStock} onChange={(e) => setNewProd({ ...newProd, inStock: e.target.value })} className="w-full p-2 border rounded-lg" />
              </div>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Description..."
              value={newProd.description}
              onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
              className="w-full p-2 border rounded-lg"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg font-semibold">Save to Firestore</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
