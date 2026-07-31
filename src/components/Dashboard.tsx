import { 
  TrendingUp, 
  IndianRupee, 
  Users, 
  ShoppingBag, 
  AlertTriangle, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Product, Farmer, Invoice } from '../types';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

interface DashboardProps {
  products: Product[];
  farmers: Farmer[];
  invoices: Invoice[];
  isDark?: boolean;
  onNavigate: (tab: string) => void;
}

export function Dashboard({ 
  products, 
  farmers, 
  invoices, 
  isDark = false,
  onNavigate
}: DashboardProps) {
  
  // Calculate Stats
  const todayStr = new Date().toISOString().slice(0, 10);
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  // 1. Sales Today
  const salesToday = invoices
    .filter(inv => inv.date.startsWith(todayStr))
    .reduce((sum, inv) => sum + inv.total, 0);

  // 2. Monthly Sales
  const salesMonthly = invoices
    .filter(inv => inv.date >= startOfMonth)
    .reduce((sum, inv) => sum + inv.total, 0);

  // 3. Outstanding Dues
  const outstandingFarmers = farmers.filter(f => f.outstandingBalance > 0);
  const totalOutstanding = outstandingFarmers.reduce((sum, f) => sum + f.outstandingBalance, 0);

  // 4. Low stock count
  const lowStockProducts = products.filter(p => p.stock <= p.minStockAlert);

  // 5. Expiring soon (next 30 days)
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  const expiringSoonProducts = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp >= new Date() && exp <= thirtyDaysFromNow;
  });

  // 6. Chart data: Sales - Last 30 Days
  const getSalesChartData = () => {
    const dataMap: Record<string, number> = {};
    
    // Initialize last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      dataMap[dateStr] = 0;
    }

    invoices.forEach(inv => {
      const invDate = new Date(inv.date);
      const dateStr = invDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      if (dataMap[dateStr] !== undefined) {
        dataMap[dateStr] += inv.total;
      }
    });

    return Object.entries(dataMap).map(([date, amount]) => ({
      date,
      amount
    }));
  };

  const chartData = getSalesChartData();

  // 7. Top Products list calculation
  const getTopProducts = () => {
    const salesMap: Record<string, { name: string, brand?: string, qty: number, total: number }> = {};
    
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (!salesMap[item.productId]) {
          salesMap[item.productId] = {
            name: item.name,
            brand: item.brand,
            qty: 0,
            total: 0
          };
        }
        salesMap[item.productId].qty += item.qty;
        salesMap[item.productId].total += item.amount;
      });
    });

    return Object.values(salesMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  };

  const topProducts = getTopProducts();

  const stats = [
    { 
      label: 'Sales Today', 
      value: `₹${salesToday.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 
      color: isDark ? 'text-indigo-400' : 'text-indigo-600', 
      bg: isDark ? 'bg-indigo-950/40 border-indigo-900/30' : 'bg-indigo-50 border-indigo-100',
      icon: TrendingUp,
      action: () => onNavigate('sales')
    },
    { 
      label: 'Monthly Sales', 
      value: `₹${salesMonthly.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 
      color: isDark ? 'text-emerald-400' : 'text-emerald-600', 
      bg: isDark ? 'bg-emerald-950/40 border-emerald-900/30' : 'bg-emerald-50 border-emerald-100',
      icon: IndianRupee,
      action: () => onNavigate('sales')
    },
    { 
      label: 'Outstanding Dues', 
      value: `₹${totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 
      sub: `${outstandingFarmers.length} farmers`,
      color: isDark ? 'text-rose-400' : 'text-rose-600', 
      bg: isDark ? 'bg-rose-950/40 border-rose-900/30' : 'bg-rose-50 border-rose-100',
      icon: Users,
      action: () => onNavigate('farmers')
    },
    { 
      label: 'Total Products', 
      value: products.length, 
      color: isDark ? 'text-blue-400' : 'text-blue-600', 
      bg: isDark ? 'bg-blue-950/40 border-blue-900/30' : 'bg-blue-50 border-blue-100',
      icon: ShoppingBag,
      action: () => onNavigate('products')
    },
    { 
      label: 'Low Stock Alert', 
      value: lowStockProducts.length, 
      color: 'text-amber-500', 
      bg: isDark ? 'bg-amber-950/40 border-amber-900/30' : 'bg-amber-50 border-amber-100',
      icon: AlertTriangle,
      action: () => onNavigate('products')
    },
    { 
      label: 'Expiring Soon', 
      value: expiringSoonProducts.length, 
      sub: 'Next 30 days',
      color: 'text-orange-500', 
      bg: isDark ? 'bg-orange-950/40 border-orange-900/30' : 'bg-orange-50 border-orange-100',
      icon: Calendar,
      action: () => onNavigate('products')
    },
    { 
      label: 'Total Farmers', 
      value: farmers.length, 
      color: isDark ? 'text-teal-400' : 'text-teal-600', 
      bg: isDark ? 'bg-teal-950/40 border-teal-900/30' : 'bg-teal-50 border-teal-100',
      icon: Users,
      action: () => onNavigate('farmers')
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto styled-scrollbar">
      
      {/* Welcome Title */}
      <div>
        <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
          Dashboard Overview
        </h1>
        <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
          Overview of shop activities, billing summaries, and stock alerts.
        </p>
      </div>

      {/* Low Stock Alert Warning Banner */}
      {lowStockProducts.length > 0 && (
        <div className={cn(
          "p-4 rounded-xl border flex items-start gap-3 shadow-sm animate-in fade-in duration-300",
          isDark ? "bg-amber-950/20 border-amber-900/40 text-amber-300" : "bg-amber-50 border-amber-200 text-amber-800"
        )}>
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Low Stock Alert</h4>
            <p className="text-xs mt-1 leading-relaxed">
              The following products are running low (below threshold):{' '}
              {lowStockProducts.map((p, i) => (
                <span key={p.id} className="font-semibold">
                  {p.name} ({p.stock} {p.unit} left){i < lowStockProducts.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.slice(0, 4).map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              onClick={stat.action}
              className={cn(
                "p-6 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200", 
                isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
              )}
            >
              <div className="space-y-1">
                <p className={cn("text-xs font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>{stat.label}</p>
                <p className={cn("text-2xl font-bold mt-1 transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>{stat.value}</p>
                {stat.sub && (
                  <p className={cn("text-[10px] transition-colors mt-0.5", isDark ? "text-slate-500" : "text-slate-400")}>{stat.sub}</p>
                )}
              </div>
              <div className={cn("w-12 h-12 rounded-2xl border flex items-center justify-center transition-colors", stat.bg)}>
                <Icon className={cn("w-6 h-6", stat.color)} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.slice(4).map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              onClick={stat.action}
              className={cn(
                "p-5 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200", 
                isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
              )}
            >
              <div className="space-y-1">
                <p className={cn("text-xs font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>{stat.label}</p>
                <p className={cn("text-xl font-bold mt-1 transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>{stat.value}</p>
                {stat.sub && (
                  <p className={cn("text-[10px] mt-0.5", isDark ? "text-slate-550" : "text-slate-450")}>{stat.sub}</p>
                )}
              </div>
              <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center", stat.bg)}>
                <Icon className={cn("w-5 h-5", stat.color)} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Top Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart */}
        <div className={cn(
          "p-6 rounded-2xl border shadow-sm lg:col-span-2 flex flex-col justify-between transition-colors",
          isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
        )}>
          <div className="mb-6">
            <h3 className={cn("font-bold text-base transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>
              Sales — Last 30 Days
            </h3>
            <p className={cn("text-xs transition-colors", isDark ? "text-slate-500" : "text-slate-400")}>
              Daily revenue timeline of shop sales
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#1e2433" : "#f1f5f9"} />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  stroke={isDark ? "#475569" : "#94a3b8"} 
                  tick={{ fontSize: 10 }}
                />
                <YAxis 
                  tickLine={false} 
                  stroke={isDark ? "#475569" : "#94a3b8"} 
                  tick={{ fontSize: 10 }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    borderColor: isDark ? '#374151' : '#e2e8f0',
                    color: isDark ? '#f3f4f6' : '#1e293b',
                    fontSize: '12px',
                    borderRadius: '8px'
                  }}
                  formatter={(value: any) => [`₹${value}`, 'Sales']}
                />
                <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className={cn(
          "p-6 rounded-2xl border shadow-sm flex flex-col transition-colors",
          isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
        )}>
          <div className="mb-6">
            <h3 className={cn("font-bold text-base transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>
              Top Selling Products
            </h3>
            <p className={cn("text-xs transition-colors", isDark ? "text-slate-500" : "text-slate-400")}>
              Ranked by quantity sold in all transactions
            </p>
          </div>
          <div className="flex-1 space-y-4">
            {topProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <ShoppingBag className={cn("w-8 h-8 mb-2", isDark ? "text-slate-600" : "text-slate-300")} />
                <p className={cn("text-sm font-semibold", isDark ? "text-slate-400" : "text-slate-600")}>No sales recorded yet</p>
                <p className={cn("text-xs mt-0.5", isDark ? "text-slate-550" : "text-slate-450")}>Sales stats will populate here after creating bills.</p>
              </div>
            ) : (
              topProducts.map((prod, index) => (
                <div key={index} className="flex items-center justify-between border-b pb-3 last:border-b-0 last:pb-0 border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className={cn("text-sm font-semibold truncate", isDark ? "text-slate-200" : "text-slate-800")}>
                      {prod.name}
                    </p>
                    <p className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
                      {prod.brand || "Generics"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn("text-sm font-bold", isDark ? "text-indigo-400" : "text-indigo-600")}>
                      {prod.qty} units
                    </p>
                    <p className={cn("text-[10px]", isDark ? "text-slate-550" : "text-slate-450")}>
                      ₹{prod.total.toLocaleString('en-IN')} total
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
