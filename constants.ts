
import { Karigar, User, HeatmapPoint, VerificationRequest, JobLog, WalletTransaction, Category } from './types';

// Helper to get date string (YYYY-MM-DD)
const getToday = () => new Date().toISOString().split('T')[0];
const getYesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export const INITIAL_KARIGARS: Karigar[] = [
  { id: 'K-101', name: 'R. Sharma', phone: '9876543210', category: 'Electrician', online: true, x: 25, y: 25, status: 'idle', joinedDate: '2023-08-15', rating: 4.5, totalJobs: 124, totalEarnings: 45000, address: 'Sec-62, Noida, UP' },
  { id: 'K-102', name: 'M. Singh', phone: '9876543211', category: 'Plumber', online: true, x: 68, y: 50, status: 'idle', joinedDate: '2023-09-01', rating: 4.8, totalJobs: 98, totalEarnings: 32000, address: 'Saket, New Delhi' },
  { id: 'K-103', name: 'A. Verma', phone: '9876543212', category: 'Carpenter', online: false, x: 12, y: 83, status: 'idle', joinedDate: '2023-11-20', rating: 3.9, totalJobs: 45, totalEarnings: 15000, address: 'Andheri East, Mumbai' },
  { id: 'K-104', name: 'S. Gupta', phone: '9876543213', category: 'Electrician', online: true, x: 43, y: 75, status: 'idle', joinedDate: '2023-12-05', rating: 4.2, totalJobs: 67, totalEarnings: 28000, address: 'Koramangala, Bangalore' },
  { id: 'K-105', name: 'P. Kumar', phone: '9876543214', category: 'Painter', online: true, x: 87, y: 16, status: 'working', joinedDate: '2024-01-10', rating: 4.9, totalJobs: 32, totalEarnings: 18000, address: 'Salt Lake Sec-1, Kolkata' },
  { id: 'K-106', name: 'J. Doe', phone: '9876543215', category: 'Plumber', online: true, x: 56, y: 33, status: 'en-route', joinedDate: '2024-02-15', rating: 4.0, totalJobs: 15, totalEarnings: 5000, address: 'Bandra West, Mumbai' },
];

export const INITIAL_USERS: User[] = [
  { id: 'USR-201', name: 'Amit Kumar', phone: '9123456701', address: 'Sec-18, Noida, UP', status: 'active', x: 27, y: 30, joinedDate: '2023-10-01', totalOrders: 12, totalSpent: 4500 },
  { id: 'USR-202', name: 'Sneha Roy', phone: '9123456702', address: 'DLF Cyber City, Gurugram', status: 'blocked', x: 75, y: 58, joinedDate: '2023-11-12', totalOrders: 3, totalSpent: 1200 },
  { id: 'USR-203', name: 'Rahul Dravid', phone: '9123456703', address: 'Indiranagar, Bangalore', status: 'active', x: 50, y: 66, joinedDate: '2024-01-20', totalOrders: 8, totalSpent: 3800 },
  { id: 'USR-204', name: 'Priya Singh', phone: '9123456704', address: 'Andheri West, Mumbai', status: 'active', x: 93, y: 8, joinedDate: '2024-02-05', totalOrders: 5, totalSpent: 2500 },
  { id: 'USR-205', name: 'Vikram Seth', phone: '9123456705', address: 'Salt Lake, Kolkata', status: 'active', x: 62, y: 41, joinedDate: '2024-03-10', totalOrders: 1, totalSpent: 500 },
];

export const INITIAL_HEATMAP: HeatmapPoint[] = [
  { id: 1, x: 37, y: 25, intensity: 10 },
  { id: 2, x: 62, y: 66, intensity: 7 },
  { id: 3, x: 18, y: 8, intensity: 5 },
];

export const MOCK_VERIFICATIONS: VerificationRequest[] = [
  { 
    id: 'KAR-P001', 
    name: 'K. Sharma', 
    phone: '9988776655', 
    category: 'Electrician', 
    paymentStatus: 'pending', 
    status: 'pending', 
    requestDate: getToday(),
    documentType: 'Aadhaar Card',
    transactionRef: '-'
  },
  { 
    id: 'KAR-P002', 
    name: 'J. Singh', 
    phone: '9988776644', 
    category: 'Plumber', 
    paymentStatus: 'paid', 
    status: 'pending', 
    requestDate: getYesterday(),
    documentType: 'PAN Card',
    transactionRef: 'TXN-REG-8821'
  },
];

export const INITIAL_LOGS: JobLog[] = [
  { id: 'log-1', jobId: 'JOB-5501', userId: 'USR-201', category: 'Plumber', karigarId: 'K-302', status: 'completed', timestamp: '14:30', date: getToday(), amount: 450, address: 'Sec-18, Noida' },
  { id: 'log-2', jobId: 'JOB-5502', userId: 'USR-203', category: 'Electrician', karigarId: 'K-105', status: 'accepted', timestamp: '14:45', date: getToday(), amount: 1200, address: 'Indiranagar, Bangalore' },
  { id: 'log-3', jobId: 'JOB-5499', userId: 'USR-204', category: 'Carpenter', karigarId: 'K-103', status: 'cancelled', timestamp: '13:15', date: getYesterday(), amount: 0, address: 'Andheri West, Mumbai' },
  { id: 'log-4', jobId: 'JOB-5488', userId: 'USR-201', category: 'Plumber', karigarId: 'K-102', status: 'completed', timestamp: '11:00', date: getToday(), amount: 350, address: 'Sec-18, Noida' },
  { id: 'log-5', jobId: 'JOB-5485', userId: 'USR-205', category: 'Painter', karigarId: 'K-105', status: 'completed', timestamp: '09:30', date: getYesterday(), amount: 2500, address: 'Salt Lake, Kolkata' },
];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  { id: 'TXN-1001', date: getToday(), time: '09:15', karigarId: 'K-101', karigarName: 'R. Sharma', amount: 500, type: 'credit', method: 'UPI', status: 'Success' },
  { id: 'TXN-1002', date: getYesterday(), time: '14:20', karigarId: 'K-104', karigarName: 'S. Gupta', amount: 200, type: 'credit', method: 'Razorpay', status: 'Success' },
  { id: 'TXN-1003', date: getYesterday(), time: '18:45', karigarId: 'K-102', karigarName: 'M. Singh', amount: 1000, type: 'credit', method: 'Card', status: 'Success' },
  { id: 'TXN-1004', date: '2023-10-22', time: '10:00', karigarId: 'K-105', karigarName: 'P. Kumar', amount: 500, type: 'credit', method: 'UPI', status: 'Failed' },
  { id: 'TXN-1005', date: getToday(), time: '11:30', karigarId: 'K-106', karigarName: 'J. Doe', amount: 1500, type: 'credit', method: 'NetBanking', status: 'Success' },
];

export const INITIAL_CATEGORIES: Category[] = [
  { name: 'Electrician', active: true, icon: 'Zap' },
  { name: 'Plumber', active: true, icon: 'Droplet' },
  { name: 'Carpenter', active: true, icon: 'Hammer' },
  { name: 'Painter', active: true, icon: 'Paintbrush' },
  { name: 'AC Repair', active: false, icon: 'Thermometer' },
];