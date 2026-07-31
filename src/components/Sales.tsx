import { useState } from 'react';
import { 
  Search, 
  Eye, 
  Printer, 
  X,
  FileText,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Invoice, ShopSettings } from '../types';

interface SalesProps {
  invoices: Invoice[];
  settings: ShopSettings;
  isDark?: boolean;
}

export function Sales({ invoices, settings, isDark = false }: SalesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const handlePrint = () => {
    if (!selectedInvoice) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) return;

    const itemRows = selectedInvoice.items.map((item, idx) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${idx + 1}. ${item.name}${item.brand ? ` <span style="color:#94a3b8;font-size:11px;">(${item.brand})</span>` : ''}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.qty} ${item.unit}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">₹${item.price.toFixed(2)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.discountPercent > 0 ? item.discountPercent + '%' : '—'}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">₹${item.amount.toFixed(2)}</td>
      </tr>
    `).join('');

    const formattedDate = new Date(selectedInvoice.date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
    });

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Invoice - ${selectedInvoice.invoiceNumber}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #1e293b; background: #fff; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
    .shop-name { font-size: 22px; font-weight: 800; color: #4f46e5; }
    .shop-tagline { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-top: 3px; }
    .shop-address { font-size: 11px; color: #94a3b8; margin-top: 8px; line-height: 1.5; white-space: pre-line; }
    .invoice-meta { text-align: right; }
    .invoice-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; }
    .invoice-number { font-size: 13px; font-weight: 700; font-family: monospace; color: #4f46e5; margin-top: 4px; }
    .invoice-date { font-size: 11px; color: #94a3b8; margin-top: 6px; }
    .gstin { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #94a3b8; margin-top: 4px; }
    .bill-to { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; }
    .section-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; }
    .bill-name { font-size: 14px; font-weight: 700; color: #1e293b; margin-top: 4px; }
    .bill-info { font-size: 11px; color: #64748b; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    thead tr { background: #f1f5f9; }
    thead th { padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; border-bottom: 2px solid #e2e8f0; }
    .totals { display: flex; justify-content: flex-end; }
    .totals-box { width: 280px; }
    .totals-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 12px; color: #475569; }
    .totals-row.grand { border-top: 2px solid #e2e8f0; padding-top: 8px; font-size: 14px; font-weight: 700; color: #1e293b; }
    .totals-row.paid { color: #059669; font-weight: 600; }
    .balance-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-bottom: 20px; text-align: center; }
    .balance-item .bal-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #94a3b8; display: block; }
    .balance-item .bal-value { font-size: 13px; font-weight: 700; color: #1e293b; display: block; margin-top: 4px; }
    .bal-value.due { color: #e11d48; }
    .bal-value.paid-v { color: #059669; }
    .thank-you { text-align: center; border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 8px; font-size: 12px; color: #94a3b8; font-style: italic; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="shop-name">${settings.shopName}</div>
      <div class="shop-tagline">${settings.tagline || 'Fertilizer & Pesticide Shop'}</div>
      <div class="shop-address">${settings.address || ''}</div>
      <div class="shop-address">Phone: ${settings.phone || ''}</div>
    </div>
    <div class="invoice-meta">
      <div class="invoice-label">Invoice Receipt</div>
      <div class="invoice-number">${selectedInvoice.invoiceNumber}</div>
      <div class="invoice-date">${formattedDate}</div>
      ${settings.gstNumber ? `<div class="gstin">GSTIN: ${settings.gstNumber}</div>` : ''}
    </div>
  </div>

  <div class="bill-to">
    <div class="section-label">Bill To</div>
    <div class="bill-name">${selectedInvoice.farmerName}</div>
    <div class="bill-info">Phone: ${selectedInvoice.farmerMobile} &nbsp;|&nbsp; Village: ${selectedInvoice.farmerVillage}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="text-align:left;"># Product</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Rate</th>
        <th style="text-align:center;">Disc</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>

  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:24px;">
    <div class="balance-grid" style="flex:1;">
      <div class="section-label" style="grid-column:1/-1;text-align:left;margin-bottom:6px;">Balance Summary</div>
      <div class="balance-item"><span class="bal-label">Previous</span><span class="bal-value">₹${selectedInvoice.previousBalance.toLocaleString('en-IN')}</span></div>
      <div class="balance-item"><span class="bal-label">Paid Now</span><span class="bal-value paid-v">₹${selectedInvoice.amountPaid.toLocaleString('en-IN')}</span></div>
      <div class="balance-item"><span class="bal-label">New Balance</span><span class="bal-value ${selectedInvoice.newBalance > 0 ? 'due' : 'paid-v'}">₹${selectedInvoice.newBalance.toLocaleString('en-IN')}</span></div>
    </div>
    <div class="totals-box">
      <div class="totals-row"><span>Subtotal:</span><span>₹${selectedInvoice.subtotal.toFixed(2)}</span></div>
      ${selectedInvoice.discountAmount > 0 ? `<div class="totals-row" style="color:#059669;"><span>Discount (${selectedInvoice.discountPercent}%):</span><span>-₹${selectedInvoice.discountAmount.toFixed(2)}</span></div>` : ''}
      ${selectedInvoice.gstAmount > 0 ? `<div class="totals-row"><span>GST (${selectedInvoice.gstPercent}%):</span><span>₹${selectedInvoice.gstAmount.toFixed(2)}</span></div>` : ''}
      <div class="totals-row grand"><span>Total Bill:</span><span>₹${selectedInvoice.total.toFixed(2)}</span></div>
      <div class="totals-row paid"><span>Amount Paid:</span><span>₹${selectedInvoice.amountPaid.toFixed(2)}</span></div>
    </div>
  </div>

  <div class="thank-you">Thank you for your business! — ${settings.shopName}</div>

  <script>window.onload = function(){ window.print(); }<\/script>
</body>
</html>`;

    printWindow.document.write(html);
    printWindow.document.close();
  };


  // Filter invoices
  const filteredInvoices = invoices.filter(inv => {
    return inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.farmerVillage.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Page Header */}
      <div>
        <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
          Sales Receipts Directory
        </h1>
        <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-505")}>
          Browse, view details, and print invoices generated for buyers.
        </p>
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
            placeholder="Search by invoice number, farmer, village..."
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

      {/* Invoices List Table */}
      <div className={cn(
        "border rounded-2xl shadow-sm overflow-hidden flex flex-col transition-colors", 
        isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
      )}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider transition-colors", 
                isDark ? "bg-[#1c2331]/50 border-[#1e2433] text-slate-400" : "bg-slate-50 border-slate-200 text-slate-505"
              )}>
                <th className="px-6 py-4 font-semibold">Invoice No</th>
                <th className="px-6 py-4 font-semibold">Farmer</th>
                <th className="px-6 py-4 font-semibold">Billing Total</th>
                <th className="px-6 py-4 font-semibold">Amount Paid</th>
                <th className="px-6 py-4 font-semibold">Dues Balance</th>
                <th className="px-6 py-4 font-semibold">Billing Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y transition-colors", isDark ? "divide-[#1e2433]" : "divide-slate-100")}>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <AlertCircle className={cn("w-8 h-8 mx-auto mb-3", isDark ? "text-slate-500" : "text-slate-300")} />
                    <p className={cn("text-base font-medium", isDark ? "text-slate-300" : "text-slate-605")}>No invoices found</p>
                    <p className={cn("text-sm mt-1", isDark ? "text-slate-550" : "text-slate-400")}>Create your first bill on the Billing tab.</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const hasUnpaidDues = inv.total > inv.amountPaid;
                  return (
                    <tr key={inv.id} className={cn("transition-colors", isDark ? "hover:bg-[#1c2331]/20" : "hover:bg-slate-50/50")}>
                      <td className={cn("px-6 py-4 text-sm font-mono font-semibold transition-colors", isDark ? "text-slate-250" : "text-slate-700")}>
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-6 py-4">
                        <div className={cn("font-medium text-sm transition-colors", isDark ? "text-slate-200" : "text-slate-800")}>{inv.farmerName}</div>
                        <div className={cn("text-[10px] transition-colors", isDark ? "text-slate-500" : "text-slate-400")}>{inv.farmerVillage}</div>
                      </td>
                      <td className={cn("px-6 py-4 text-sm font-bold transition-colors", isDark ? "text-indigo-400" : "text-indigo-600")}>
                        ₹{inv.total.toLocaleString('en-IN')}
                      </td>
                      <td className={cn("px-6 py-4 text-sm font-semibold transition-colors", isDark ? "text-emerald-400" : "text-emerald-600")}>
                        ₹{inv.amountPaid.toLocaleString('en-IN')}
                      </td>
                      <td className={cn("px-6 py-4 text-sm font-semibold transition-colors", hasUnpaidDues ? "text-rose-500" : "text-slate-400")}>
                        ₹{(inv.total - inv.amountPaid).toLocaleString('en-IN')}
                      </td>
                      <td className={cn("px-6 py-4 truncate text-xs whitespace-nowrap transition-colors", isDark ? "text-slate-400" : "text-slate-505")}>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(inv.date).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: 'numeric', minute: '2-digit'
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className={cn("p-1.5 rounded-lg border transition-colors flex items-center gap-1 text-xs font-semibold hover:shadow-sm inline-flex", 
                            isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-650"
                          )}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Bill</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Print Layout Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={cn("w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden border flex flex-col max-h-[90vh] transition-colors duration-200 print:absolute print:inset-0 print:border-none print:shadow-none print:max-h-full print:bg-white print:text-black",
            isDark ? "bg-[#151923] border-[#1e2433] text-white" : "bg-white border-slate-200 text-slate-805"
          )}>
            
            {/* Modal Header (Hidden in Print) */}
            <div className={cn("flex items-center justify-between p-6 border-b print:hidden shrink-0", isDark ? "border-[#1e2433]" : "border-slate-200")}>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" />
                Receipt Details
              </h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrint}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Invoice
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className={cn("p-1.5 rounded-lg border transition-colors", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Receipt Printable Contents */}
            <div className="p-8 overflow-y-auto flex-1 space-y-8 print:p-0 print:overflow-visible font-sans bg-white text-black styled-scrollbar">
              
              {/* Receipt Header */}
              <div className="flex justify-between items-start border-b pb-6 border-slate-200">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-indigo-600 print:text-black">{settings.shopName}</h2>
                  <p className="text-xs uppercase tracking-wider font-semibold text-slate-505 mt-0.5">{settings.tagline || "Fertilizer & Pesticide Shop"}</p>
                  <p className="text-xs text-slate-400 mt-2 max-w-sm whitespace-pre-line leading-relaxed">{settings.address}</p>
                  <p className="text-xs text-slate-400 mt-1">Phone: {settings.phone}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400">INVOICE RECEIPT</span>
                  <p className="text-sm font-mono font-bold text-indigo-600 print:text-black mt-1">{selectedInvoice.invoiceNumber}</p>
                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(selectedInvoice.date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: 'numeric', minute: '2-digit'
                    })}
                  </p>
                  {settings.gstNumber && (
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-1">GSTIN: {settings.gstNumber}</p>
                  )}
                </div>
              </div>

              {/* Bill To */}
              <div className="bg-slate-50 p-4 rounded-xl print:p-0 print:bg-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">BILL TO</p>
                <h4 className="text-sm font-bold text-slate-800 print:text-black mt-1">{selectedInvoice.farmerName}</h4>
                <div className="text-xs text-slate-505 print:text-black mt-1 flex flex-wrap gap-x-4">
                  <span>Phone: {selectedInvoice.farmerMobile}</span>
                  <span>Village: {selectedInvoice.farmerVillage}</span>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden print:border-none print:rounded-none">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-505 font-semibold print:bg-white print:border-b-2">
                      <th className="px-4 py-3"># Product</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Rate</th>
                      <th className="px-4 py-3 text-center">Disc</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 print:divide-y-2">
                    {selectedInvoice.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/20">
                        <td className="px-4 py-3 font-medium">
                          {item.name}
                          {item.brand && (
                            <span className="text-[10px] text-slate-400 ml-1.5">({item.brand})</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">{item.qty} {item.unit}</td>
                        <td className="px-4 py-3 text-right">₹{item.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center">{item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}</td>
                        <td className="px-4 py-3 text-right font-semibold">₹{item.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summaries Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Balance Summary */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-white print:border-none print:p-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">BALANCE SUMMARY</p>
                  <div className="grid grid-cols-3 gap-2 text-center mt-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">Previous</span>
                      <span className="font-bold text-slate-700 print:text-black">₹{selectedInvoice.previousBalance.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">Paid</span>
                      <span className="font-bold text-emerald-600">₹{selectedInvoice.amountPaid.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">New Balance</span>
                      <span className={cn("font-bold", selectedInvoice.newBalance > 0 ? "text-rose-600" : "text-emerald-600")}>
                        ₹{selectedInvoice.newBalance.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subtotals breakdown */}
                <div className="space-y-2.5 text-xs text-right ml-auto w-full md:max-w-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-505">Subtotal:</span>
                    <span className="font-semibold">₹{selectedInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  
                  {selectedInvoice.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-650 font-semibold">
                      <span>Discount ({selectedInvoice.discountPercent}%):</span>
                      <span>-₹{selectedInvoice.discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {selectedInvoice.gstAmount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-505">GST ({selectedInvoice.gstPercent}%):</span>
                      <span>₹{selectedInvoice.gstAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm">
                    <span>Total Bill:</span>
                    <span className="text-indigo-650 print:text-black">₹{selectedInvoice.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-650 font-bold">
                    <span>Paid Amount:</span>
                    <span>₹{selectedInvoice.amountPaid.toFixed(2)}</span>
                  </div>
                </div>

              </div>

              {/* Thank you note */}
              <div className="text-center pt-8 border-t border-slate-200 text-xs text-slate-400 font-medium">
                Thank you for your business! — {settings.shopName}
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
