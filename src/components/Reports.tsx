import { useState } from 'react';
import { 
  TrendingUp, 
  IndianRupee, 
  Users, 
  ShoppingBag, 
  TrendingDown, 
  Activity
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Product, Farmer, Invoice } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface ReportsProps {
  invoices: Invoice[];
  farmers: Farmer[];
  products: Product[];
  isDark?: boolean;
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function Reports({ 
  invoices, 
  farmers, 
  products, 
  isDark = false 
}: ReportsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'sales' | 'outstanding' | 'inventory'>('sales');

  // Time filters helper
  // const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  // 1. Sales Report Tab Calculations
  const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalDiscount = invoices.reduce((sum, inv) => sum + inv.discountAmount, 0);
  const totalGST = invoices.reduce((sum, inv) => sum + inv.gstAmount, 0);

  const getMonthlySalesChartData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyDataMap: Record<string, number> = {};
    
    // Initialize current year months
    const currentYear = new Date().getFullYear();
    months.forEach(m => {
      monthlyDataMap[`${m} ${currentYear}`] = 0;
    });

    invoices.forEach(inv => {
      const invDate = new Date(inv.date);
      if (invDate.getFullYear() === currentYear) {
        const monthName = months[invDate.getMonth()];
        const key = `${monthName} ${currentYear}`;
        monthlyDataMap[key] += inv.total;
      }
    });

    return Object.entries(monthlyDataMap).map(([month, amount]) => ({
      month,
      amount
    }));
  };

  const monthlySalesData = getMonthlySalesChartData();

  // 2. Outstanding Tab Calculations
  const debtorFarmers = farmers
    .filter(f => f.outstandingBalance > 0)
    .sort((a, b) => b.outstandingBalance - a.outstandingBalance);

  const totalOutstanding = debtorFarmers.reduce((sum, f) => sum + f.outstandingBalance, 0);

  // 3. Inventory Tab Calculations
  const totalStockItems = products.reduce((sum, p) => sum + p.stock, 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.stock * p.sellingPrice), 0);
  const totalInventoryMRPValue = products.reduce((sum, p) => sum + (p.stock * p.mrp), 0);

  const getCategoryInventoryData = () => {
    const catMap: Record<string, { value: number, count: number }> = {};
    products.forEach(p => {
      if (!catMap[p.category]) {
        catMap[p.category] = { value: 0, count: 0 };
      }
      catMap[p.category].value += p.stock * p.sellingPrice;
      catMap[p.category].count += p.stock;
    });

    return Object.entries(catMap).map(([name, data]) => ({
      name,
      value: Math.round(data.value),
      count: data.count
    }));
  };

  const categoryPieData = getCategoryInventoryData();

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
            Sales & Ledger Analytics
          </h1>
          <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
            Track business growth, farmer dues statement, and asset valuation reports.
          </p>
        </div>

        {/* Tab Selector */}
        <div className={cn("flex border rounded-xl p-1 shrink-0 shadow-sm w-fit",
          isDark ? "bg-[#151923] border-[#2a303f]" : "bg-white border-slate-200"
        )}>
          {[
            { id: 'sales', label: 'Sales Report' },
            { id: 'outstanding', label: 'Outstanding' },
            { id: 'inventory', label: 'Inventory' },
          ].map(subTab => (
            <button
              key={subTab.id}
              onClick={() => setActiveSubTab(subTab.id as any)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200",
                activeSubTab === subTab.id 
                  ? "bg-indigo-650 text-white shadow-sm"
                  : (isDark ? "text-slate-400 hover:text-slate-200" : "text-slate-650 hover:text-slate-900")
              )}
            >
              {subTab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sales Analytics Tab */}
      {activeSubTab === 'sales' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Gross Sales', value: `₹${totalSales.toLocaleString('en-IN')}`, icon: TrendingUp, color: isDark ? 'text-indigo-400' : 'text-indigo-600', bg: isDark ? 'bg-indigo-950/40' : 'bg-indigo-50' },
              { label: 'Transactions Count', value: invoices.length, icon: Activity, color: isDark ? 'text-blue-400' : 'text-blue-600', bg: isDark ? 'bg-blue-950/40' : 'bg-blue-50' },
              { label: 'Total Discounts Given', value: `₹${totalDiscount.toLocaleString('en-IN')}`, icon: TrendingDown, color: 'text-rose-500', bg: isDark ? 'bg-rose-950/40' : 'bg-rose-50' },
              { label: 'GST Collected', value: `₹${totalGST.toLocaleString('en-IN')}`, icon: IndianRupee, color: isDark ? 'text-emerald-400' : 'text-emerald-600', bg: isDark ? 'bg-emerald-950/40' : 'bg-emerald-50' },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className={cn("p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-colors",
                  isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
                )}>
                  <div>
                    <span className={cn("text-xs font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>{card.label}</span>
                    <h3 className={cn("text-xl font-bold mt-1.5 transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>{card.value}</h3>
                  </div>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-colors", isDark ? "border-[#2a303f]" : "border-slate-100", card.bg)}>
                    <Icon className={cn("w-5 h-5", card.color)} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className={cn("p-6 rounded-2xl border shadow-sm flex flex-col justify-between transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <div className="mb-6">
              <h3 className="font-bold text-sm">Monthly Sales Trend</h3>
              <p className="text-xs text-slate-400">Total sales volume breakdown by month in the current calendar year</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySalesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#1e2433" : "#f1f5f9"} />
                  <XAxis dataKey="month" tickLine={false} stroke={isDark ? "#475569" : "#94a3b8"} tick={{ fontSize: 10 }} />
                  <YAxis tickLine={false} stroke={isDark ? "#475569" : "#94a3b8"} tick={{ fontSize: 10 }} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      borderColor: isDark ? '#374151' : '#e2e8f0',
                      color: isDark ? '#f3f4f6' : '#1e293b',
                      fontSize: '11px',
                      borderRadius: '8px'
                    }}
                    formatter={(val) => [`₹${val}`, 'Sales']}
                  />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Outstanding Dues Tab */}
      {activeSubTab === 'outstanding' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Outstanding Dues', value: `₹${totalOutstanding.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-rose-500', bg: isDark ? 'bg-rose-950/40' : 'bg-rose-50' },
              { label: 'Farmers with Dues', value: debtorFarmers.length, icon: Users, color: isDark ? 'text-indigo-400' : 'text-indigo-650', bg: isDark ? 'bg-indigo-950/40' : 'bg-indigo-50' },
              { label: 'Total Registered Farmers', value: farmers.length, icon: Activity, color: isDark ? 'text-emerald-400' : 'text-emerald-600', bg: isDark ? 'bg-emerald-950/40' : 'bg-emerald-50' },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className={cn("p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-colors",
                  isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
                )}>
                  <div>
                    <span className={cn("text-xs font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>{card.label}</span>
                    <h3 className={cn("text-xl font-bold mt-1.5 transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>{card.value}</h3>
                  </div>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-colors", isDark ? "border-[#2a303f]" : "border-slate-100", card.bg)}>
                    <Icon className={cn("w-5 h-5", card.color)} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className={cn("border rounded-2xl shadow-sm overflow-hidden flex flex-col transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm">Dues Statement by Farmer</h3>
              <p className="text-xs text-slate-400">List of farmers with unpaid balances, sorted by highest outstanding dues</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={cn("border-b text-xs uppercase tracking-wider transition-colors", 
                    isDark ? "bg-[#1c2331]/50 border-[#1e2433] text-slate-400" : "bg-slate-50 border-slate-200 text-slate-505"
                  )}>
                    <th className="px-6 py-3 font-semibold">Farmer</th>
                    <th className="px-6 py-3 font-semibold">Village</th>
                    <th className="px-6 py-3 font-semibold">Mobile Number</th>
                    <th className="px-6 py-3 font-semibold text-right">Outstanding Balance</th>
                  </tr>
                </thead>
                <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
                  {debtorFarmers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                        No outstanding dues outstanding from any farmers.
                      </td>
                    </tr>
                  ) : (
                    debtorFarmers.map((f) => (
                      <tr key={f.id} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/10" : "hover:bg-slate-50/50")}>
                        <td className={cn("px-6 py-3.5 font-semibold text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>{f.name}</td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">{f.village}</td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">{f.mobile}</td>
                        <td className="px-6 py-3.5 text-right font-bold text-rose-500 text-sm">
                          ₹{f.outstandingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Valuation Tab */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Inventory Value (Selling)', value: `₹${totalInventoryValue.toLocaleString('en-IN')}`, icon: TrendingUp, color: isDark ? 'text-indigo-400' : 'text-indigo-650', bg: isDark ? 'bg-indigo-950/40' : 'bg-indigo-50' },
              { label: 'Inventory Value (MRP)', value: `₹${totalInventoryMRPValue.toLocaleString('en-IN')}`, icon: IndianRupee, color: isDark ? 'text-emerald-400' : 'text-emerald-600', bg: isDark ? 'bg-emerald-950/40' : 'bg-emerald-50' },
              { label: 'Total Items in Stock', value: totalStockItems, icon: ShoppingBag, color: 'text-blue-500', bg: isDark ? 'bg-blue-950/40' : 'bg-blue-50' },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className={cn("p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-colors",
                  isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
                )}>
                  <div>
                    <span className={cn("text-xs font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>{card.label}</span>
                    <h3 className={cn("text-xl font-bold mt-1.5 transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>{card.value}</h3>
                  </div>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-colors", isDark ? "border-[#2a303f]" : "border-slate-100", card.bg)}>
                    <Icon className={cn("w-5 h-5", card.color)} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Category Breakdown list */}
            <div className={cn("p-6 rounded-2xl border shadow-sm flex flex-col justify-between lg:col-span-2 transition-colors",
              isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
            )}>
              <div className="mb-4">
                <h3 className="font-bold text-sm">Stock Valuation by Category</h3>
                <p className="text-xs text-slate-400">Total count and assets value of stock based on category</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-150 text-slate-550 dark:border-slate-800/50 uppercase font-bold text-[10px]">
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5 text-center">Unit Stock Count</th>
                      <th className="py-2.5 text-right">Selling Assets Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                    {categoryPieData.map((cat, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/20">
                        <td className="py-3 font-semibold flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          {cat.name}
                        </td>
                        <td className="py-3 text-center font-medium text-slate-600 dark:text-slate-350">{cat.count} units</td>
                        <td className="py-3 text-right font-bold">₹{cat.value.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pie Chart display */}
            <div className={cn("p-6 rounded-2xl border shadow-sm flex flex-col items-center justify-center transition-colors",
              isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
            )}>
              <h3 className="font-bold text-sm self-start mb-6">Valuation Share</h3>
              {categoryPieData.length === 0 ? (
                <div className="text-center text-slate-400 text-xs py-8">No inventory available</div>
              ) : (
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryPieData.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `₹${val}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
