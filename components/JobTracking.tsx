
import React, { useEffect, useState, useRef } from 'react';
import { Karigar, User, HeatmapPoint, JobLog, Category } from '../types';
import { Navigation, MapPin, Zap, User as UserIcon, Search, Plus, Minus, Maximize, Move, List, Map as MapIcon, CheckCircle, XCircle, Clock, FileSpreadsheet, FileText, Filter, Phone, Calendar, Star, Briefcase, IndianRupee, ShoppingBag, CreditCard, X, ArrowRight, Home, Wrench, Eye, EyeOff } from 'lucide-react';

interface JobTrackingProps {
  karigars: Karigar[];
  users: User[];
  heatmap: HeatmapPoint[];
  logs: JobLog[];
  categories: Category[];
  onDispatchJob: () => void;
  initialViewMode?: 'map' | 'list';
  initialListTab?: 'active' | 'completed' | 'cancelled';
  initialSearchQuery?: string;
  onNavigateToProfile: (id: string, type: 'user' | 'karigar') => void;
  showNotification: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const JobTracking: React.FC<JobTrackingProps> = ({ 
  karigars, 
  users, 
  heatmap, 
  logs, 
  categories,
  onDispatchJob, 
  initialViewMode = 'map',
  initialListTab = 'active',
  initialSearchQuery = '',
  onNavigateToProfile,
  showNotification
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'list'>(initialViewMode);
  const [listTab, setListTab] = useState<'active' | 'completed' | 'cancelled'>(initialListTab);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  
  // Map Visibility Filters
  const [showIdle, setShowIdle] = useState(true);
  const [showEnRoute, setShowEnRoute] = useState(true);
  const [showWorking, setShowWorking] = useState(true);
  const [showUsers, setShowUsers] = useState(true);

  // List View Filters
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [listSearchQuery, setListSearchQuery] = useState('');

  // Selected Profile for Map Modal
  const [selectedProfile, setSelectedProfile] = useState<User | Karigar | null>(null);
  // Selected Job for Details Modal
  const [selectedJob, setSelectedJob] = useState<JobLog | null>(null);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  useEffect(() => {
    setListTab(initialListTab);
  }, [initialListTab]);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  // Zoom & Pan State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => {
    setZoom(prev => {
      const newZoom = Math.max(prev - 0.5, 1);
      if (newZoom === 1) setPan({ x: 0, y: 0 });
      return newZoom;
    });
  };
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);

  // Filter Logic for Map
  const filteredKarigars = karigars.filter(k => {
    // 1. Check Search Query
    const matchesSearch = searchQuery === '' || 
      k.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      k.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Check Status Toggle
    if (!matchesSearch) return false;
    if (k.status === 'idle' && !showIdle) return false;
    if (k.status === 'en-route' && !showEnRoute) return false;
    if (k.status === 'working' && !showWorking) return false;

    return true;
  });

  const filteredUsers = users.filter(u => {
    // 1. Check Search Query
    const matchesSearch = searchQuery === '' || 
      u.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.phone.includes(searchQuery);
    
    // 2. Check User Toggle
    if (!matchesSearch) return false;
    if (!showUsers) return false;

    return true;
  });

  // Filter Logic for List
  const getFilteredJobs = () => {
    let baseList: JobLog[] = [];
    switch (listTab) {
      case 'active':
        baseList = logs.filter(log => ['dispatched', 'accepted'].includes(log.status));
        break;
      case 'completed':
        baseList = logs.filter(log => log.status === 'completed');
        break;
      case 'cancelled':
        baseList = logs.filter(log => log.status === 'cancelled');
        break;
    }

    return baseList.filter(job => {
      const matchCat = categoryFilter === 'All' || job.category === categoryFilter;
      const matchDate = dateFilter === '' || job.date === dateFilter; 
      const matchSearch = listSearchQuery === '' || 
        job.jobId.toLowerCase().includes(listSearchQuery.toLowerCase()) || 
        job.karigarId.toLowerCase().includes(listSearchQuery.toLowerCase()) ||
        job.userId.toLowerCase().includes(listSearchQuery.toLowerCase());

      return matchCat && matchDate && matchSearch;
    });
  };

  const displayedJobs = getFilteredJobs();

  // Export
  const handleExport = (type: 'csv' | 'pdf') => {
    if (type === 'pdf') {
      showNotification('Downloading PDF Report...', 'success');
      return;
    }
    const headers = 'Job ID,Customer ID,Karigar ID,Category,Date,Time,Location,Amount,Status';
    const rows = displayedJobs.map(job => `${job.jobId},${job.userId},${job.karigarId},${job.category},${job.date},${job.timestamp},"${job.address}",${job.amount},${job.status}`).join('\n');
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jobs_${listTab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotification('CSV Report downloaded', 'success');
  };

  const handleViewDetails = (job: JobLog) => {
    if (job.status === 'dispatched' || job.status === 'accepted') {
      // Track Live Logic
      setSearchQuery(job.karigarId); // Filter map by Karigar
      setViewMode('map');
      showNotification(`Tracking live location for ${job.karigarId}`, 'info');
    } else {
      // View Details Logic (Modal)
      setSelectedJob(job);
    }
  };
  
  const isKarigar = (profile: User | Karigar): profile is Karigar => {
    return (profile as Karigar).category !== undefined;
  };

  const getProfileName = (id: string, type: 'user' | 'karigar') => {
    if (type === 'user') return users.find(u => u.id === id)?.name || 'Unknown User';
    return karigars.find(k => k.id === id)?.name || 'Unknown Karigar';
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in relative pb-6">
       {/* Profile Modal */}
       {selectedProfile && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedProfile(null)}>
            <div 
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in" 
              onClick={(e) => e.stopPropagation()}
            >
               {/* Header */}
               <div className={`p-6 relative ${isKarigar(selectedProfile) ? 'bg-gradient-to-r from-orange-500 to-pink-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'}`}>
                  <button 
                    onClick={() => setSelectedProfile(null)}
                    className="absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-white p-1 shadow-lg shrink-0">
                      <div className="h-full w-full rounded-full bg-gray-100 flex items-center justify-center text-2xl font-bold text-gray-500">
                        {selectedProfile.name.charAt(0)}
                      </div>
                    </div>
                    <div className="text-white">
                      <h3 className="text-xl font-bold">{selectedProfile.name}</h3>
                      <p className="text-sm opacity-90 flex items-center">
                        {isKarigar(selectedProfile) ? (
                          <> <Briefcase size={12} className="mr-1"/> {selectedProfile.category} </>
                        ) : (
                          <> <UserIcon size={12} className="mr-1"/> Customer </>
                        )}
                      </p>
                      <span className="text-xs bg-black/20 px-2 py-0.5 rounded mt-1 inline-block">
                        ID: {selectedProfile.id}
                      </span>
                    </div>
                  </div>
               </div>
               
               {/* Body */}
               <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="flex items-start gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                           <Phone size={18} />
                        </div>
                        <div>
                           <p className="text-xs text-gray-500">Mobile</p>
                           <p className="text-sm font-semibold text-gray-800">{selectedProfile.phone}</p>
                        </div>
                     </div>
                     <div className="flex items-start gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                           <Calendar size={18} />
                        </div>
                        <div>
                           <p className="text-xs text-gray-500">Joined</p>
                           <p className="text-sm font-semibold text-gray-800">{selectedProfile.joinedDate}</p>
                        </div>
                     </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-start gap-3">
                     <div className="p-1.5 bg-white rounded-md text-blue-500 shadow-sm">
                        <MapPin size={16} />
                     </div>
                     <div>
                        <p className="text-xs text-gray-500">Live Location Address</p>
                        <p className="text-sm font-medium text-gray-800">{selectedProfile.address}</p>
                     </div>
                  </div>

                  {isKarigar(selectedProfile) ? (
                    // Karigar Specific Stats
                    <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-100">
                       <div className="text-center p-2 rounded-lg bg-yellow-50 border border-yellow-100">
                          <div className="flex items-center justify-center text-yellow-600 mb-1">
                             <Star size={16} fill="currentColor" />
                          </div>
                          <p className="text-lg font-bold text-gray-800">{selectedProfile.rating}</p>
                          <p className="text-[10px] text-gray-500 uppercase">Rating</p>
                       </div>
                       <div className="text-center p-2 rounded-lg bg-blue-50 border border-blue-100">
                          <div className="flex items-center justify-center text-blue-600 mb-1">
                             <Briefcase size={16} />
                          </div>
                          <p className="text-lg font-bold text-gray-800">{selectedProfile.totalJobs}</p>
                          <p className="text-[10px] text-gray-500 uppercase">Jobs Done</p>
                       </div>
                       <div className="text-center p-2 rounded-lg bg-green-50 border border-green-100">
                          <div className="flex items-center justify-center text-green-600 mb-1">
                             <IndianRupee size={16} />
                          </div>
                          <p className="text-lg font-bold text-gray-800">{(selectedProfile.totalEarnings / 1000).toFixed(1)}k</p>
                          <p className="text-[10px] text-gray-500 uppercase">Earned</p>
                       </div>
                    </div>
                  ) : (
                    // User Specific Stats
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                       <div className="text-center p-3 rounded-lg bg-purple-50 border border-purple-100">
                          <div className="flex items-center justify-center text-purple-600 mb-1">
                             <ShoppingBag size={18} />
                          </div>
                          <p className="text-lg font-bold text-gray-800">{(selectedProfile as User).totalOrders}</p>
                          <p className="text-xs text-gray-500 uppercase">Total Orders</p>
                       </div>
                       <div className="text-center p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                          <div className="flex items-center justify-center text-emerald-600 mb-1">
                             <CreditCard size={18} />
                          </div>
                          <p className="text-lg font-bold text-gray-800">₹{((selectedProfile as User).totalSpent).toLocaleString()}</p>
                          <p className="text-xs text-gray-500 uppercase">Total Spent</p>
                       </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <button 
                      onClick={() => onNavigateToProfile(selectedProfile.id, isKarigar(selectedProfile) ? 'karigar' : 'user')}
                      className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition shadow-lg flex items-center justify-center"
                    >
                      View Full Management Profile <ArrowRight size={16} className="ml-2"/>
                    </button>
                  </div>
               </div>
            </div>
         </div>
       )}

       {/* Job Details Modal */}
       {selectedJob && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedJob(null)}>
            <div 
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gray-900 p-6 relative">
                 <button 
                    onClick={() => setSelectedJob(null)}
                    className="absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{selectedJob.jobId}</h3>
                      <p className="text-gray-400 text-sm mt-1 flex items-center">
                        <Calendar size={12} className="mr-1"/> {selectedJob.date} • <Clock size={12} className="ml-1 mr-1"/> {selectedJob.timestamp}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        selectedJob.status === 'completed' ? 'bg-green-500 text-white' :
                        selectedJob.status === 'cancelled' ? 'bg-red-500 text-white' :
                        'bg-blue-500 text-white'
                    }`}>
                      {selectedJob.status}
                    </span>
                  </div>
              </div>

              <div className="p-6 space-y-6">
                 {/* Participants */}
                 <div className="grid grid-cols-2 gap-6 pb-6 border-b border-gray-100">
                    <div>
                       <p className="text-xs font-bold text-gray-500 uppercase mb-2">Customer</p>
                       <div className="flex items-start gap-3">
                          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                             <UserIcon size={20} />
                          </div>
                          <div>
                             <p className="font-semibold text-gray-800 text-sm">{getProfileName(selectedJob.userId, 'user')}</p>
                             <p 
                               className="text-xs text-blue-600 font-mono cursor-pointer hover:underline"
                               onClick={() => { setSelectedJob(null); onNavigateToProfile(selectedJob.userId, 'user'); }}
                             >
                               {selectedJob.userId}
                             </p>
                          </div>
                       </div>
                    </div>
                    <div>
                       <p className="text-xs font-bold text-gray-500 uppercase mb-2">Karigar</p>
                       <div className="flex items-start gap-3">
                          <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                             <Wrench size={20} />
                          </div>
                          <div>
                             <p className="font-semibold text-gray-800 text-sm">{getProfileName(selectedJob.karigarId, 'karigar')}</p>
                             <p 
                               className="text-xs text-blue-600 font-mono cursor-pointer hover:underline"
                               onClick={() => { setSelectedJob(null); onNavigateToProfile(selectedJob.karigarId, 'karigar'); }}
                             >
                               {selectedJob.karigarId}
                             </p>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Details */}
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center text-gray-700">
                          <Briefcase size={18} className="mr-3 text-gray-400"/>
                          <span className="text-sm font-medium">Service Category</span>
                       </div>
                       <span className="font-semibold text-gray-900">{selectedJob.category}</span>
                    </div>
                    <div className="flex items-center justify-between">
                       <div className="flex items-center text-gray-700">
                          <MapPin size={18} className="mr-3 text-gray-400"/>
                          <span className="text-sm font-medium">Location</span>
                       </div>
                       <span className="font-semibold text-gray-900 text-right text-sm max-w-[200px]">{selectedJob.address}</span>
                    </div>
                 </div>

                 {/* Financials */}
                 <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-sm text-gray-600">Job Value</span>
                       <span className="font-bold text-gray-900">₹ {selectedJob.amount}</span>
                    </div>
                    {/* Note: In a real scenario, we'd pass commissionRate to show breakdown, 
                        but for now displaying main transaction value is sufficient for Service Details */}
                    <div className="pt-2 mt-2 border-t border-gray-200 flex justify-between items-center">
                       <span className="text-xs font-bold text-gray-500 uppercase">Total Transaction</span>
                       <span className="font-bold text-green-600 text-lg">₹ {selectedJob.amount}</span>
                    </div>
                 </div>
              </div>
            </div>
         </div>
       )}

       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
             <h2 className="text-xl font-bold text-gray-800">
               {viewMode === 'map' ? 'Live Operation Map' : 'Jobs Management'}
             </h2>
             {viewMode === 'map' && (
                <div className="flex items-center space-x-2 bg-red-50 px-2 py-1 rounded-full border border-red-100">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-xs font-semibold text-red-500">LIVE</span>
                </div>
             )}
          </div>
          <div className="flex bg-gray-100 rounded-lg p-1 self-stretch sm:self-auto">
            <button 
              onClick={() => setViewMode('map')}
              className={`flex-1 sm:flex-none justify-center px-4 py-1.5 rounded-md text-sm font-medium flex items-center transition-all ${viewMode === 'map' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <MapIcon size={16} className="mr-2"/> Map
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`flex-1 sm:flex-none justify-center px-4 py-1.5 rounded-md text-sm font-medium flex items-center transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <List size={16} className="mr-2"/> List
            </button>
          </div>
       </div>

      {viewMode === 'map' ? (
        <div className="flex flex-col h-full min-h-[500px]">
           {/* Map & Controls */}
           <div className="flex-1 flex flex-col">
              {/* Search Controls */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-4">
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                  Search Map (Pan India)
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find Karigar or User..."
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-colors hover:bg-white"
                  />
                </div>
              </div>

              {/* Map Container */}
              <div 
                ref={mapRef}
                className={`relative w-full flex-1 bg-gray-200 rounded-xl overflow-hidden shadow-inner border border-gray-300 ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''} min-h-[400px]`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
              >
                {/* Zoom Controls Overlay */}
                <div className="absolute top-4 right-4 z-40 flex flex-col gap-2">
                  <button 
                    onClick={handleZoomIn} 
                    className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50 border border-gray-200 text-gray-700"
                    title="Zoom In"
                  >
                    <Plus size={20} />
                  </button>
                  <button 
                    onClick={handleZoomOut} 
                    className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50 border border-gray-200 text-gray-700"
                    title="Zoom Out"
                  >
                    <Minus size={20} />
                  </button>
                  <button 
                    onClick={handleResetView} 
                    className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50 border border-gray-200 text-gray-700"
                    title="Reset View"
                  >
                    <Maximize size={20} />
                  </button>
                </div>

                {/* Zoom Info Badge */}
                <div className="absolute top-4 left-4 z-30 pointer-events-none">
                  <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3">
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Live View</p>
                        <p className="text-sm font-bold text-gray-900 flex items-center">
                          <MapPin size={12} className="mr-1 text-indigo-600" />
                          Pan India
                        </p>
                      </div>
                      <div className="h-8 w-px bg-gray-200"></div>
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Zoom</p>
                        <p className="text-sm font-mono text-gray-700">{zoom.toFixed(1)}x</p>
                      </div>
                  </div>
                </div>
                
                {/* Transformable Map Content */}
                <div 
                  className="w-full h-full relative transition-transform duration-100 ease-out origin-center"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  }}
                >
                  {/* Grid Background Pattern */}
                  <div className="absolute inset-0 opacity-10 pointer-events-none" 
                      style={{ backgroundImage: 'radial-gradient(#6b7280 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                  </div>
                  
                  {/* Heatmap Layers */}
                  {heatmap.map((point) => (
                    <div
                      key={`heat-${point.id}`}
                      className="absolute rounded-full blur-xl bg-orange-400/30 transition-all duration-1000 ease-in-out"
                      style={{
                        left: `${point.x}%`,
                        top: `${point.y}%`,
                        width: `${point.intensity * 8}px`,
                        height: `${point.intensity * 8}px`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                  ))}

                  {/* User Pins */}
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProfile(user);
                      }}
                      className="absolute transition-all duration-500 ease-linear group z-10 cursor-pointer"
                      style={{ left: `${user.x}%`, top: `${user.y}%` }}
                    >
                      <div 
                        className={`p-1 rounded-full shadow-sm hover:ring-2 hover:ring-offset-1 hover:ring-blue-400 transition-all ${user.status === 'blocked' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}
                        style={{ transform: `scale(${1 / zoom})` }}
                      >
                        <UserIcon size={12} fill="currentColor" />
                      </div>
                      <div 
                        className="absolute bottom-full left-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-20 pointer-events-none shadow-lg origin-bottom"
                        style={{ transform: `translateX(-50%) scale(${1 / zoom})` }}
                      >
                        <p className="font-bold">{user.id}</p>
                        <p className="text-[10px] text-gray-300">Click for Profile</p>
                      </div>
                    </div>
                  ))}

                  {/* Karigar Pins */}
                  {filteredKarigars.map((karigar) => (
                    <div
                      key={karigar.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProfile(karigar);
                      }}
                      className="absolute transition-all duration-[3000ms] ease-linear group z-20 cursor-pointer"
                      style={{ left: `${karigar.x}%`, top: `${karigar.y}%` }}
                    >
                      <div 
                        className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 shadow-md transition-transform hover:scale-110 hover:ring-2 hover:ring-offset-1 hover:ring-purple-400
                          ${karigar.status === 'working' ? 'bg-purple-500 border-purple-200' : 
                            karigar.status === 'en-route' ? 'bg-green-500 border-green-200' : 
                            'bg-gray-700 border-gray-300'}`}
                        style={{ transform: `scale(${1 / zoom})` }}
                      >
                        {karigar.status === 'en-route' ? <Navigation size={12} color="white" className="animate-pulse" /> : 
                        karigar.status === 'working' ? <Zap size={12} color="white" /> :
                        <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      
                      <div 
                        className="absolute top-full left-1/2 mt-2 px-2 py-1 bg-white text-gray-800 text-xs font-semibold rounded shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 whitespace-nowrap z-30 pointer-events-none origin-top"
                        style={{ transform: `translateX(-50%) scale(${1 / zoom})` }}
                      >
                        <p>{karigar.name}</p>
                        <p className="text-[10px] text-gray-500 font-normal">{karigar.category}</p>
                        <p className="text-[10px] text-blue-500">Click for details</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Interactive Legend / Filters */}
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-3 rounded-xl shadow-lg border border-gray-200 text-xs z-30 min-w-[140px]">
                  <p className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wide">Visible Layers</p>
                  
                  <button 
                    onClick={() => setShowIdle(!showIdle)}
                    className={`flex items-center gap-2 mb-2 w-full text-left transition-opacity ${!showIdle ? 'opacity-40 grayscale' : 'opacity-100'}`}
                  >
                    <div className="w-3 h-3 bg-gray-700 rounded-full shadow-sm"></div> 
                    <span className="font-medium text-gray-700">Karigar (Idle)</span>
                    {!showIdle && <EyeOff size={10} className="ml-auto text-gray-400"/>}
                  </button>

                  <button 
                    onClick={() => setShowEnRoute(!showEnRoute)}
                    className={`flex items-center gap-2 mb-2 w-full text-left transition-opacity ${!showEnRoute ? 'opacity-40 grayscale' : 'opacity-100'}`}
                  >
                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div> 
                    <span className="font-medium text-gray-700">On Route</span>
                    {!showEnRoute && <EyeOff size={10} className="ml-auto text-gray-400"/>}
                  </button>

                  <button 
                    onClick={() => setShowWorking(!showWorking)}
                    className={`flex items-center gap-2 mb-2 w-full text-left transition-opacity ${!showWorking ? 'opacity-40 grayscale' : 'opacity-100'}`}
                  >
                    <div className="w-3 h-3 bg-purple-500 rounded-full shadow-sm"></div> 
                    <span className="font-medium text-gray-700">Working</span>
                    {!showWorking && <EyeOff size={10} className="ml-auto text-gray-400"/>}
                  </button>

                  <button 
                    onClick={() => setShowUsers(!showUsers)}
                    className={`flex items-center gap-2 mb-3 w-full text-left transition-opacity ${!showUsers ? 'opacity-40 grayscale' : 'opacity-100'}`}
                  >
                    <div className="w-3 h-3 bg-blue-100 text-blue-600 flex justify-center items-center rounded-full text-[8px] font-bold shadow-sm border border-blue-200">U</div> 
                    <span className="font-medium text-gray-700">Users</span>
                    {!showUsers && <EyeOff size={10} className="ml-auto text-gray-400"/>}
                  </button>

                  <div className="mt-2 text-[10px] text-gray-400 border-t pt-2 flex items-center justify-center">
                    <Move size={10} className="mr-1"/> Pan & Zoom Enabled
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button 
                  onClick={onDispatchJob}
                  className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition-all"
                >
                  <Zap className="mr-2" size={18} />
                  Simulate New Job Dispatch
                </button>
              </div>
           </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
           {/* Tab Navigation */}
           <div className="border-b border-gray-200 flex flex-col xl:flex-row xl:items-center justify-between">
             <nav className="flex space-x-2 sm:space-x-4 px-4 sm:px-6 pt-4 overflow-x-auto" aria-label="Tabs">
                {/* Tabs Buttons */}
                <button
                  onClick={() => setListTab('active')}
                  className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    listTab === 'active' 
                      ? 'border-indigo-500 text-indigo-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <Clock size={16} className="mr-2" />
                    Active
                    <span className="ml-2 bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs">
                      {logs.filter(l => ['dispatched', 'accepted'].includes(l.status)).length}
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => setListTab('completed')}
                  className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    listTab === 'completed' 
                      ? 'border-green-500 text-green-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <CheckCircle size={16} className="mr-2" />
                    Completed
                    <span className="ml-2 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                      {logs.filter(l => l.status === 'completed').length}
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => setListTab('cancelled')}
                  className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    listTab === 'cancelled' 
                      ? 'border-red-500 text-red-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <XCircle size={16} className="mr-2" />
                    Cancelled
                    <span className="ml-2 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs">
                      {logs.filter(l => l.status === 'cancelled').length}
                    </span>
                  </div>
                </button>
             </nav>
             
             {/* Filter & Export Bar */}
             <div className="flex flex-col sm:flex-row items-center gap-2 p-3 bg-gray-50 border-t xl:border-t-0 xl:border-l border-gray-200">
               {/* Search */}
               <div className="relative w-full sm:w-auto">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input 
                    type="text" 
                    placeholder="Search Job ID / Karigar / User..."
                    value={listSearchQuery}
                    onChange={(e) => setListSearchQuery(e.target.value)}
                    className="text-sm bg-white border border-gray-300 rounded-md pl-8 pr-2 py-1.5 outline-none text-gray-600 w-full sm:w-64"
                  />
               </div>

               <div className="flex flex-col sm:flex-row items-stretch sm:items-center w-full sm:w-auto gap-2">
                 <div className="flex items-center bg-white border border-gray-300 rounded-md px-2 py-1.5 flex-1 sm:flex-none">
                    <Filter size={14} className="text-gray-400 mr-2" />
                    <select 
                      className="text-sm bg-transparent outline-none text-gray-600 w-full"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                      <option value="All">All Categories</option>
                      {categories.filter(c => c.active).map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                 </div>
                 <input 
                   type="date" 
                   className="text-sm bg-white border border-gray-300 rounded-md px-2 py-1.5 outline-none text-gray-600 flex-1 sm:flex-none"
                   value={dateFilter}
                   onChange={(e) => setDateFilter(e.target.value)}
                 />
                 <div className="flex gap-2">
                    <button onClick={() => handleExport('csv')} className="flex-1 p-1.5 text-gray-500 hover:text-green-600 border border-gray-300 bg-white rounded-md flex justify-center" title="Export CSV"><FileSpreadsheet size={16}/></button>
                    <button onClick={() => handleExport('pdf')} className="flex-1 p-1.5 text-gray-500 hover:text-red-600 border border-gray-300 bg-white rounded-md flex justify-center" title="Export PDF"><FileText size={16}/></button>
                 </div>
               </div>
             </div>
           </div>

           <div className="overflow-x-auto flex-1">
             <table className="min-w-full divide-y divide-gray-200">
               <thead className="bg-gray-50">
                 <tr>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job ID</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Karigar</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date / Time</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                 </tr>
               </thead>
               <tbody className="bg-white divide-y divide-gray-200">
                 {displayedJobs.length > 0 ? (
                   displayedJobs.map((job) => (
                     <tr key={job.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{job.jobId}</td>
                        <td 
                          className="px-6 py-4 whitespace-nowrap text-xs text-blue-600 font-mono hover:underline cursor-pointer"
                          title="View Customer Profile"
                          onClick={() => onNavigateToProfile(job.userId, 'user')}
                        >
                          {job.userId}
                        </td>
                        <td 
                          className="px-6 py-4 whitespace-nowrap text-xs text-blue-600 font-mono hover:underline cursor-pointer"
                          title="View Karigar Profile"
                          onClick={() => onNavigateToProfile(job.karigarId, 'karigar')}
                        >
                          {job.karigarId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600">{job.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">{job.date} <span className="text-gray-400">{job.timestamp}</span></td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 max-w-[150px] truncate" title={job.address}>{job.address}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-gray-700">₹{job.amount}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-[10px] leading-4 font-semibold rounded-full uppercase ${
                             job.status === 'accepted' ? 'bg-blue-100 text-blue-800' : 
                             job.status === 'dispatched' ? 'bg-yellow-100 text-yellow-800' :
                             job.status === 'completed' ? 'bg-green-100 text-green-800' :
                             'bg-red-100 text-red-800'
                          }`}>
                            {job.status}
                          </span>
                        </td>
                        <td 
                          className="px-6 py-4 whitespace-nowrap text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
                          onClick={() => handleViewDetails(job)}
                        >
                           {listTab === 'active' ? 'Track Live' : 'View Service Details'}
                        </td>
                     </tr>
                   ))
                 ) : (
                    <tr>
                      <td colSpan={9} className="px-6 py-10 text-center text-gray-500">
                        No jobs found matching your filters.
                      </td>
                    </tr>
                 )}
               </tbody>
             </table>
           </div>
        </div>
      )}
    </div>
  );
};

export default JobTracking;
