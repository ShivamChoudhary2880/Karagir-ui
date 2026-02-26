import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import KarigarVerification from './components/KarigarVerification';
import JobTracking from './components/JobTracking';
import WalletReports from './components/WalletReports';
import Settings from './components/Settings';
import { ViewState, Karigar, User, JobLog, VerificationRequest, WalletTransaction, Category } from './types';
import { 
  INITIAL_KARIGARS, 
  INITIAL_USERS, 
  INITIAL_HEATMAP, 
  INITIAL_LOGS, 
  MOCK_VERIFICATIONS, 
  INITIAL_TRANSACTIONS,
  INITIAL_CATEGORIES
} from './constants';
import { CheckCircle2, AlertCircle, X, Menu } from 'lucide-react';

interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [activeSubSection, setActiveSubSection] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Search States for Deep Linking
  const [mapSearchQuery, setMapSearchQuery] = useState<string>(''); 
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');

  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Shared State
  const [karigars, setKarigars] = useState<Karigar[]>(INITIAL_KARIGARS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [logs, setLogs] = useState<JobLog[]>(INITIAL_LOGS);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(MOCK_VERIFICATIONS);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [commissionRate, setCommissionRate] = useState<number>(20); // Default commission per job
  
  // Notification System
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  // Handle Resize to close mobile sidebar on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calculations for consistency
  const pendingApprovalsCount = verificationRequests.filter(req => req.status === 'pending').length;
  const activeJobsCount = logs.filter(log => log.status !== 'completed' && log.status !== 'cancelled').length;
  
  // Commission Calculation
  const commissionableJobs = logs.filter(log => ['completed', 'accepted', 'cancelled'].includes(log.status));
  const totalCommission = commissionableJobs.length * commissionRate; 
  
  // Karigar Earnings Calculation
  const totalKarigarEarnings = logs.reduce((acc, job) => {
    if (job.status === 'completed') {
      return acc + (job.amount - commissionRate);
    } else if (job.status === 'cancelled') {
      // Deduct commission for cancelled jobs
      return acc - commissionRate;
    }
    return acc;
  }, 0);

  const totalWalletRecharge = transactions
    .filter(t => t.type === 'credit' && t.status === 'Success')
    .reduce((sum, t) => sum + t.amount, 0);

  // Derive Weekly Chart Data dynamically from transactions
  const getWalletChartData = useCallback(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];
      
      const amount = transactions
        .filter(t => t.date === dateStr && t.type === 'credit' && t.status === 'Success')
        .reduce((sum, t) => sum + t.amount, 0);
        
      data.push({ name: dayName, amount });
    }
    
    if (data.every(d => d.amount === 0)) {
        return [
          { name: 'Mon', amount: 4500 },
          { name: 'Tue', amount: 5200 },
          { name: 'Wed', amount: 3800 },
          { name: 'Thu', amount: 6500 },
          { name: 'Fri', amount: 5800 },
          { name: 'Sat', amount: 8500 },
          { name: 'Sun', amount: 7100 },
        ];
    }
    return data;
  }, [transactions]);

  // Simulation Logic: Random movement
  useEffect(() => {
    const interval = setInterval(() => {
      setKarigars(prev => prev.map(k => {
        if (!k.online) return k;
        let newX = k.x + (Math.random() - 0.5) * 2;
        let newY = k.y + (Math.random() - 0.5) * 2;
        newX = Math.max(2, Math.min(98, newX));
        newY = Math.max(2, Math.min(98, newY));
        return { ...k, x: newX, y: newY };
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDispatchJob = useCallback(() => {
    const availableKarigars = karigars.filter(k => k.online && k.status === 'idle');
    if (availableKarigars.length === 0) {
      showNotification("No available Karigars to dispatch!", "error");
      return;
    }

    const randomKarigar = availableKarigars[Math.floor(Math.random() * availableKarigars.length)];
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const jobId = `JOB-${Math.floor(5500 + Math.random() * 100)}`;
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const date = now.toISOString().split('T')[0];
    const amount = Math.floor(Math.random() * 2000) + 300;

    const newLog: JobLog = {
      id: Date.now().toString(),
      jobId,
      category: randomKarigar.category,
      karigarId: randomKarigar.id,
      userId: randomUser.id,
      status: 'dispatched',
      timestamp,
      date,
      amount,
      address: randomUser.address || 'Unknown Location'
    };

    setLogs(prev => [newLog, ...prev]);
    showNotification(`Job ${jobId} dispatched to ${randomKarigar.name}`, 'info');
    setKarigars(prev => prev.map(k => k.id === randomKarigar.id ? { ...k, status: 'en-route' } : k));

    setTimeout(() => {
      setLogs(prev => prev.map(l => l.id === newLog.id ? { ...l, status: 'accepted' } : l));
      setKarigars(prev => prev.map(k => k.id === randomKarigar.id ? { ...k, status: 'working' } : k));
      
      setTimeout(() => {
        setLogs(prev => prev.map(l => l.id === newLog.id ? { ...l, status: 'completed' } : l));
        setKarigars(prev => prev.map(k => k.id === randomKarigar.id ? { ...k, status: 'idle' } : k));
        showNotification(`Job ${jobId} completed! (Value: ₹${amount})`, 'success');
      }, 8000); 
    }, 3000); 

  }, [karigars, users]);

  // Management Handlers
  const handleUserToggle = (id: string) => {
    setUsers(prev => prev.map(u => 
      u.id === id ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' } : u
    ));
    showNotification("User status updated successfully");
  };

  const handleKarigarToggle = (id: string) => {
    setKarigars(prev => prev.map(k => 
      k.id === id ? { ...k, online: !k.online } : k
    ));
    showNotification("Karigar availability updated successfully");
  };

  const handleVerificationUpdate = (id: string, status: 'approved' | 'rejected') => {
    setVerificationRequests(prev => prev.map(req => 
      req.id === id ? { ...req, status } : req
    ));

    // CRITICAL: If approved, create the Karigar profile automatically
    if (status === 'approved') {
      const request = verificationRequests.find(req => req.id === id);
      if (request) {
        const newKarigar: Karigar = {
          id: request.id,
          name: request.name,
          phone: request.phone,
          category: request.category,
          online: false, // Default to offline initially
          x: 50, // Default center map position
          y: 50,
          status: 'idle',
          joinedDate: new Date().toISOString().split('T')[0],
          rating: 5.0, // New joiner starts with 5 stars
          totalJobs: 0,
          totalEarnings: 0,
          address: 'Verified Partner Location' // Placeholder until live location update
        };
        
        // Check if already exists to prevent duplicates
        setKarigars(prev => {
          if (prev.some(k => k.id === newKarigar.id)) return prev;
          return [...prev, newKarigar];
        });
        showNotification(`Karigar ${request.name} approved and profile created!`, 'success');
      }
    } else {
      showNotification(`Request ${status} successfully`);
    }
  };

  const handleUpdateCategories = (newCategories: Category[]) => {
    setCategories(newCategories);
  };

  const handleWalletAdjustment = (karigarId: string, amount: number, type: 'credit' | 'debit', note: string) => {
    const now = new Date();
    const newTxn: WalletTransaction = {
      id: `TXN-${Math.floor(Math.random() * 10000)}`,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      karigarId: karigarId,
      karigarName: karigars.find(k => k.id === karigarId)?.name || 'Unknown',
      amount: amount,
      type: type,
      method: 'Manual Adjustment',
      status: 'Success'
    };
    setTransactions(prev => [newTxn, ...prev]);
    showNotification(`Wallet ${type} of ₹${amount} processed successfully`, 'success');
  };

  const handleNavigate = (view: ViewState, subSection: string | null = null) => {
    setCurrentView(view);
    setActiveSubSection(subSection);
    // Reset cross-view searches when navigating normally via sidebar
    if (view !== 'job-tracking') setMapSearchQuery('');
    if (view !== 'user-management') setUserSearchQuery('');
    setIsSidebarOpen(false); // Close sidebar on nav (mobile)
  };

  // Deep Link: Locate on Map
  const handleLocateOnMap = (id: string) => {
    setMapSearchQuery(id);
    setCurrentView('job-tracking');
    setActiveSubSection('map');
    showNotification(`Locating ${id} on map...`, 'info');
  };

  // Deep Link: View Profile
  const handleNavigateToProfile = (searchTerm: string, type: 'user' | 'karigar') => {
    setUserSearchQuery(searchTerm);
    setCurrentView('user-management');
    setActiveSubSection(type === 'user' ? 'users' : 'karigars');
    showNotification(`Searching profile for ${searchTerm}...`, 'info');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            recentLogs={logs} 
            pendingApprovals={pendingApprovalsCount}
            activeJobs={activeJobsCount}
            onNavigate={handleNavigate}
            totalCommission={totalCommission}
            totalWalletRecharge={totalWalletRecharge}
            totalKarigarEarnings={totalKarigarEarnings}
            chartData={getWalletChartData()}
          />
        );
      case 'user-management':
        return (
          <UserManagement 
            initialTab={activeSubSection as 'users' | 'karigars' | null} 
            initialSearchTerm={userSearchQuery}
            users={users}
            karigars={karigars}
            onToggleUser={handleUserToggle}
            onToggleKarigar={handleKarigarToggle}
            onLocate={handleLocateOnMap}
            showNotification={showNotification}
          />
        );
      case 'karigar-verification':
        return (
          <KarigarVerification 
            requests={verificationRequests}
            onUpdateRequest={handleVerificationUpdate}
            showNotification={showNotification}
          />
        );
      case 'job-tracking':
        return (
          <JobTracking 
            karigars={karigars} 
            users={users} 
            heatmap={INITIAL_HEATMAP} 
            logs={logs}
            categories={categories}
            onDispatchJob={handleDispatchJob}
            initialViewMode={(activeSubSection === 'list' || activeSubSection === 'completed') ? 'list' : 'map'}
            initialListTab={activeSubSection === 'completed' ? 'completed' : 'active'}
            initialSearchQuery={mapSearchQuery}
            onNavigateToProfile={handleNavigateToProfile}
            showNotification={showNotification}
          />
        );
      case 'wallet-reports':
        return (
          <WalletReports 
            initialSubSection={activeSubSection} 
            showNotification={showNotification} 
            transactions={transactions}
            commissionableJobs={commissionableJobs}
            commissionRate={commissionRate}
            totalKarigarEarnings={totalKarigarEarnings}
            onWalletAdjustment={handleWalletAdjustment}
            onNavigateToProfile={handleNavigateToProfile}
          />
        );
      case 'settings':
        return (
          <Settings 
            categories={categories}
            onUpdateCategories={handleUpdateCategories}
            showNotification={showNotification} 
            commissionRate={commissionRate}
            onUpdateCommission={setCommissionRate}
          />
        );
      default:
        return (
          <Dashboard 
            recentLogs={logs}
            pendingApprovals={pendingApprovalsCount}
            activeJobs={activeJobsCount}
            onNavigate={handleNavigate}
            totalCommission={totalCommission}
            totalWalletRecharge={totalWalletRecharge}
            totalKarigarEarnings={totalKarigarEarnings}
            chartData={getWalletChartData()}
          />
        );
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-900 overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onNavigate={(view) => handleNavigate(view)} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-8 py-4 flex justify-between items-center shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold text-gray-800 capitalize truncate">
              {currentView.replace('-', ' ')}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
             <div className="text-right hidden sm:block">
               <p className="text-sm font-semibold text-gray-800">Admin User</p>
               <p className="text-xs text-gray-500">Super Admin</p>
             </div>
             <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 border-2 border-white shadow-sm flex items-center justify-center text-white font-bold">
               A
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
           {renderContent()}
        </div>

        <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-[60] pointer-events-none">
          {notifications.map(n => (
            <div 
              key={n.id} 
              className={`flex items-center p-4 rounded-lg shadow-xl border transform transition-all duration-300 animate-slide-in pointer-events-auto min-w-[300px] ${
                n.type === 'success' ? 'bg-white border-green-200 text-green-800' : 
                n.type === 'error' ? 'bg-white border-red-200 text-red-800' : 
                'bg-white border-blue-200 text-blue-800'
              }`}
            >
              {n.type === 'success' && <CheckCircle2 size={20} className="mr-3 text-green-500" />}
              {n.type === 'error' && <X size={20} className="mr-3 text-red-500" />}
              {n.type === 'info' && <AlertCircle size={20} className="mr-3 text-blue-500" />}
              <span className="font-medium text-sm">{n.message}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;