import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  CreditCard, 
  History as HistoryIcon, 
  FileText, 
  BarChart3, 
  Settings as SettingsIcon,
  Sun, 
  Moon, 
  Menu, 
  X,
  Sprout
} from 'lucide-react';
import { cn } from './lib/utils';
import { Dashboard } from './components/Dashboard';
import { Products } from './components/Products';
import { Farmers } from './components/Farmers';
import { Billing } from './components/Billing';
import { History } from './components/History';
import { Sales } from './components/Sales';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import type { Product, Farmer, Invoice, Transaction, ShopSettings } from './types';

// Mock Data Definitions
const MOCK_PRODUCTS: Product[] = [
  { id: 'prod-1', name: 'Urea Fertilizer', category: 'Fertilizer', brand: 'IFFCO', unit: 'Bag', mrp: 350, sellingPrice: 300, discount: 0, stock: 150, minStockAlert: 20 },
  { id: 'prod-2', name: 'DAP Fertilizer', category: 'Fertilizer', brand: 'IFFCO', unit: 'Bag', mrp: 1350, sellingPrice: 1200, discount: 0, stock: 80, minStockAlert: 15 },
  { id: 'prod-3', name: 'Chlorpyrifos 20% EC', category: 'Pesticide', brand: 'Bayer', unit: 'Litre', mrp: 450, sellingPrice: 400, discount: 5, stock: 12, minStockAlert: 10 },
  { id: 'prod-4', name: 'Neem Oil Pesticide', category: 'Pesticide', brand: 'Organics', unit: 'Bottle', mrp: 250, sellingPrice: 220, discount: 10, stock: 5, minStockAlert: 8 },
  { id: 'prod-5', name: 'Hybrid Paddy Seeds', category: 'Seeds', brand: 'Pioneer', unit: 'Packet', mrp: 850, sellingPrice: 780, discount: 0, stock: 45, minStockAlert: 10 }
];

const MOCK_FARMERS: Farmer[] = [
  { id: 'farmer-1', name: 'Ramesh Kumar', mobile: '9876543210', village: 'Ramapuram', address: 'Ward No 3, Ramapuram Panchayat', aadhaar: '123456789012', outstandingBalance: 4500 },
  { id: 'farmer-2', name: 'Suresh Mehta', mobile: '9823456789', village: 'Gopalpur', address: 'Near Milk Dairy, Gopalpur', aadhaar: '987654321098', outstandingBalance: -1200 },
  { id: 'farmer-3', name: 'Mahesh Singh', mobile: '9123456780', village: 'Kalyanpur', address: 'Main Bazar, Kalyanpur', aadhaar: '567890123456', outstandingBalance: 0 },
  { id: 'farmer-4', name: 'Rajesh Patel', mobile: '9988776655', village: 'Ramapuram', address: 'Ganesh Temple Road, Ramapuram', aadhaar: '345678901234', outstandingBalance: 15000 }
];

const MOCK_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-260625-1024',
    farmerId: 'farmer-1',
    farmerName: 'Ramesh Kumar',
    farmerMobile: '9876543210',
    farmerVillage: 'Ramapuram',
    items: [
      { productId: 'prod-1', name: 'Urea Fertilizer', brand: 'IFFCO', unit: 'Bag', qty: 10, mrp: 350, price: 300, discountPercent: 0, amount: 3000 }
    ],
    subtotal: 3000,
    discountPercent: 0,
    discountAmount: 0,
    gstPercent: 5,
    gstAmount: 150,
    total: 3150,
    amountPaid: 2150,
    balanceUpdate: 1000,
    previousBalance: 5000,
    newBalance: 6000,
    date: '2026-06-25T11:30:00.000Z'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-260627-4091',
    farmerId: 'farmer-2',
    farmerName: 'Suresh Mehta',
    farmerMobile: '9823456789',
    farmerVillage: 'Gopalpur',
    items: [
      { productId: 'prod-3', name: 'Chlorpyrifos 20% EC', brand: 'Bayer', unit: 'Litre', qty: 2, mrp: 450, price: 400, discountPercent: 5, amount: 760 },
      { productId: 'prod-5', name: 'Hybrid Paddy Seeds', brand: 'Pioneer', unit: 'Packet', qty: 1, mrp: 850, price: 780, discountPercent: 0, amount: 780 }
    ],
    subtotal: 1540,
    discountPercent: 0,
    discountAmount: 0,
    gstPercent: 12,
    gstAmount: 184.8,
    total: 1724.8,
    amountPaid: 2924.8,
    balanceUpdate: -1200,
    previousBalance: 0,
    newBalance: -1200,
    date: '2026-06-27T14:45:00.000Z'
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-260628-9844',
    farmerId: 'farmer-4',
    farmerName: 'Rajesh Patel',
    farmerMobile: '9988776655',
    farmerVillage: 'Ramapuram',
    items: [
      { productId: 'prod-2', name: 'DAP Fertilizer', brand: 'IFFCO', unit: 'Bag', qty: 10, mrp: 1350, price: 1200, discountPercent: 0, amount: 12000 },
      { productId: 'prod-4', name: 'Neem Oil Pesticide', brand: 'Organics', unit: 'Bottle', qty: 10, mrp: 250, price: 220, discountPercent: 10, amount: 1980 }
    ],
    subtotal: 13980,
    discountPercent: 0,
    discountAmount: 0,
    gstPercent: 5,
    gstAmount: 699,
    total: 14679,
    amountPaid: 0,
    balanceUpdate: 14679,
    previousBalance: 321,
    newBalance: 15000,
    date: '2026-06-28T10:15:00.000Z'
  }
];

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', farmerId: 'farmer-1', farmerName: 'Ramesh Kumar', type: 'Sale', amount: 3150, description: 'Purchase under Invoice: INV-260625-1024', date: '2026-06-25T11:30:00.000Z' },
  { id: 'tx-2', farmerId: 'farmer-1', farmerName: 'Ramesh Kumar', type: 'Payment', amount: 1500, description: 'Credit Balance Payment', date: '2026-06-26T09:00:00.000Z' },
  { id: 'tx-3', farmerId: 'farmer-2', farmerName: 'Suresh Mehta', type: 'Sale', amount: 1724.8, description: 'Purchase under Invoice: INV-260627-4091', date: '2026-06-27T14:45:00.000Z' },
  { id: 'tx-4', farmerId: 'farmer-4', farmerName: 'Rajesh Patel', type: 'Sale', amount: 14679, description: 'Purchase under Invoice: INV-260628-9844', date: '2026-06-28T10:15:00.000Z' }
];

const DEFAULT_SETTINGS: ShopSettings = {
  shopName: "AgroMart Agri Input Center",
  tagline: "Quality Pesticides, Fertilizers & Seed Store",
  phone: "+91 98765 43210",
  gstNumber: "27AAAAA1111A1Z1",
  address: "123 Main Bazaar Road,\nNear Gram Panchayat Office,\nRamapuram, AP - 530001"
};

export default function App() {
  // Theme State
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('agromart_dark');
    return saved ? saved === 'true' : false;
  });

  // Core App States
  const [products, setProducts] = useState<Product[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SETTINGS);

  // Router States
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [preselectedFarmerId, setPreselectedFarmerId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Initialize DB
  useEffect(() => {
    const loadOrInit = (key: string, mockData: any) => {
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return mockData;
        }
      } else {
        localStorage.setItem(key, JSON.stringify(mockData));
        return mockData;
      }
    };

    setProducts(loadOrInit('agromart_products', MOCK_PRODUCTS));
    setFarmers(loadOrInit('agromart_farmers', MOCK_FARMERS));
    setInvoices(loadOrInit('agromart_invoices', MOCK_INVOICES));
    setTransactions(loadOrInit('agromart_transactions', MOCK_TRANSACTIONS));
    setSettings(loadOrInit('agromart_settings', DEFAULT_SETTINGS));
  }, []);

  // Theme Syncing
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('agromart_dark', String(isDark));
  }, [isDark]);

  // Handlers - Products CRUD
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const created: Product = {
      ...newProd,
      id: `prod-${Date.now()}`
    };
    const next = [created, ...products];
    setProducts(next);
    localStorage.setItem('agromart_products', JSON.stringify(next));
  };

  const handleUpdateProduct = (updated: Product) => {
    const next = products.map(p => p.id === updated.id ? updated : p);
    setProducts(next);
    localStorage.setItem('agromart_products', JSON.stringify(next));
  };

  const handleDeleteProduct = (id: string) => {
    const next = products.filter(p => p.id !== id);
    setProducts(next);
    localStorage.setItem('agromart_products', JSON.stringify(next));
  };

  // Handlers - Farmers CRUD
  const handleAddFarmer = (newFarmer: Omit<Farmer, 'id' | 'outstandingBalance'>) => {
    const created: Farmer = {
      ...newFarmer,
      id: `farmer-${Date.now()}`,
      outstandingBalance: 0
    };
    const next = [created, ...farmers];
    setFarmers(next);
    localStorage.setItem('agromart_farmers', JSON.stringify(next));
  };

  const handleUpdateFarmer = (updated: Farmer) => {
    const next = farmers.map(f => f.id === updated.id ? updated : f);
    setFarmers(next);
    localStorage.setItem('agromart_farmers', JSON.stringify(next));
  };

  const handleDeleteFarmer = (id: string) => {
    const next = farmers.filter(f => f.id !== id);
    setFarmers(next);
    localStorage.setItem('agromart_farmers', JSON.stringify(next));
  };

  // Payments / Credit ledger logs
  const handleAddPayment = (farmerId: string, amount: number, description: string, date: string) => {
    const farmerObj = farmers.find(f => f.id === farmerId);
    if (!farmerObj) return;

    const previousBalance = farmerObj.outstandingBalance;
    const newBalance = previousBalance - amount;

    // 1. Update farmer balance
    const updatedFarmers = farmers.map(f => {
      if (f.id === farmerId) {
        return { ...f, outstandingBalance: newBalance };
      }
      return f;
    });
    setFarmers(updatedFarmers);
    localStorage.setItem('agromart_farmers', JSON.stringify(updatedFarmers));

    // 2. Create Payment Transaction Log
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      farmerId,
      farmerName: farmerObj.name,
      type: 'Payment',
      amount,
      description: description || 'Payment received on account',
      date: date || new Date().toISOString()
    };
    const updatedTx = [newTx, ...transactions];
    setTransactions(updatedTx);
    localStorage.setItem('agromart_transactions', JSON.stringify(updatedTx));
  };

  // Start billing shortcut
  const handleStartBilling = (farmerId: string) => {
    setPreselectedFarmerId(farmerId);
    setActiveTab('billing');
  };

  // Handlers - Billing (Add Invoice)
  const handleAddInvoice = (newInvoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const invoiceId = `inv-${Date.now()}`;
    const invoiceNumber = `INV-${newInvoice.date.slice(2, 4)}${newInvoice.date.slice(5, 7)}${newInvoice.date.slice(8, 10)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const finalInvoice: Invoice = {
      ...newInvoice,
      id: invoiceId,
      invoiceNumber
    };

    // 1. Save invoice
    const updatedInvoices = [finalInvoice, ...invoices];
    setInvoices(updatedInvoices);
    localStorage.setItem('agromart_invoices', JSON.stringify(updatedInvoices));

    // 2. Update farmer outstanding balance
    const updatedFarmers = farmers.map(f => {
      if (f.id === finalInvoice.farmerId) {
        return {
          ...f,
          outstandingBalance: finalInvoice.newBalance
        };
      }
      return f;
    });
    setFarmers(updatedFarmers);
    localStorage.setItem('agromart_farmers', JSON.stringify(updatedFarmers));

    // 3. Subtract sold product quantities from inventory
    const updatedProducts = products.map(p => {
      const invoiceItem = finalInvoice.items.find(item => item.productId === p.id);
      if (invoiceItem) {
        return {
          ...p,
          stock: Math.max(0, p.stock - invoiceItem.qty)
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    localStorage.setItem('agromart_products', JSON.stringify(updatedProducts));

    // 4. Log Sale Transaction
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      farmerId: finalInvoice.farmerId,
      farmerName: finalInvoice.farmerName,
      type: 'Sale',
      amount: finalInvoice.total,
      description: `Purchase under Invoice: ${invoiceNumber}`,
      date: finalInvoice.date
    };
    const updatedTx = [newTx, ...transactions];
    setTransactions(updatedTx);
    localStorage.setItem('agromart_transactions', JSON.stringify(updatedTx));

    // Clear preselected farmer
    setPreselectedFarmerId(null);
    // Switch to sales tab directory to print/view receipt
    setActiveTab('sales');
  };

  const handleSaveSettings = (newSettings: ShopSettings) => {
    setSettings(newSettings);
    localStorage.setItem('agromart_settings', JSON.stringify(newSettings));
  };

  const handleResetDatabase = () => {
    localStorage.removeItem('agromart_products');
    localStorage.removeItem('agromart_farmers');
    localStorage.removeItem('agromart_invoices');
    localStorage.removeItem('agromart_transactions');
    localStorage.removeItem('agromart_settings');
    window.location.reload();
  };

  const handleImportDatabase = (data: any) => {
    if (data.products) {
      setProducts(data.products);
      localStorage.setItem('agromart_products', JSON.stringify(data.products));
    }
    if (data.farmers) {
      setFarmers(data.farmers);
      localStorage.setItem('agromart_farmers', JSON.stringify(data.farmers));
    }
    if (data.invoices) {
      setInvoices(data.invoices);
      localStorage.setItem('agromart_invoices', JSON.stringify(data.invoices));
    }
    if (data.transactions) {
      setTransactions(data.transactions);
      localStorage.setItem('agromart_transactions', JSON.stringify(data.transactions));
    }
    if (data.settings) {
      setSettings(data.settings);
      localStorage.setItem('agromart_settings', JSON.stringify(data.settings));
    }
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            products={products}
            farmers={farmers}
            invoices={invoices}
            isDark={isDark}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'products':
        return (
          <Products 
            products={products}
            onAdd={handleAddProduct}
            onUpdate={handleUpdateProduct}
            onDelete={handleDeleteProduct}
            isDark={isDark}
          />
        );
      case 'farmers':
        return (
          <Farmers 
            farmers={farmers}
            transactions={transactions}
            onAdd={handleAddFarmer}
            onUpdate={handleUpdateFarmer}
            onDelete={handleDeleteFarmer}
            onAddPayment={handleAddPayment}
            onStartBilling={handleStartBilling}
            isDark={isDark}
          />
        );
      case 'billing':
        return (
          <Billing 
            products={products}
            farmers={farmers}
            invoices={invoices}
            preselectedFarmerId={preselectedFarmerId}
            onAddInvoice={handleAddInvoice}
            onClearPreselected={() => setPreselectedFarmerId(null)}
            isDark={isDark}
          />
        );
      case 'history':
        return (
          <History 
            transactions={transactions}
            isDark={isDark}
          />
        );
      case 'sales':
        return (
          <Sales 
            invoices={invoices}
            settings={settings}
            isDark={isDark}
          />
        );
      case 'reports':
        return (
          <Reports 
            invoices={invoices}
            farmers={farmers}
            products={products}
            isDark={isDark}
          />
        );
      case 'settings':
        return (
          <Settings 
            settings={settings}
            onSave={handleSaveSettings}
            onResetDatabase={handleResetDatabase}
            onImportDatabase={handleImportDatabase}
            isDark={isDark}
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'farmers', label: 'Farmers', icon: Users },
    {
      id: 'billing', label: 'Billing', icon: CreditCard,
      children: [
        { id: 'history', label: 'History', icon: HistoryIcon },
      ]
    },
    { id: 'sales', label: 'Sales', icon: FileText },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className={cn(
      "min-h-screen flex flex-col md:flex-row transition-colors duration-200 overflow-hidden font-sans",
      isDark ? "bg-[#0b0f17] text-slate-100" : "bg-slate-50 text-slate-800"
    )}>
      
      {/* Top Navbar for Mobile Devices (Hidden on medium/large screens) */}
      <header className={cn(
        "flex md:hidden items-center justify-between px-6 py-4 border-b transition-colors shrink-0 print:hidden",
        isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
      )}>
        <div className="flex items-center gap-2">
          <Sprout className="w-6 h-6 text-indigo-500" />
          <span className="font-bold text-lg tracking-tight">AgroMart Hub</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDark(!isDark)}
            className={cn(
              "p-2 rounded-xl border transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] text-yellow-500 hover:bg-[#20293a]" : "bg-slate-100 border-slate-200 text-indigo-650 hover:bg-slate-200"
            )}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={cn(
              "p-2 rounded-xl border transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] hover:bg-[#20293a]" : "bg-slate-100 border-slate-200 hover:bg-slate-200"
            )}
          >
            {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside className={cn(
        "fixed md:sticky top-0 left-0 bottom-0 z-40 w-64 border-r flex flex-col transition-all duration-300 print:hidden shrink-0",
        isDark ? "bg-[#10141d] border-[#1c2331]" : "bg-white border-slate-200",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Sidebar Brand Header */}
        <div className={cn(
          "h-16 px-6 border-b flex items-center justify-between",
          isDark ? "border-[#1c2331]" : "border-slate-200"
        )}>
          <div className="flex items-center gap-2.5">
            <Sprout className="w-6 h-6 text-indigo-500" />
            <span className="font-bold text-lg tracking-tight">AgroMart Hub</span>
          </div>
          {/* Close Sidebar on Mobile */}
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Tabs List */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto styled-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const hasChildren = item.children && item.children.length > 0;
            const isParentOfActive = hasChildren && item.children!.some(c => c.id === activeTab);
            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    if (!hasChildren) {
                      setActiveTab(item.id);
                      setIsSidebarOpen(false);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200",
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : isParentOfActive
                        ? isDark ? "text-slate-200 bg-[#1a202c]" : "text-slate-900 bg-slate-100"
                        : isDark 
                          ? "text-slate-400 hover:text-slate-200 hover:bg-[#1a202c]"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : isParentOfActive ? "text-indigo-500" : "text-slate-400")} />
                  {item.label}
                </button>
                {hasChildren && (
                  <div className="ml-4 mt-1 space-y-1">
                    {item.children!.map((child) => {
                      const ChildIcon = child.icon;
                      const isChildActive = activeTab === child.id;
                      return (
                        <button
                          key={child.id}
                          onClick={() => {
                            setActiveTab(child.id);
                            setIsSidebarOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                            isChildActive
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                              : isDark
                                ? "text-slate-400 hover:text-slate-200 hover:bg-[#1a202c]"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                          )}
                        >
                          <ChildIcon className={cn("w-4 h-4 shrink-0", isChildActive ? "text-white" : "text-slate-400")} />
                          {child.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer with Operator Info & Theme Toggle */}
        <div className={cn(
          "p-4 border-t flex flex-col gap-3",
          isDark ? "border-[#1c2331]" : "border-slate-200"
        )}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-slate-400">Log Operator</span>
              <span className="text-sm font-bold truncate max-w-[120px]">AgroMart Staff</span>
            </div>
            
            {/* Desktop Theme Switcher */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className={cn(
                "hidden md:block p-2.5 rounded-xl border transition-colors",
                isDark 
                  ? "bg-[#1c2331] border-[#2a303f] text-yellow-500 hover:bg-[#20293a]" 
                  : "bg-slate-100 border-slate-200 text-indigo-600 hover:bg-slate-200"
              )}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay to close sidebar on mobile click backdrop */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main App Content Viewport */}
      <main className="flex-1 flex flex-col overflow-hidden min-h-0">
        {renderActiveComponent()}
      </main>

    </div>
  );
}
