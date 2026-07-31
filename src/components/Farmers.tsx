import { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  CreditCard,
  User,
  Phone,
  MapPin,
  FileText,
  IndianRupee,
  Calendar,
  AlertCircle,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Farmer, Transaction } from '../types';

interface FarmersProps {
  farmers: Farmer[];
  transactions: Transaction[];
  onAdd: (farmer: Omit<Farmer, 'id' | 'outstandingBalance'>) => void;
  onUpdate: (farmer: Farmer) => void;
  onDelete: (id: string) => void;
  onAddPayment: (farmerId: string, amount: number, description: string, date: string) => void;
  onStartBilling: (farmerId: string) => void;
  isDark?: boolean;
}

export function Farmers({ 
  farmers, 
  transactions,
  onAdd, 
  onUpdate, 
  onDelete, 
  onAddPayment,
  onStartBilling,
  isDark = false 
}: FarmersProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null);
  
  // Ledger state
  const [selectedFarmerForLedger, setSelectedFarmerForLedger] = useState<Farmer | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Form states - Farmer Profile
  const [profileFormData, setProfileFormData] = useState({
    name: '',
    mobile: '',
    village: '',
    address: '',
    aadhaar: ''
  });

  // Form states - Record Payment
  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    description: 'Cash received on account',
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5)
  });

  const handleOpenAddModal = () => {
    setEditingFarmer(null);
    setProfileFormData({
      name: '',
      mobile: '',
      village: '',
      address: '',
      aadhaar: ''
    });
    setIsProfileModalOpen(true);
  };

  const handleOpenEditModal = (f: Farmer) => {
    setEditingFarmer(f);
    setProfileFormData({
      name: f.name,
      mobile: f.mobile,
      village: f.village,
      address: f.address || '',
      aadhaar: f.aadhaar || ''
    });
    setIsProfileModalOpen(true);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedData = {
      name: profileFormData.name,
      mobile: profileFormData.mobile,
      village: profileFormData.village,
      address: profileFormData.address || undefined,
      aadhaar: profileFormData.aadhaar || undefined
    };

    if (editingFarmer) {
      onUpdate({ ...editingFarmer, ...parsedData });
    } else {
      onAdd(parsedData);
    }
    setIsProfileModalOpen(false);
    setEditingFarmer(null);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete farmer "${name}"? This will not clear their outstanding transaction history.`)) {
      onDelete(id);
    }
  };

  const handleOpenPaymentModal = () => {
    const now = new Date();
    setPaymentFormData({
      amount: '',
      description: 'Cash received on account',
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5)
    });
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmerForLedger) return;

    const amount = Number(paymentFormData.amount) || 0;
    if (amount <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    const combinedDateTime = new Date(`${paymentFormData.date}T${paymentFormData.time || '00:00'}`);
    onAddPayment(
      selectedFarmerForLedger.id,
      amount,
      paymentFormData.description,
      combinedDateTime.toISOString()
    );

    // Refresh selected farmer reference to update balance in Ledger view
    const updatedFarmer = farmers.find(f => f.id === selectedFarmerForLedger.id);
    if (updatedFarmer) {
      // Offset by the newly added amount since the state update is asynchronous
      setSelectedFarmerForLedger({
        ...updatedFarmer,
        outstandingBalance: updatedFarmer.outstandingBalance - amount
      });
    }

    setIsPaymentModalOpen(false);
  };

  // Filters calculation
  const filteredFarmers = farmers.filter(f => {
    return f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.mobile.includes(searchQuery) ||
      f.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.aadhaar && f.aadhaar.includes(searchQuery));
  });

  // Ledger transactions for selected farmer
  const farmerTransactions = selectedFarmerForLedger
    ? transactions.filter(t => t.farmerId === selectedFarmerForLedger.id)
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
            Farmer Ledger Accounts
          </h1>
          <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
            Manage farmer profiles, view individual purchase logs, and record credit payments.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-all shrink-0 hover:shadow"
        >
          <Plus className="w-4 h-4" />
          Add Farmer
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
            placeholder="Search by name, village, mobile, Aadhaar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn("w-full pl-9 pr-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all",
              isDark 
                ? "bg-[#1c2331] border-[#2a303f] text-slate-100 placeholder:text-slate-500 focus:bg-[#1e2433]" 
                : "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:bg-white"
            )}
          />
        </div>
      </div>

      {/* Farmers Table */}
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
                <th className="px-6 py-4 font-semibold">Name & Village</th>
                <th className="px-6 py-4 font-semibold">Contact Info</th>
                <th className="px-6 py-4 font-semibold">Outstanding Balance</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
              {filteredFarmers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <AlertCircle className={cn("w-8 h-8 mx-auto mb-3", isDark ? "text-slate-500" : "text-slate-300")} />
                    <p className={cn("text-base font-medium", isDark ? "text-slate-300" : "text-slate-600")}>No farmers found</p>
                    <p className={cn("text-sm mt-1", isDark ? "text-slate-550" : "text-slate-400")}>Create a new farmer profile to get started.</p>
                  </td>
                </tr>
              ) : (
                filteredFarmers.map((f, i) => {
                  const hasOutstanding = f.outstandingBalance > 0;
                  const hasCredit = f.outstandingBalance < 0;
                  
                  // Compute a simple short ID
                  const shortId = `FM${String(farmers.length - i).padStart(3, '0')}`;

                  return (
                    <tr key={f.id} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/20" : "hover:bg-slate-50/50")}>
                      <td className="px-6 py-4">
                        <div className={cn("font-semibold text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>{f.name}</div>
                        <div className={cn("text-xs flex items-center gap-1.5 mt-0.5 transition-colors", isDark ? "text-slate-500" : "text-slate-400")}>
                          <MapPin className="w-3 h-3" /> {f.village}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={cn("text-sm transition-colors flex items-center gap-1.5", isDark ? "text-slate-300" : "text-slate-700")}>
                          <Phone className="w-3.5 h-3.5 text-slate-400" /> {f.mobile}
                        </div>
                        {f.aadhaar && (
                          <div className={cn("text-[10px] transition-colors mt-0.5", isDark ? "text-slate-550" : "text-slate-450")}>
                            Aadhaar: XXXX-XXXX-{f.aadhaar.slice(-4)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className={cn("text-sm font-bold transition-colors", 
                          hasOutstanding ? "text-rose-500" : hasCredit ? "text-emerald-500" : (isDark ? "text-slate-400" : "text-slate-500")
                        )}>
                          {hasOutstanding ? `₹${f.outstandingBalance.toLocaleString('en-IN')}` :
                           hasCredit ? `₹${Math.abs(f.outstandingBalance).toLocaleString('en-IN')} Cr` :
                           'Cleared'}
                        </div>
                        <div className={cn("text-[10px] transition-colors", isDark ? "text-slate-550" : "text-slate-405")}>
                          {hasOutstanding ? 'Dues Outstanding' : hasCredit ? 'Prepaid Balance' : 'No Balance Dues'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => onStartBilling(f.id)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border dark:border-indigo-900/30 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-colors"
                          >
                            New Bill
                          </button>
                          <button
                            onClick={() => setSelectedFarmerForLedger(f)}
                            className={cn("p-1.5 rounded-lg border transition-colors flex items-center gap-1 text-xs font-semibold", 
                              isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-650"
                            )}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Ledger</span>
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(f)}
                            className={cn("p-1.5 rounded-lg border transition-colors", 
                              isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-605"
                            )}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(f.id, f.name)}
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

      {/* Modal - Add / Edit Farmer Profile */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={cn("w-full max-w-xl rounded-2xl shadow-xl overflow-hidden border transition-colors duration-200",
            isDark ? "bg-[#151923] border-[#1e2433] text-white" : "bg-white border-slate-200 text-slate-800"
          )}>
            <div className={cn("flex items-center justify-between p-6 border-b", isDark ? "border-[#1e2433]" : "border-slate-200")}>
              <h3 className="text-lg font-bold">
                {editingFarmer ? 'Edit Farmer Account' : 'Register New Farmer Profile'}
              </h3>
              <button 
                onClick={() => setIsProfileModalOpen(false)}
                className={cn("p-1.5 rounded-lg transition-colors", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleProfileSubmit}>
              <div className="p-6 space-y-4">
                
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={profileFormData.name}
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Ramesh Kumar"
                    className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                      isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      value={profileFormData.mobile}
                      onChange={(e) => setProfileFormData(prev => ({ ...prev, mobile: e.target.value.replace(/\D/g, '') }))}
                      placeholder="e.g. 9876543210"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Village *</label>
                    <input
                      required
                      type="text"
                      value={profileFormData.village}
                      onChange={(e) => setProfileFormData(prev => ({ ...prev, village: e.target.value }))}
                      placeholder="e.g. Rampur"
                      className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Address</label>
                  <input
                    type="text"
                    value={profileFormData.address}
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="e.g. Landmark, Street Name, Village"
                    className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                      isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Aadhaar Number (Optional)</label>
                  <input
                    type="text"
                    pattern="[0-9]{12}"
                    maxLength={12}
                    value={profileFormData.aadhaar}
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, aadhaar: e.target.value.replace(/\D/g, '') }))}
                    placeholder="e.g. 123456789012 (12 digits)"
                    className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                      isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                    )}
                  />
                </div>

              </div>

              <div className={cn("p-6 border-t flex justify-end gap-3", isDark ? "border-[#1e2433] bg-[#12151e]" : "border-slate-200 bg-slate-50")}>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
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
                  {editingFarmer ? 'Save Changes' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ledger Sliding View Panel */}
      {selectedFarmerForLedger && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm flex justify-end">
          
          {/* Overlay closer */}
          <div className="flex-1" onClick={() => setSelectedFarmerForLedger(null)} />
          
          <div className={cn("w-full max-w-xl h-full flex flex-col shadow-2xl border-l transition-colors duration-200 animate-in slide-in-from-right duration-300",
            isDark ? "bg-[#151923] border-[#1e2433] text-white" : "bg-white border-slate-200 text-slate-800"
          )}>
            
            {/* Header */}
            <div className={cn("p-6 border-b flex items-center justify-between shrink-0", isDark ? "border-[#1e2433]" : "border-slate-200")}>
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-500" />
                  {selectedFarmerForLedger.name}
                </h3>
                <p className={cn("text-xs mt-0.5", isDark ? "text-slate-550" : "text-slate-400")}>
                  Ledger statement • Outstanding: <span className="font-bold text-rose-500">₹{selectedFarmerForLedger.outstandingBalance.toLocaleString('en-IN')}</span>
                </p>
              </div>
              <button 
                onClick={() => setSelectedFarmerForLedger(null)}
                className={cn("p-1.5 rounded-lg border transition-colors", isDark ? "border-[#2a303f] hover:bg-slate-800" : "border-slate-200 hover:bg-slate-100")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actions Bar */}
            <div className={cn("p-4 border-b shrink-0 flex gap-2", isDark ? "border-[#1e2433] bg-[#1c2331]/30" : "border-slate-100 bg-slate-50")}>
              <button
                onClick={handleOpenPaymentModal}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <CreditCard className="w-4 h-4" />
                Record Payment
              </button>
              <button
                onClick={() => {
                  onStartBilling(selectedFarmerForLedger.id);
                  setSelectedFarmerForLedger(null);
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                New Invoice Bill
              </button>
            </div>

            {/* Ledger List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 styled-scrollbar">
              <h4 className={cn("text-xs font-bold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
                Transaction Logs
              </h4>

              {farmerTransactions.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-500">No transactions recorded</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {farmerTransactions.map((tx) => {
                    const isSale = tx.type === 'Sale';
                    return (
                      <div 
                        key={tx.id} 
                        className={cn("p-4 rounded-xl border flex items-center justify-between shadow-sm transition-colors",
                          isDark ? "bg-[#1c2331]/40 border-[#2a303f]" : "bg-white border-slate-100"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center",
                            isSale 
                              ? (isDark ? "bg-rose-950/40 text-rose-455" : "bg-rose-50 text-rose-600")
                              : (isDark ? "bg-emerald-950/40 text-emerald-455" : "bg-emerald-50 text-emerald-600")
                          )}>
                            {isSale ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className={cn("text-sm font-semibold truncate max-w-[220px]", isDark ? "text-slate-200" : "text-slate-800")}>
                              {tx.description}
                            </p>
                            <p className={cn("text-[10px] flex items-center gap-1.5 mt-0.5", isDark ? "text-slate-500" : "text-slate-400")}>
                              <Calendar className="w-3 h-3" />
                              {new Date(tx.date).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric',
                                hour: 'numeric', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={cn("text-sm font-bold", isSale ? "text-rose-500" : "text-emerald-500")}>
                            {isSale ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                          </p>
                          <p className={cn("text-[9px] uppercase tracking-wider font-semibold", isDark ? "text-slate-550" : "text-slate-400")}>
                            {tx.type}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Modal - Record Payment */}
      {isPaymentModalOpen && selectedFarmerForLedger && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-2xl shadow-xl overflow-hidden border transition-colors duration-200",
            isDark ? "bg-[#151923] border-[#1e2433] text-white" : "bg-white border-slate-200 text-slate-800"
          )}>
            <div className={cn("flex items-center justify-between p-6 border-b", isDark ? "border-[#1e2433]" : "border-slate-200")}>
              <div>
                <h3 className="text-lg font-bold">Record Cash Payment</h3>
                <p className={cn("text-xs mt-0.5", isDark ? "text-slate-550" : "text-slate-400")}>
                  Add payment credit for {selectedFarmerForLedger.name}
                </p>
              </div>
              <button 
                onClick={() => setIsPaymentModalOpen(false)}
                className={cn("p-1.5 rounded-lg transition-colors", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handlePaymentSubmit}>
              <div className="p-6 space-y-4">
                
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Amount (₹) *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-2.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      required
                      type="number"
                      value={paymentFormData.amount}
                      onChange={(e) => setPaymentFormData(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="e.g. 500"
                      min="1"
                      className={cn("w-full pl-8 pr-4 p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Date & Time</label>
                  <div className="flex gap-2">
                    <input
                      required
                      type="date"
                      value={paymentFormData.date}
                      onChange={(e) => setPaymentFormData(prev => ({ ...prev, date: e.target.value }))}
                      className={cn("flex-1 p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                    <input
                      required
                      type="time"
                      value={paymentFormData.time}
                      onChange={(e) => setPaymentFormData(prev => ({ ...prev, time: e.target.value }))}
                      className={cn("w-32 p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                        isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Description / Memo</label>
                  <select
                    value={paymentFormData.description}
                    onChange={(e) => setPaymentFormData(prev => ({ ...prev, description: e.target.value }))}
                    className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                      isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                    )}
                  >
                    <option value="Cash received on account">Cash received on account</option>
                    <option value="Online">Online</option>
                  </select>
                </div>

              </div>

              <div className={cn("p-6 border-t flex justify-end gap-3", isDark ? "border-[#1e2433] bg-[#12151e]" : "border-slate-200 bg-slate-50")}>
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className={cn("px-5 py-2 text-sm font-semibold rounded-xl border transition-colors",
                    isDark ? "border-[#2a303f] text-slate-300 hover:bg-[#1c2331]" : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
