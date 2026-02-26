
import React from 'react';
import { JobLog, ViewState } from '../types';
import { TrendingUp, Users, Wrench, CheckCircle, Zap, Clock, IndianRupee, Briefcase } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  recentLogs: JobLog[];
  pendingApprovals: number;
  activeJobs: number;
  onNavigate: (view: ViewState, subSection?: string) => void;
  totalCommission: number;
  totalWalletRecharge: number;
  totalKarigarEarnings: number;
  chartData: { name: string; amount: number }[];
}

const StatCard: React.FC<{ 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  color: 'blue' | 'orange' | 'violet' | 'rose' | 'emerald' | 'teal' | 'cyan' | 'indigo'; 
  subtext?: string;
  onClick?: () => void;
}> = ({ title, value, icon, color, subtext, onClick }) => {
  
  // Style mapping for "Low" colors and Highlighted names
  const styles = {
    blue: { wrapper: 'bg-blue-50 border-blue-200 hover:border-blue-300', title: 'text-blue-800', icon: 'text-blue-600', sub: 'text-blue-600 bg-blue-100' },
    orange: { wrapper: 'bg-orange-50 border-orange-200 hover:border-orange-300', title: 'text-orange-800', icon: 'text-orange-600', sub: 'text-orange-600 bg-orange-100' },
    violet: { wrapper: 'bg-violet-50 border-violet-200 hover:border-violet-300', title: 'text-violet-800', icon: 'text-violet-600', sub: 'text-violet-600 bg-violet-100' },
    rose: { wrapper: 'bg-rose-50 border-rose-200 hover:border-rose-300', title: 'text-rose-800', icon: 'text-rose-600', sub: 'text-rose-600 bg-rose-100' },
    emerald: { wrapper: 'bg-emerald-50 border-emerald-200 hover:border-emerald-300', title: 'text-emerald-800', icon: 'text-emerald-600', sub: 'text-emerald-600 bg-emerald-100' },
    teal: { wrapper: 'bg-teal-50 border-teal-200 hover:border-teal-300', title: 'text-teal-800', icon: 'text-teal-600', sub: 'text-teal-600 bg-teal-100' },
    cyan: { wrapper: 'bg-cyan-50 border-cyan-200 hover:border-cyan-300', title: 'text-cyan-800', icon: 'text-cyan-600', sub: 'text-cyan-600 bg-cyan-100' },
    indigo: { wrapper: 'bg-indigo-50 border-indigo-200 hover:border-indigo-300', title: 'text-indigo-800', icon: 'text-indigo-600', sub: 'text-indigo-600 bg-indigo-100' },
  };

  const currentStyle = styles[color];

  return (
    <div 
      onClick={onClick}
      className={`${currentStyle.wrapper} border p-6 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1 cursor-pointer relative overflow-hidden group`}
    >
      <div className="flex justify-between items-start relative z-10">
        <div>
          {/* Highlighted Name */}
          <p className={`text-sm font-bold uppercase tracking-wide mb-1 ${currentStyle.title}`}>{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
          {subtext && (
            <p className={`text-xs mt-2 inline-block px-2 py-0.5 rounded font-medium ${currentStyle.sub}`}>
              {subtext}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-white shadow-sm ${currentStyle.icon}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ 
  recentLogs, 
  pendingApprovals, 
  activeJobs, 
  onNavigate,
  totalCommission,
  totalWalletRecharge,
  totalKarigarEarnings,
  chartData
}) => {
  return (
    <div className="space-y-8 animate-fade-in pb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
          <p className="text-gray-500 mt-1">Platform performance summary</p>
        </div>
        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
           System Status: Stable
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value="1,452" 
          icon={<Users size={24} />} 
          color="blue"
          onClick={() => onNavigate('user-management', 'users')}
        />
        <StatCard 
          title="Active Karagir" 
          value="320" 
          icon={<Wrench size={24} />} 
          color="orange"
          onClick={() => onNavigate('user-management', 'karigars')}
        />
        <StatCard 
          title="Active Job" 
          value={activeJobs}
          icon={<Zap size={24} />} 
          color="violet"
          subtext="Currently running"
          onClick={() => onNavigate('job-tracking', 'list')}
        />
        <StatCard 
          title="Pending Approvals" 
          value={pendingApprovals} 
          icon={<Clock size={24} />} 
          color="rose"
          subtext="Karigar KYC requests"
          onClick={() => onNavigate('karigar-verification')}
        />
        <StatCard 
          title="Completed Jobs" 
          value={recentLogs.filter(l => l.status === 'completed').length} 
          icon={<CheckCircle size={24} />} 
          color="emerald"
          subtext="+12% vs last month"
          onClick={() => onNavigate('job-tracking', 'completed')}
        />
        <StatCard 
          title="Total Service fees" 
          value={`₹ ${totalCommission.toLocaleString()}`} 
          icon={<IndianRupee size={24} />} 
          color="teal"
          subtext="Total Earnings"
          onClick={() => onNavigate('wallet-reports', 'commission')}
        />
        <StatCard 
          title="Karagir Earnings" 
          value={`₹ ${totalKarigarEarnings.toLocaleString()}`} 
          icon={<Briefcase size={24} />} 
          color="cyan"
          subtext="Earnings Disbursed"
          onClick={() => onNavigate('wallet-reports', 'earnings')}
        />
        <StatCard 
          title="Total Wallet Purchases" 
          value={`₹ ${totalWalletRecharge.toLocaleString()}`} 
          icon={<TrendingUp size={24} />} 
          color="indigo"
          subtext="Wallet Revenue YTD"
          onClick={() => onNavigate('wallet-reports', 'recharge')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
            <TrendingUp size={20} className="mr-2 text-emerald-500"/>
            Weekly Wallet Recharged
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{top: 10, right: 10, left: 0, bottom: 0}}>
                <defs>
                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f3f4f6'}}
                  formatter={(value) => [`₹ ${value}`, 'Amount']}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px'}}
                />
                <Bar dataKey="amount" fill="url(#colorAmt)" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
             <Clock size={20} className="mr-2 text-blue-500"/>
             Recent Activity
          </h3>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {recentLogs.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No recent activity.</p>
            ) : (
              recentLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-start space-x-3 pb-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 p-2 rounded-lg transition-colors">
                  <div className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                    log.status === 'completed' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 
                    log.status === 'accepted' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 
                    log.status === 'cancelled' ? 'bg-red-500' :
                    'bg-yellow-500 animate-pulse'
                  }`} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{log.jobId} <span className="text-xs font-normal text-gray-500">({log.category})</span></p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Karigar {log.karigarId} • <span className={`capitalize font-medium ${
                          log.status === 'completed' ? 'text-green-600' :
                          log.status === 'cancelled' ? 'text-red-600' : 'text-blue-600'
                      }`}>{log.status}</span>
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1 flex items-center">
                        <Clock size={10} className="mr-1"/> {log.timestamp} • {log.date}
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
};

export default Dashboard;
