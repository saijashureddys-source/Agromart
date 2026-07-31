import { useState, useRef } from 'react';
import { 
  Save, 
  Database, 
  Upload, 
  Download, 
  RefreshCw, 
  CheckCircle,
  Building,
  FileCheck
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { ShopSettings } from '../types';

interface SettingsProps {
  settings: ShopSettings;
  onSave: (settings: ShopSettings) => void;
  onResetDatabase: () => void;
  onImportDatabase: (data: any) => void;
  isDark?: boolean;
}

export function Settings({ 
  settings, 
  onSave, 
  onResetDatabase,
  onImportDatabase,
  isDark = false 
}: SettingsProps) {
  const [formData, setFormData] = useState<ShopSettings>({
    shopName: settings.shopName,
    tagline: settings.tagline,
    phone: settings.phone,
    gstNumber: settings.gstNumber,
    address: settings.address
  });

  const [showSaveAlert, setShowSaveAlert] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setShowSaveAlert(true);
    setTimeout(() => {
      setShowSaveAlert(false);
    }, 3000);
  };

  // 1. Backup Database JSON download
  const handleBackup = () => {
    const backupData = {
      products: JSON.parse(localStorage.getItem('agromart_products') || '[]'),
      farmers: JSON.parse(localStorage.getItem('agromart_farmers') || '[]'),
      invoices: JSON.parse(localStorage.getItem('agromart_invoices') || '[]'),
      transactions: JSON.parse(localStorage.getItem('agromart_transactions') || '[]'),
      settings: JSON.parse(localStorage.getItem('agromart_settings') || '{}'),
      backupDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agromart_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 2. Restore Database JSON upload
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed.products || !parsed.farmers || !parsed.settings) {
          alert("Invalid backup file format. Make sure it is an AgroMart backup file.");
          return;
        }

        if (confirm("Are you sure you want to restore from this backup file? This will overwrite your current shop database.")) {
          // Sync to local storage
          localStorage.setItem('agromart_products', JSON.stringify(parsed.products));
          localStorage.setItem('agromart_farmers', JSON.stringify(parsed.farmers));
          localStorage.setItem('agromart_invoices', JSON.stringify(parsed.invoices || []));
          localStorage.setItem('agromart_transactions', JSON.stringify(parsed.transactions || []));
          localStorage.setItem('agromart_settings', JSON.stringify(parsed.settings));
          
          // Trigger callback to refresh central state
          onImportDatabase(parsed);
          alert("Database restored successfully!");
          window.location.reload(); // Reload to refresh layout
        }
      } catch (err) {
        alert("Failed to parse JSON file. Please make sure the file is valid.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto styled-scrollbar">
      
      {/* Save Success Alert */}
      {showSaveAlert && (
        <div className={cn(
          "p-4 rounded-xl border flex items-center gap-3 shadow-sm animate-in fade-in duration-300",
          isDark ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-800"
        )}>
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <span className="text-sm font-bold">Shop configurations saved successfully!</span>
        </div>
      )}

      {/* Page Title */}
      <div>
        <h1 className={cn("text-2xl font-bold tracking-tight transition-colors", isDark ? "text-slate-100" : "text-slate-800")}>
          Shop Configuration Settings
        </h1>
        <p className={cn("text-sm mt-1 transition-colors", isDark ? "text-slate-400" : "text-slate-500")}>
          Edit invoice templates, print header configurations, and database backup routines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Form settings */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className={cn("p-6 rounded-2xl border shadow-sm space-y-6 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <Building className="w-4 h-4 text-indigo-500" />
              Invoice Header Info
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Shop Name *</label>
                <input
                  required
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  placeholder="e.g. AgroMart"
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tagline / Business Nature</label>
                <input
                  type="text"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="e.g. Fertilizer & Pesticide Shop"
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Mobile / Landline Phone *</label>
                <input
                  required
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">GST Registration Number (GSTIN)</label>
                <input
                  type="text"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleChange}
                  placeholder="e.g. 24ABCDE1234F1Z5"
                  className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none",
                    isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  )}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Shop Address *</label>
              <textarea
                required
                name="address"
                rows={3}
                value={formData.address}
                onChange={handleChange}
                placeholder="e.g. Main Chowk, Jasdan, Gujarat"
                className={cn("w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none",
                  isDark ? "bg-[#1c2331] border-[#2a303f] text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                )}
              />
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-all flex items-center gap-2 hover:shadow"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </form>

          {/* Database Backup & Restore */}
          <div className={cn("p-6 rounded-2xl border shadow-sm space-y-6 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <Database className="w-4 h-4 text-indigo-500" />
              Database Utilities
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={handleBackup}
                className={cn("p-4 rounded-xl border flex flex-col items-center gap-2 text-center hover:shadow transition-all group",
                  isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-650"
                )}
              >
                <Download className="w-6 h-6 text-indigo-500 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-bold">Backup Database</span>
                <span className="text-[10px] text-slate-405">Download full JSON snapshot</span>
              </button>

              <button
                type="button"
                onClick={handleImportClick}
                className={cn("p-4 rounded-xl border flex flex-col items-center gap-2 text-center hover:shadow transition-all group",
                  isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-655"
                )}
              >
                <Upload className="w-6 h-6 text-emerald-500 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-bold">Restore Database</span>
                <span className="text-[10px] text-slate-405">Upload and overwrite data</span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
              </button>

              <button
                type="button"
                onClick={onResetDatabase}
                className={cn("p-4 rounded-xl border flex flex-col items-center gap-2 text-center hover:shadow transition-all group",
                  isDark ? "border-[#2a303f] hover:bg-[#1c2331] text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-650"
                )}
              >
                <RefreshCw className="w-6 h-6 text-rose-500 group-hover:rotate-45 transition-transform" />
                <span className="text-xs font-bold text-rose-600">Reset Database</span>
                <span className="text-[10px] text-slate-405">Clear custom values</span>
              </button>
            </div>
          </div>
        </div>

        {/* Invoice Live Header Preview */}
        <div className="space-y-6">
          <div className={cn("p-6 rounded-2xl border shadow-sm space-y-4 transition-colors",
            isDark ? "bg-[#151923] border-[#1e2433]" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-sm font-bold uppercase tracking-wider flex items-center gap-2", isDark ? "text-slate-400" : "text-slate-505")}>
              <FileCheck className="w-4 h-4 text-indigo-500" />
              Live Invoice Header Preview
            </h3>

            <div className="bg-white text-black p-5 border border-slate-200 rounded-xl space-y-3 font-sans shadow-inner">
              <div className="border-b pb-3 text-center">
                <h4 className="text-base font-extrabold text-slate-900 tracking-tight">{formData.shopName || "Shop Name"}</h4>
                <p className="text-[9px] uppercase tracking-wider font-semibold text-slate-505 mt-0.5">{formData.tagline || "Tagline"}</p>
                <p className="text-[9px] text-slate-400 mt-1 max-w-[200px] mx-auto whitespace-pre-line leading-relaxed">{formData.address || "Address Detail"}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">Phone: {formData.phone || "Phone"}</p>
                {formData.gstNumber && (
                  <p className="text-[8px] uppercase font-bold tracking-wider text-slate-400 mt-1">GSTIN: {formData.gstNumber}</p>
                )}
              </div>
              <div className="text-[9px] text-slate-400 text-center">
                -- Invoice preview ends --
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
