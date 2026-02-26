
export type ViewState = 
  | 'dashboard' 
  | 'user-management' 
  | 'karigar-verification' 
  | 'job-tracking' 
  | 'wallet-reports' 
  | 'settings';

export interface Karigar {
  id: string;
  name: string;
  phone: string;
  category: string;
  online: boolean;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  status: 'idle' | 'en-route' | 'working';
  joinedDate: string; // YYYY-MM-DD
  rating: number;
  totalJobs: number;
  totalEarnings: number;
  address: string; // Added address field
}

export interface User {
  id: string;
  name: string;
  phone: string;
  address: string;
  status: 'active' | 'blocked';
  x: number;
  y: number;
  joinedDate: string; // YYYY-MM-DD
  totalOrders: number;
  totalSpent: number;
}

export interface HeatmapPoint {
  id: number;
  x: number;
  y: number;
  intensity: number;
}

export interface JobLog {
  id: string;
  jobId: string;
  category: string;
  karigarId: string;
  userId: string; // Added customer link
  status: 'dispatched' | 'accepted' | 'completed' | 'cancelled';
  timestamp: string; // HH:MM
  date: string; // YYYY-MM-DD
  amount: number; // Job Value in INR
  address: string; // Job Location
}

export interface VerificationRequest {
  id: string;
  name: string;
  phone: string;
  category: string;
  paymentStatus: 'pending' | 'paid';
  transactionRef?: string; // Reference for the 200 fee
  documentType: string; // e.g., Aadhaar, PAN
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string; // YYYY-MM-DD
}

export interface WalletTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  karigarId: string;
  karigarName: string;
  amount: number;
  type: 'credit' | 'debit'; // Credit = Recharge, Debit = Spend/Fine
  method: string;
  status: 'Success' | 'Failed';
}

export interface Category {
  name: string;
  active: boolean;
  icon: string;
}