export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  batchNumber?: string;
  unit: string;
  mrp: number;
  sellingPrice: number;
  discount: number; // Discount % per product item
  stock: number;
  minStockAlert: number;
  expiryDate?: string;
}

export interface Farmer {
  id: string;
  name: string;
  mobile: string;
  village: string;
  address?: string;
  aadhaar?: string;
  outstandingBalance: number; // Positive means farmer owes money, negative is prepay/credit
}

export interface InvoiceItem {
  productId: string;
  name: string;
  brand?: string;
  unit: string;
  qty: number;
  mrp: number;
  price: number;
  discountPercent: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  farmerId: string;
  farmerName: string;
  farmerMobile: string;
  farmerVillage: string;
  items: InvoiceItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  gstPercent: number;
  gstAmount: number;
  total: number;
  amountPaid: number;
  balanceUpdate: number; // Outstanding dues added/subtracted for this invoice
  previousBalance: number;
  newBalance: number;
  date: string;
}

export interface Transaction {
  id: string;
  farmerId: string;
  farmerName: string;
  type: 'Sale' | 'Payment';
  amount: number;
  description: string;
  date: string;
}

export interface ShopSettings {
  shopName: string;
  tagline: string;
  phone: string;
  gstNumber: string;
  address: string;
}
