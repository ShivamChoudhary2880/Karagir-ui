
import React, { useRef, useEffect, useState } from 'react';
import { CreditCard, ArrowUpRight, FileText, Smartphone, Download, FileSpreadsheet, Filter, Briefcase, Award } from 'lucide-react';
import { WalletTransaction, JobLog } from '../types';

interface PerformerStats {
  id: string;
  jobs: number;
  earnings: number;
}

interface WalletReportsProps {
  initialSubSection?: string | null;
  showNotification: (msg: string, type?: 'success' | 'error') => void;
  transactions: WalletTransaction[];
  commissionableJobs: JobLog[];
  commissionRate: number;
  totalKarigarEarnings: number;
  onWalletAdjustment: (karigarId: string, amount: number, type: 'credit' | 'debit', note: string) => void;
  onNavigateToProfile: (id: string, type: 'user' | 'karigar') => void;
}

const WalletReports: React.FC<WalletReportsProps> = ({ 
  initialSubSection, 
  showNotification,
  transactions,
  commissionableJobs,
  commissionRate,
  totalKarigarEarnings,
  onWalletAdjustment,
  onNavigateToProfile
}) => {
  const rechargeHistoryRef = useRef<HTMLDivElement>(null);
  const jobsRef = useRef<HTMLDivElement>(null);
  const earningsRef = useRef<HTMLDivElement>(null);
  const [dateFilter, setDateFilter] = useState('');
  
  // State for Adjustment Form
  const [adjId, setAdjId] = useState('');
  const [adjType, setAdjType] = useState<'credit' | 'debit'>('credit');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjNote, setAdjNote] = useState('');

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    if (initialSubSection === 'commission') {
      scrollToSection(jobsRef);
    } else if (initialSubSection === 'recharge') {
      scrollToSection(rechargeHistoryRef);
    } else if (initialSubSection === 'earnings') {
      scrollToSection(jobsRef); // Jobs table contains the earnings breakdown
    }
  }, [initialSubSection]);

  const handleExport = (data: any[], filename: string) => {
    if (data.length === 0) {
      showNotification('No data to export', 'error');
      return;
    }
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotification('Report exported successfully', 'success');
  };

  const handleAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjId || !adjAmount || !adjNote) {
      showNotification('Please fill all fields', 'error');
      return;
    }
    const amount = parseFloat(adjAmount);
    if (isNaN(amount) || amount <= 0) {
      showNotification('Invalid amount', 'error');
      return;
    }
    onWalletAdjustment(adjId, amount, adjType, adjNote);
    
    // Reset form
    setAdjId('');
    setAdjAmount('');
    setAdjNote('');
  };

  // Filtering
  const filteredJobs = commissionableJobs.filter(job => 
    dateFilter === '' || job.date === dateFilter
  );

  const filteredRecharges = transactions.filter(txn => 
    (dateFilter === '' || txn.date === dateFilter)
  );

  // Calculate Totals for display
  const totalRechargeValue = transactions
    .filter(t => t.type === 'credit' && t.status === 'Success')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalCommissionValue = commissionableJobs.length * commissionRate;

  // Calculate Top Performers
  const topPerformers = commissionableJobs.reduce((acc, job) => {
    if (job.status === 'completed') {
      if (!acc[job.karigarId]) {
        acc[job.karigarId] = { id: job.karigarId, jobs: 0, earnings: 0 };
      }
      acc[job.karigarId].jobs += 1;
      acc[job.karigarId].earnings += (job.amount || 0) - commissionRate;
    }
    return acc;
  }, {} as Record<string, PerformerStats>);
  
  const sortedPerformers = (Object.values(topPerformers) as PerformerStats[])
    .sort((a, b) => b.earnings - a.earnings)
    .slice(0, 5);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Financial Reports & Wallet</h2>
        <div className="flex items-center gap-2">
           <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm">
              <Filter size={16} className="text-gray-400 mr-2" />
              <input 
                type="date" 
                className="text-sm text-gray-600 outline-none bg-transparent"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
           </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => scrollToSection(rechargeHistoryRef)}
          className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white shadow-lg cursor-pointer hover:shadow-xl transition-transform hover:-translate-y-1"
        >
          <p className="text-indigo-200 text-sm font-medium mb-1">Total Wallet Purchases</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-bold">₹ {totalRechargeValue.toLocaleString()}</h3>
            <span className="text-green-300 flex items-center text-sm mb-1.5"><ArrowUpRight size={16} /></span>
          </div>
          <p className="text-xs text-indigo-200 mt-2 opacity-80">YTD Performance</p>
        </div>

        <div 
          onClick={() => scrollToSection(jobsRef)}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between cursor-pointer hover:shadow-lg transition-transform hover:-translate-y-1"
        >
          <div>
             <p className="text-gray-500 text-sm font-medium mb-1">Total Service fees</p>
             <h3 className="text-3xl font-bold text-gray-800">₹ {totalCommissionValue.toLocaleString()}</h3>
          </div>
          <button className="text-blue-600 text-sm font-semibold hover:underline mt-2 flex items-center">
            View Details <ArrowUpRight size={14} className="ml-1" />
          </button>
        </div>

        <div 
          onClick={() => scrollToSection(jobsRef)}
          className="bg-white rounded-xl p-6 shadow-sm border border-cyan-100 flex flex-col justify-between cursor-pointer hover:shadow-lg transition-transform hover:-translate-y-1"
        >
          <div>
             <p className="text-gray-500 text-sm font-medium mb-1">Karagir Earnings</p>
             <h3 className="text-3xl font-bold text-cyan-700">₹ {totalKarigarEarnings.toLocaleString()}</h3>
             <p className="text-xs text-gray-400 mt-1">Earnings from completed jobs</p>
          </div>
          <div className="text-cyan-600 text-sm font-semibold mt-2 flex items-center">
            <Briefcase size={14} className="mr-1" /> Net Payout
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Manual Wallet Adjustment */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <CreditCard size={20} className="mr-2 text-gray-500" />
            Karigar Wallet Adjustment
          </h3>
          <p className="text-sm text-gray-500 mb-6">Manually credit or debit a Karigar's wallet for refunds, bonuses, or penalties.</p>
          
          <form className="space-y-4" onSubmit={handleAdjustmentSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Karigar ID</label>
                <input 
                  type="text" 
                  value={adjId}
                  onChange={(e) => setAdjId(e.target.value)}
                  placeholder="e.g. KAR-0051" 
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Action Type</label>
                <select 
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as 'credit' | 'debit')}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                >
                  <option value="credit">Credit (+)</option>
                  <option value="debit">Debit (-)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input 
                  type="number" 
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  placeholder="0.00" 
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason / Note</label>
                <input 
                  type="text" 
                  value={adjNote}
                  onChange={(e) => setAdjNote(e.target.value)}
                  placeholder="Reason for adjustment..." 
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow transition">
                  Process Adjustment
              </button>
            </div>
          </form>
        </div>

        {/* Top Performers Report */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
           <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
             <Award size={20} className="mr-2 text-yellow-500" />
             Top Performers
           </h3>
           <p className="text-sm text-gray-500 mb-4">Highest earning karigars.</p>
           
           <div className="flex-1 overflow-y-auto">
             {sortedPerformers.length > 0 ? (
               <div className="space-y-3">
                 {sortedPerformers.map((p, i) => (
                   <div 
                      key={p.id} 
                      onClick={() => onNavigateToProfile(p.id, 'karigar')}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                          i === 0 ? 'bg-yellow-100 text-yellow-700' :
                          i === 1 ? 'bg-gray-200 text-gray-700' :
                          i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-gray-800 group-hover:text-blue-600">{p.id}</p>
                          <p className="text-xs text-gray-500">{p.jobs} jobs completed</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-green-600">₹{p.earnings.toLocaleString()}</span>
                   </div>
                 ))}
               </div>
             ) : (
               <p className="text-sm text-gray-400 text-center mt-10">No performance data yet.</p>
             )}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Transaction History */}
        <div ref={jobsRef} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 scroll-mt-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center">
                    <FileText size={20} className="mr-2 text-gray-500" />
                    Service Transaction Ledger
                </h3>
                <div className="flex gap-2">
                    <button onClick={() => handleExport(filteredJobs, 'commission_jobs')} className="text-gray-500 hover:text-green-600 p-1.5 rounded bg-gray-50 border border-gray-200" title="Export Ledger (CSV)"><FileSpreadsheet size={16}/></button>
                    <button onClick={() => showNotification('PDF Download started', 'success')} className="text-gray-500 hover:text-red-600 p-1.5 rounded bg-gray-50 border border-gray-200" title="PDF"><Download size={16}/></button>
                </div>
            </div>
            <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Karigar ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Value</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service fees</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Earning</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-gray-900">{job.jobId}</td>
                    <td 
                      className="px-6 py-4 whitespace-nowrap text-xs text-blue-600 font-mono hover:underline cursor-pointer"
                      onClick={() => onNavigateToProfile(job.karigarId, 'karigar')}
                      title="View Profile"
                    >
                      {job.karigarId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                      {job.date} <span className="text-gray-400 ml-1">{job.timestamp}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-700 font-semibold">₹ {job.amount || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-green-600 font-bold">
                       + ₹ {commissionRate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-bold">
                        {job.status === 'completed' 
                          ? <span className="text-cyan-600">₹ {(job.amount || 0) - commissionRate}</span>
                          : job.status === 'cancelled' 
                             ? <span className="text-red-600">- ₹ {commissionRate}</span> 
                             : '-'
                        }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-[10px] leading-4 font-semibold rounded-full ${
                          job.status === 'completed' ? 'bg-green-100 text-green-800' : 
                          job.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                        {job.status}
                        </span>
                    </td>
                    </tr>
                ))
                ) : (
                    <tr><td colSpan={7} className="text-center py-4 text-gray-500 text-sm">No jobs found for filter</td></tr>
                )}
                </tbody>
            </table>
            </div>
        </div>

        {/* Wallet Purchase History */}
        <div ref={rechargeHistoryRef} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 scroll-mt-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center">
                    <Smartphone size={20} className="mr-2 text-gray-500" />
                    Wallet Purchase History
                </h3>
                 <div className="flex gap-2">
                    <button onClick={() => handleExport(filteredRecharges, 'recharges')} className="text-gray-500 hover:text-green-600 p-1.5 rounded bg-gray-50 border border-gray-200" title="Export CSV"><FileSpreadsheet size={16}/></button>
                    <button onClick={() => showNotification('PDF Download started', 'success')} className="text-gray-500 hover:text-red-600 p-1.5 rounded bg-gray-50 border border-gray-200" title="PDF"><Download size={16}/></button>
                </div>
            </div>
            <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TXN ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Karigar</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {filteredRecharges.length > 0 ? (
                  filteredRecharges.map((txn) => (
                    <tr key={txn.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-gray-900">{txn.id}</td>
                    <td 
                      className="px-6 py-4 whitespace-nowrap text-xs text-blue-600 font-mono hover:underline cursor-pointer"
                      onClick={() => onNavigateToProfile(txn.karigarId, 'karigar')}
                    >
                      {txn.karigarName}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-xs font-bold ${txn.type === 'debit' ? 'text-red-600' : 'text-green-600'}`}>
                       {txn.type === 'debit' ? '-' : '+'} ₹ {txn.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">{txn.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono">{txn.time}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">{txn.method}</td>
                    </tr>
                ))
                ) : (
                    <tr><td colSpan={6} className="text-center py-4 text-gray-500 text-sm">No recharge data for selected date</td></tr>
                )}
                </tbody>
            </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default WalletReports;
