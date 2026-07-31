import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Calendar, 
  TrendingUp, 
  IndianRupee, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Transaction } from '../types';

interface HistoryProps {
  transactions: Transaction[];
  isDark?: boolean;
}

export function History({ transactions, isDark = false }: HistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All'); // 'All', 'Sale', 'Payment'
  const [timeFilter, setTimeFilter] = useState('All'); // 'All', 'Today', 'This Week', 'This Month'

  // Calculations for stats
  const salesCount = transactions.filter(t => t.type === 'Sale').length;
  const paymentsCount = transactions.filter(t => t.type === 'Payment').length;

  const totalSales = transactions
    .filter(t => t.type === 'Sale')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPayments = transactions
    .filter(t => t.type === 'Payment')
    .reduce((sum, t) => sum + t.amount, 0);

  // Time utilities
  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().slice(0, 10);
    return dateStr.startsWith(today);
  };

  const isThisWeek = (dateStr: string) => {
    const txDate = new Date(dateStr);
    const today = new Date();
    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    firstDayOfWeek.setHours(0,0,0,0);
    return txDate >= firstDayOfWeek;
  };

  const isThisMonth = (dateStr: string) => {
    const todayStr = new Date().toISOString().slice(0, 7); // e.g. "2026-06"
    return dateStr.startsWith(todayStr);
  };

  // Filter transactions list
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      tx.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'All' || tx.type === typeFilter;

    let matchesTime = true;
    if (timeFilter === 'Today') matchesTime = isToday(tx.date);
    else if (timeFilter === 'This Week') matchesTime = isThisWeek(tx.date);
    else if (timeFilter === 'This Month') matchesTime = isThisMonth(tx.date);

    return matchesSearch && matchesType && matchesTime;
  });

  const stats = [
    { 
      label: 'Total Transactions', 
      value: filteredTransactions.length, 
      sub: `${salesCount} sales • ${paymentsCount} payments`,
      color: isDark ? 'text-indigo-400' : 'text-indigo-600', 
      bg: isDark ? 'bg-indigo-950/40 border-indigo-900/30' : 'bg-indigo-50 border-indigo-100',
      icon: FileText
    },
    { 
      label: 'Sales Vol (Gross)', 
      value: `₹${totalSales.toLocaleString('en-IN')}`, 
      color: isDark ? 'text-rose-400' : 'text-rose-600', 
      bg: isDark ? 'bg-rose-950/40 border-rose-900/30' : 'bg-rose-50 border-rose-100',
      icon: TrendingUp
    },
    { 
      label: 'Payments Received', 
      value: `₹${totalPayments.toLocaleString('en-IN')}`, 
      color: isDark ? 'text-emerald-400' : 'text-emerald-600', 
      bg: isDark ? 'bg-emerald-950/40 border-emerald-900/30' : 'bg-emerald-50 border-emerald-100',
      icon: IndianRupee
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Page Header */}
      <div>
        <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
          Transaction Audit Log
        </h1>
        <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
          Review a complete history of sales bills and cash payments received from farmers.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              className={cn(
                "p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-colors", 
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
              <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center transition-colors", stat.bg)}>
                <Icon className={cn("w-5 h-5", stat.color)} />
              </div>
            </div>
          );
        })}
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
            placeholder="Search by farmer name or description..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={cn("text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-white border-slate-200 text-slate-700"
            )}
          >
            <option value="All">All Types</option>
            <option value="Sale">Sales (Invoice)</option>
            <option value="Payment">Payments (Cash)</option>
          </select>

          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className={cn("text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors",
              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-white border-slate-200 text-slate-700"
            )}
          >
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
          </select>
        </div>
      </div>

      {/* Transaction List Table */}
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
                <th className="px-6 py-4 font-semibold">Transaction Details</th>
                <th className="px-6 py-4 font-semibold">Farmer</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Date & Time</th>
                <th className="px-6 py-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <AlertCircle className={cn("w-8 h-8 mx-auto mb-3", isDark ? "text-slate-500" : "text-slate-350")} />
                    <p className={cn("text-base font-medium", isDark ? "text-slate-300" : "text-slate-605")}>No transactions found</p>
                    <p className={cn("text-sm mt-1", isDark ? "text-slate-550" : "text-slate-400")}>Transactions list will show details here.</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => {
                  const isSale = tx.type === 'Sale';
                  return (
                    <tr key={tx.id} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/20" : "hover:bg-slate-50/50")}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            isSale 
                              ? (isDark ? "bg-rose-950/40 text-rose-455" : "bg-rose-50 text-rose-600")
                              : (isDark ? "bg-emerald-950/40 text-emerald-455" : "bg-emerald-50 text-emerald-600")
                          )}>
                            {isSale ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className={cn("font-semibold text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>
                              {tx.description}
                            </div>

                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("font-medium text-sm transition-colors", isDark ? "text-slate-300" : "text-slate-700")}>
                          {tx.farmerName}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("px-2.5 py-1 text-xs font-semibold rounded-full border transition-colors",
                          isSale 
                            ? (isDark ? "bg-rose-950/40 text-rose-400 border-rose-900/30" : "bg-rose-50 text-rose-700 border-rose-100") 
                            : (isDark ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/30" : "bg-emerald-50 text-emerald-700 border-emerald-100")
                        )}>
                          {tx.type === 'Sale' ? 'Invoice Bill' : 'Cash Paid'}
                        </span>
                      </td>
                      <td className={cn("px-6 py-4 truncate text-sm whitespace-nowrap transition-colors", isDark ? "text-slate-400" : "text-slate-505")}>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(tx.date).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: 'numeric', minute: '2-digit'
                          })}
                        </span>
                      </td>
                      <td className={cn("px-6 py-4 text-right text-sm font-bold transition-colors", isSale ? "text-rose-500" : "text-emerald-500")}>
                        {isSale ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
