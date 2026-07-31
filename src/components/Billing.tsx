import { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  User, 
  ShoppingBag, 
  IndianRupee, 
  AlertCircle, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Product, Farmer, Invoice, InvoiceItem } from '../types';

interface BillingProps {
  products: Product[];
  farmers: Farmer[];
  invoices: Invoice[];
  preselectedFarmerId: string | null;
  onAddInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  onClearPreselected: () => void;
  isDark?: boolean;
}

export function Billing({
  products,
  farmers,
  invoices,
  preselectedFarmerId,
  onAddInvoice,
  onClearPreselected,
  isDark = false
}: BillingProps) {
  
  // 1. Farmer Selection
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>('');
  
  // 2. Product Picker
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [pickerQty, setPickerQty] = useState<string>('1');

  // 3. Invoice Items Draft list
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  
  // 4. Summaries and Paid Amount
  const [overallDiscountPercent, setOverallDiscountPercent] = useState<number>(0);
  const [gstPercent, setGstPercent] = useState<number>(5); // default GST 5%
  const [amountPaid, setAmountPaid] = useState<string>('');

  // 5. Success state
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [lastCreatedInvoiceNumber, setLastCreatedInvoiceNumber] = useState('');

  // Pre-select farmer if redirected from Farmers ledger
  useEffect(() => {
    if (preselectedFarmerId) {
      setSelectedFarmerId(preselectedFarmerId);
      onClearPreselected();
    }
  }, [preselectedFarmerId]);

  const selectedFarmer = farmers.find(f => f.id === selectedFarmerId);

  // Add product to draft invoice table
  const handleAddProduct = () => {
    if (!selectedProductId) return;
    
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    const qty = Number(pickerQty) || 0;
    if (qty <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    // Check stock availability
    const existingDraftItem = invoiceItems.find(item => item.productId === product.id);
    const existingQtyInDraft = existingDraftItem ? existingDraftItem.qty : 0;
    const totalRequired = existingQtyInDraft + qty;

    if (totalRequired > product.stock) {
      alert(`Insufficient stock! Only ${product.stock} ${product.unit} of ${product.name} available.`);
      return;
    }

    if (existingDraftItem) {
      // Update quantity
      setInvoiceItems(prev => prev.map(item => {
        if (item.productId === product.id) {
          const newQty = item.qty + qty;
          const discountAmt = (item.price * newQty) * (item.discountPercent / 100);
          return {
            ...item,
            qty: newQty,
            amount: (item.price * newQty) - discountAmt
          };
        }
        return item;
      }));
    } else {
      // Add new row
      const discountPercent = product.discount || 0;
      const discountAmt = (product.sellingPrice * qty) * (discountPercent / 100);
      const newDraftItem: InvoiceItem = {
        productId: product.id,
        name: product.name,
        brand: product.brand,
        unit: product.unit,
        qty,
        mrp: product.mrp,
        price: product.sellingPrice,
        discountPercent,
        amount: (product.sellingPrice * qty) - discountAmt
      };
      setInvoiceItems(prev => [...prev, newDraftItem]);
    }

    // Reset picker
    setSelectedProductId('');
    setPickerQty('1');
  };

  const handleRemoveItem = (prodId: string) => {
    setInvoiceItems(prev => prev.filter(item => item.productId !== prodId));
  };

  const handleUpdateItemQty = (prodId: string, val: string) => {
    const qty = Number(val) || 0;
    if (qty <= 0) return;

    const product = products.find(p => p.id === prodId);
    if (!product) return;

    if (qty > product.stock) {
      alert(`Only ${product.stock} units are in stock.`);
      return;
    }

    setInvoiceItems(prev => prev.map(item => {
      if (item.productId === prodId) {
        const discountAmt = (item.price * qty) * (item.discountPercent / 100);
        return {
          ...item,
          qty,
          amount: (item.price * qty) - discountAmt
        };
      }
      return item;
    }));
  };

  const handleUpdateItemPrice = (prodId: string, val: string) => {
    const price = Number(val) || 0;
    setInvoiceItems(prev => prev.map(item => {
      if (item.productId === prodId) {
        const discountAmt = (price * item.qty) * (item.discountPercent / 100);
        return {
          ...item,
          price,
          amount: (price * item.qty) - discountAmt
        };
      }
      return item;
    }));
  };

  const handleUpdateItemDiscount = (prodId: string, val: string) => {
    const disc = Math.min(100, Math.max(0, Number(val) || 0));
    setInvoiceItems(prev => prev.map(item => {
      if (item.productId === prodId) {
        const discountAmt = (item.price * item.qty) * (disc / 100);
        return {
          ...item,
          discountPercent: disc,
          amount: (item.price * item.qty) - discountAmt
        };
      }
      return item;
    }));
  };

  // Math calculations
  const subtotal = invoiceItems.reduce((sum, item) => sum + item.amount, 0);
  const discountAmount = subtotal * (overallDiscountPercent / 100);
  const subtotalAfterDiscount = subtotal - discountAmount;
  const gstAmount = subtotalAfterDiscount * (gstPercent / 100);
  const grandTotal = Math.round(subtotalAfterDiscount + gstAmount);

  const previousBalance = selectedFarmer ? selectedFarmer.outstandingBalance : 0;
  const numericAmountPaid = Number(amountPaid) || 0;
  const newBalance = previousBalance + grandTotal - numericAmountPaid;

  const handleCreateBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmer) {
      alert("Please select a farmer.");
      return;
    }
    if (invoiceItems.length === 0) {
      alert("Please add at least one product to the bill.");
      return;
    }

    // Call submit handler in App.tsx
    onAddInvoice({
      farmerId: selectedFarmer.id,
      farmerName: selectedFarmer.name,
      farmerMobile: selectedFarmer.mobile,
      farmerVillage: selectedFarmer.village,
      items: invoiceItems,
      subtotal,
      discountPercent: overallDiscountPercent,
      discountAmount,
      gstPercent,
      gstAmount,
      total: grandTotal,
      amountPaid: numericAmountPaid,
      balanceUpdate: grandTotal - numericAmountPaid,
      previousBalance,
      newBalance,
      date: new Date().toISOString()
    });

    // Capture the invoice number that would be generated
    const dateSuffix = new Date().toISOString().slice(2, 7).replace('-', '');
    const count = invoices.length + 1;
    const invoiceNumber = `INV-${dateSuffix}-${String(count).padStart(5, '0')}`;
    
    setLastCreatedInvoiceNumber(invoiceNumber);
    setShowSuccessAlert(true);
    
    // Clear Form
    setInvoiceItems([]);
    setSelectedFarmerId('');
    setAmountPaid('');
    setOverallDiscountPercent(0);
    setGstPercent(5);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Success Alert Overlay Banner */}
      {showSuccessAlert && (
        <div className={cn(
          "p-4 rounded-xl border flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-4 duration-300",
          isDark ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-800"
        )}>
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">Invoice Saved Successfully!</p>
              <p className="text-xs">Invoice record <span className="font-mono font-bold">{lastCreatedInvoiceNumber}</span> created. Stock levels and farmer outstanding ledger balances have been updated.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowSuccessAlert(false)}
            className="text-xs font-bold underline hover:text-emerald-400 ml-4 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleCreateBillSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Area: Farmer and Product selectors + list table */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Select Farmer */}
          <div className={cn(
            "p-6 rounded-2xl border shadow-sm space-y-4 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <User className="w-4 h-4 text-indigo-500" />
              1. Customer Farmer Account
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <select
                  required
                  value={selectedFarmerId}
                  onChange={(e) => setSelectedFarmerId(e.target.value)}
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                >
                  <option value="">-- Choose a farmer --</option>
                  {farmers.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.village})</option>
                  ))}
                </select>
              </div>

              {selectedFarmer && (
                <div className={cn("p-3 rounded-xl border text-xs grid grid-cols-2 gap-2 transition-colors",
                  isDark ? "bg-[#1c2331]/40 border-[#2a303f] text-slate-350" : "bg-slate-50 border-slate-100 text-slate-600"
                )}>
                  <div><span className="font-semibold text-slate-400">Mobile:</span> {selectedFarmer.mobile}</div>
                  <div><span className="font-semibold text-slate-400">Village:</span> {selectedFarmer.village}</div>
                  <div><span className="font-semibold text-slate-400">Aadhaar:</span> {selectedFarmer.aadhaar || 'N/A'}</div>
                  <div>
                    <span className="font-semibold text-slate-400">Outstanding:</span>{' '}
                    <span className={cn("font-bold", selectedFarmer.outstandingBalance > 0 ? "text-rose-500" : "text-emerald-500")}>
                      ₹{selectedFarmer.outstandingBalance.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Add Products */}
          <div className={cn(
            "p-6 rounded-2xl border shadow-sm space-y-4 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <ShoppingBag className="w-4 h-4 text-indigo-500" />
              2. Add Inventory Items
            </h3>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                >
                  <option value="">-- Search and select product --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                      {p.name} ({p.brand || 'No Brand'}) • Stock: {p.stock} {p.unit} • ₹{p.sellingPrice}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-24 shrink-0">
                <input
                  type="number"
                  min="1"
                  value={pickerQty}
                  onChange={(e) => setPickerQty(e.target.value)}
                  placeholder="Qty"
                  className={cn("w-full p-2.5 border rounded-lg text-sm text-center focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                />
              </div>

              <button
                type="button"
                onClick={handleAddProduct}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </div>
          </div>

          {/* Section 3: Draft Invoice Table */}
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
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold w-24">Qty</th>
                    <th className="px-6 py-4 font-semibold w-28">Price (₹)</th>
                    <th className="px-6 py-4 font-semibold w-24">Disc%</th>
                    <th className="px-6 py-4 font-semibold w-28 text-right">Total (₹)</th>
                    <th className="px-6 py-4 font-semibold text-center w-12"></th>
                  </tr>
                </thead>
                <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
                  {invoiceItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center">
                        <AlertCircle className={cn("w-6 h-6 mx-auto mb-2", isDark ? "text-slate-500" : "text-slate-350")} />
                        <p className={cn("text-sm font-semibold", isDark ? "text-slate-400" : "text-slate-505")}>No products added to bill</p>
                      </td>
                    </tr>
                  ) : (
                    invoiceItems.map((item) => (
                      <tr key={item.productId} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/10" : "hover:bg-slate-50/30")}>
                        <td className="px-6 py-3.5">
                          <div className={cn("font-semibold text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>{item.name}</div>
                          {item.brand && (
                            <div className={cn("text-[10px] transition-colors", isDark ? "text-slate-500" : "text-slate-400")}>Brand: {item.brand}</div>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              value={item.qty}
                              onChange={(e) => handleUpdateItemQty(item.productId, e.target.value)}
                              className={cn("w-14 p-1.5 border rounded-lg text-xs text-center focus:outline-none focus:ring-1 focus:ring-indigo-500",
                                isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-white border-slate-200 text-slate-800"
                              )}
                            />
                            <span className={cn("text-xs font-medium", isDark ? "text-slate-400" : "text-slate-505")}>{item.unit}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <input
                            type="number"
                            value={item.price}
                            onChange={(e) => handleUpdateItemPrice(item.productId, e.target.value)}
                            className={cn("w-20 p-1.5 border rounded-lg text-xs text-center focus:outline-none focus:ring-1 focus:ring-indigo-500",
                              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-white border-slate-200 text-slate-800"
                            )}
                          />
                        </td>
                        <td className="px-6 py-3.5">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={item.discountPercent}
                            onChange={(e) => handleUpdateItemDiscount(item.productId, e.target.value)}
                            className={cn("w-14 p-1.5 border rounded-lg text-xs text-center focus:outline-none focus:ring-1 focus:ring-indigo-500",
                              isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-white border-slate-200 text-slate-800"
                            )}
                          />
                        </td>
                        <td className="px-6 py-3.5 text-right text-sm font-bold transition-colors">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.productId)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Area: Bill Calculator & Summary */}
        <div className="space-y-6">
          <div className={cn(
            "p-6 rounded-2xl border shadow-sm space-y-6 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <FileText className="w-4 h-4 text-indigo-500" />
              Bill Calculation
            </h3>

            {/* Subtotal before tax/overall discount */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className={cn(isDark ? "text-slate-400" : "text-slate-500")}>Items Subtotal:</span>
                <span className="font-semibold">₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>

              {/* Overall Discount */}
              <div className="flex items-center justify-between gap-4">
                <span className={cn(isDark ? "text-slate-400" : "text-slate-500")}>Overall Discount %:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={overallDiscountPercent || ''}
                  onChange={(e) => setOverallDiscountPercent(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                  placeholder="0"
                  className={cn("w-20 p-1.5 border rounded-lg text-xs text-center focus:ring-1 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-white border-slate-200 text-slate-800"
                  )}
                />
              </div>

              {/* GST */}
              <div className="flex items-center justify-between gap-4">
                <span className={cn(isDark ? "text-slate-400" : "text-slate-505")}>GST Rate %:</span>
                <select
                  value={gstPercent}
                  onChange={(e) => setGstPercent(Number(e.target.value) || 0)}
                  className={cn("w-20 p-1.5 border rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-200" : "bg-white border-slate-200 text-slate-700"
                  )}
                >
                  <option value="0">0%</option>
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                </select>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between font-bold text-base">
                <span>Grand Total:</span>
                <span className={cn(isDark ? "text-indigo-400" : "text-indigo-600")}>
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Outstanding Summary / Payment */}
            <div className={cn("p-4 rounded-xl border text-sm space-y-3.5 transition-colors",
              isDark ? "bg-[#1c2331]/30 border-[#2a303f]" : "bg-slate-50 border-slate-100"
            )}>
              <div className="flex justify-between text-xs">
                <span className={cn(isDark ? "text-slate-400" : "text-slate-500")}>Farmer Account Previous Balance:</span>
                <span className={cn("font-semibold", previousBalance > 0 ? "text-rose-500" : "text-emerald-500")}>
                  ₹{previousBalance.toLocaleString('en-IN')} {previousBalance < 0 ? 'Cr' : ''}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className={cn(isDark ? "text-slate-400" : "text-slate-500")}>Current Bill Addition:</span>
                <span className="font-semibold text-rose-500">+₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>

              {/* Amount Paid field */}
              <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-slate-250/20">
                <span className="font-bold text-xs">Amount Paid Now (₹):</span>
                <div className="relative w-28 shrink-0">
                  <IndianRupee className="absolute left-2 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="number"
                    min="0"
                    max={grandTotal + (previousBalance > 0 ? previousBalance : 0)}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder="0"
                    className={cn("w-full pl-7 pr-2 py-1.5 border rounded-lg text-xs font-bold text-right focus:ring-1 focus:ring-indigo-500 focus:outline-none",
                      isDark ? "bg-[#151923] border-[#2a303f] text-slate-100" : "bg-white border-slate-200 text-slate-800"
                    )}
                  />
                </div>
              </div>

              <div className="border-t border-slate-250/25 pt-2 flex justify-between font-bold text-xs items-center">
                <span>Farmer Ledger New Balance:</span>
                <span className={cn(newBalance > 0 ? "text-rose-500" : "text-emerald-500")}>
                  ₹{Math.abs(newBalance).toLocaleString('en-IN')} {newBalance < 0 ? 'Cr' : ''}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <button
              type="submit"
              disabled={!selectedFarmerId || invoiceItems.length === 0}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm uppercase tracking-wide py-3.5 px-6 rounded-xl hover:shadow-md transition-all flex justify-center items-center gap-2"
            >
              Create Bill Invoice
            </button>

          </div>
        </div>

      </form>

    </div>
  );
}
