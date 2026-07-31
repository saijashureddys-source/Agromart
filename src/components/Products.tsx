import { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  AlertTriangle, 
  Filter,
  X,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Product } from '../types';

interface ProductsProps {
  products: Product[];
  onAdd: (product: Omit<Product, 'id'>) => void;
  onUpdate: (product: Product) => void;
  onDelete: (id: string) => void;
  isDark?: boolean;
}

const CATEGORIES = [
  'Fertilizer',
  'Pesticide',
  'Seeds',
  'Machinery',
  'Tools',
  'Other'
];

const UNITS = [
  'Kg',
  'Liter',
  'Packet',
  'Piece',
  'Bag',
  'Bottle'
];

export function Products({ 
  products, 
  onAdd, 
  onUpdate, 
  onDelete, 
  isDark = false 
}: ProductsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState('All'); // 'All', 'Low Stock', 'Normal'
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    batchNumber: '',
    category: 'Fertilizer',
    unit: 'Kg',
    mrp: '',
    sellingPrice: '',
    discount: '0',
    stock: '',
    minStockAlert: '',
    expiryDate: ''
  });

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      brand: '',
      batchNumber: '',
      category: 'Fertilizer',
      unit: 'Kg',
      mrp: '',
      sellingPrice: '',
      discount: '0',
      stock: '',
      minStockAlert: '',
      expiryDate: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      brand: p.brand || '',
      batchNumber: p.batchNumber || '',
      category: p.category,
      unit: p.unit,
      mrp: String(p.mrp),
      sellingPrice: String(p.sellingPrice),
      discount: String(p.discount),
      stock: String(p.stock),
      minStockAlert: String(p.minStockAlert),
      expiryDate: p.expiryDate || ''
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedData = {
      name: formData.name,
      brand: formData.brand,
      batchNumber: formData.batchNumber,
      category: formData.category,
      unit: formData.unit,
      mrp: Number(formData.mrp) || 0,
      sellingPrice: Number(formData.sellingPrice) || 0,
      discount: Number(formData.discount) || 0,
      stock: Number(formData.stock) || 0,
      minStockAlert: Number(formData.minStockAlert) || 0,
      expiryDate: formData.expiryDate || undefined
    };

    if (editingProduct) {
      onUpdate({ ...parsedData, id: editingProduct.id });
    } else {
      onAdd(parsedData);
    }
    handleCloseModal();
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete product "${name}"?`)) {
      onDelete(id);
    }
  };

  // Filters calculation
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.batchNumber && p.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

    const matchesStock = stockFilter === 'All' || 
      (stockFilter === 'Low Stock' && p.stock <= p.minStockAlert) ||
      (stockFilter === 'Normal' && p.stock > p.minStockAlert);

    return matchesSearch && matchesCategory && matchesStock;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
            Inventory Management
          </h1>
          <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
            Add, update, search, and delete your shop inventory products.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-all shrink-0 hover:shadow"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className={cn(
        "p-4 rounded-xl border flex flex-col md:flex-row gap-4 items-center justify-between transition-colors shadow-sm",
        isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
      )}>
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, brand, batch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn("w-full pl-9 pr-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all",
              isDark 
                ? "bg-[#1c2331] border-[#2a303f] text-slate-100 placeholder:text-slate-500 focus:bg-[#1e2433]" 
                : "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:bg-white"
            )}
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className={cn("text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-white border-slate-200 text-slate-700"
            )}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className={cn("text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-white border-slate-200 text-slate-700"
            )}
          >
            <option value="All">All Stock Levels</option>
            <option value="Low Stock">Low Stock Alert</option>
            <option value="Normal">Normal Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className={cn(
        "border rounded-2xl shadow-sm overflow-hidden flex flex-col transition-colors", 
        isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
      )}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider transition-colors", 
                isDark ? "bg-[#1c2331]/50 border-[#1e2433] text-slate-400" : "bg-slate-50 border-slate-200 text-slate-500"
              )}>
                <th className="px-6 py-4 font-semibold">Product Name</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price Details</th>
                <th className="px-6 py-4 font-semibold">Stock</th>
                <th className="px-6 py-4 font-semibold">Expiry</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <AlertCircle className={cn("w-8 h-8 mx-auto mb-3", isDark ? "text-slate-500" : "text-slate-300")} />
                    <p className={cn("text-base font-medium", isDark ? "text-slate-300" : "text-slate-600")}>No products found</p>
                    <p className={cn("text-sm mt-1", isDark ? "text-slate-550" : "text-slate-400")}>Create a new product or adjust filters.</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLowStock = p.stock <= p.minStockAlert;
                  return (
                    <tr key={p.id} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/20" : "hover:bg-slate-50/50")}>
                      <td className="px-6 py-4">
                        <div className={cn("font-semibold text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>{p.name}</div>
                        <div className={cn("text-xs flex gap-2 mt-0.5 transition-colors", isDark ? "text-slate-450" : "text-slate-500")}>
                          <span>Brand: {p.brand || 'N/A'}</span>
                          {p.batchNumber && <span>• Batch: {p.batchNumber}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("px-2.5 py-1 text-xs font-semibold rounded-full border transition-colors",
                          p.category === 'Fertilizer' ? (isDark ? "bg-blue-950/40 text-blue-400 border-blue-900/30" : "bg-blue-50 text-blue-700 border-blue-100") :
                          p.category === 'Pesticide' ? (isDark ? "bg-rose-950/40 text-rose-400 border-rose-900/30" : "bg-rose-50 text-rose-700 border-rose-100") :
                          p.category === 'Seeds' ? (isDark ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/30" : "bg-emerald-50 text-emerald-700 border-emerald-100") :
                          (isDark ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200")
                        )}>
                          {p.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className={cn("text-sm font-semibold transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>
                          ₹{p.sellingPrice}
                          {p.discount > 0 && <span className="text-[10px] text-emerald-500 ml-1.5">({p.discount}% Off)</span>}
                        </div>
                        <div className={cn("text-[10px] transition-colors line-through", isDark ? "text-slate-550" : "text-slate-400")}>
                          MRP: ₹{p.mrp}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={cn("text-sm font-bold transition-colors", 
                            isLowStock ? "text-amber-500" : (isDark ? "text-slate-200" : "text-slate-800")
                          )}>
                            {p.stock} {p.unit}
                          </span>
                          {isLowStock && (
                            <span title="Low stock alert"><AlertTriangle className="w-4 h-4 text-amber-500" /></span>
                          )}
                        </div>
                        <div className={cn("text-[10px] transition-colors", isDark ? "text-slate-550" : "text-slate-400")}>
                          Min Alert: {p.minStockAlert} {p.unit}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap">
                        {p.expiryDate ? (
                          <span className={cn("flex items-center gap-1.5", 
                            new Date(p.expiryDate) <= new Date() ? "text-rose-500 font-bold" : (isDark ? "text-slate-400" : "text-slate-500")
                          )}>
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(p.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className={cn("p-1.5 rounded-lg border transition-colors", 
                              isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-605"
                            )}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(p.id, p.name)}
                            className={cn("p-1.5 rounded-lg border transition-colors", 
                              isDark ? "border-[#2a303f] hover:bg-rose-950/20 text-rose-455" : "border-slate-200 hover:bg-rose-50 text-rose-600"
                            )}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Add / Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={cn("w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden border transition-colors duration-200",
            isDark ? "bg-[#151923] border-[#1e2433] text-white" : "bg-white border-slate-200 text-slate-800"
          )}>
            <div className={cn("flex items-center justify-between p-6 border-b", isDark ? "border-[#1e2433]" : "border-slate-200")}>
              <h3 className="text-lg font-bold">
                {editingProduct ? 'Edit Product Details' : 'Add New Inventory Product'}
              </h3>
              <button 
                onClick={handleCloseModal}
                className={cn("p-1.5 rounded-lg transition-colors", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit}>
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto styled-scrollbar">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Product Name *</label>
                    <input
                      required
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      placeholder="e.g. Urea"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Brand / Manufacturer</label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleFormChange}
                      placeholder="e.g. IFFCO"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleFormChange}
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Batch Number</label>
                    <input
                      type="text"
                      name="batchNumber"
                      value={formData.batchNumber}
                      onChange={handleFormChange}
                      placeholder="e.g. B123"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Packaging Unit *</label>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleFormChange}
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    >
                      {UNITS.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">MRP (₹) *</label>
                    <input
                      required
                      type="number"
                      name="mrp"
                      value={formData.mrp}
                      onChange={handleFormChange}
                      placeholder="300"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Selling Price (₹) *</label>
                    <input
                      required
                      type="number"
                      name="sellingPrice"
                      value={formData.sellingPrice}
                      onChange={handleFormChange}
                      placeholder="280"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Default Discount %</label>
                    <input
                      type="number"
                      name="discount"
                      value={formData.discount}
                      onChange={handleFormChange}
                      placeholder="0"
                      min="0"
                      max="100"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Stock Quantity *</label>
                    <input
                      required
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleFormChange}
                      placeholder="100"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Low Stock Alert at *</label>
                    <input
                      required
                      type="number"
                      name="minStockAlert"
                      value={formData.minStockAlert}
                      onChange={handleFormChange}
                      placeholder="10"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Expiry Date</label>
                    <input
                      type="date"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleFormChange}
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

              </div>

              <div className={cn("p-6 border-t flex justify-end gap-3", isDark ? "border-[#1e2433] bg-[#12151e]" : "border-slate-200 bg-slate-50")}>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className={cn("px-5 py-2 text-sm font-semibold rounded-xl border transition-colors",
                    isDark ? "border-[#2a303f] text-slate-300 hover:bg-[#1c2331]" : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
