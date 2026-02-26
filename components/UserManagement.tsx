import React, { useState, useEffect } from 'react';
import { User, Karigar } from '../types';
import { Search, Filter, Ban, CheckCircle, Users, Wrench, FileSpreadsheet, FileText, Eye, Star, MapPin, Phone, ExternalLink, X, Briefcase, IndianRupee, ShoppingBag, CreditCard, Calendar } from 'lucide-react';

interface UserManagementProps {
  initialTab?: 'users' | 'karigars' | null;
  initialSearchTerm?: string;
  users: User[];
  karigars: Karigar[];
  onToggleUser: (id: string) => void;
  onToggleKarigar: (id: string) => void;
  onLocate: (id: string) => void;
  showNotification: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ 
  initialTab, 
  initialSearchTerm = '',
  users, 
  karigars, 
  onToggleUser, 
  onToggleKarigar,
  onLocate,
  showNotification
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'karigars'>('users');
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<User | Karigar | null>(null);

  // Update tab if initialTab prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Update search if initialSearchTerm prop changes (deep link navigation)
  useEffect(() => {
    setSearchTerm(initialSearchTerm);
  }, [initialSearchTerm]);

  // Filter Logic
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.phone.includes(searchTerm);
    const matchesFilter = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredKarigars = karigars.filter(k => {
    const matchesSearch = k.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          k.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          k.phone.includes(searchTerm) ||
                          k.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || 
                          (statusFilter === 'online' && k.online) || 
                          (statusFilter === 'offline' && !k.online);
    return matchesSearch && matchesFilter;
  });

  // Export Logic
  const handleExport = (type: 'csv' | 'pdf') => {
    if (type === 'pdf') {
       showNotification('Downloading PDF Report...', 'success');
      return;
    }
    
    // CSV Export
    const data = activeTab === 'users' ? filteredUsers : filteredKarigars;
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
    a.download = `${activeTab}_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotification('CSV Report downloaded', 'success');
  };

  const handleViewProfile = (profile: User | Karigar) => {
    setSelectedProfile(profile);
  };
  
  const isKarigar = (profile: User | Karigar): profile is Karigar => {
    return (profile as Karigar).category !== undefined;
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Profile Details Modal */}
      {selectedProfile && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedProfile(null)}>
            <div 
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in" 
              onClick={(e) => e.stopPropagation()}
            >
               {/* Header */}
               <div className={`p-6 relative ${isKarigar(selectedProfile) ? 'bg-gradient-to-r from-teal-500 to-emerald-600' : 'bg-gradient-to-r from-blue-500 to-indigo-600'}`}>
                  <button 
                    onClick={() => setSelectedProfile(null)}
                    className="absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <div className="flex items-center gap-5">
                    <div className="h-20 w-20 rounded-full bg-white p-1 shadow-lg flex-shrink-0">
                      <div className="h-full w-full rounded-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-500">
                        {selectedProfile.name.charAt(0)}
                      </div>
                    </div>
                    <div className="text-white">
                      <h3 className="text-2xl font-bold">{selectedProfile.name}</h3>
                      <div className="flex items-center gap-2 mt-1 opacity-90">
                        <span className="bg-black/20 px-2 py-0.5 rounded text-xs font-mono">
                          {selectedProfile.id}
                        </span>
                        <span className="text-sm flex items-center">
                            {isKarigar(selectedProfile) ? (
                            <> <Briefcase size={14} className="mr-1"/> {selectedProfile.category} </>
                            ) : (
                            <> <Users size={14} className="mr-1"/> Customer </>
                            )}
                        </span>
                      </div>
                    </div>
                  </div>
               </div>
               
               {/* Body */}
               <div className="p-6 space-y-6">
                  {/* Status Bar */}
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                             isKarigar(selectedProfile) 
                                ? (selectedProfile.online ? 'bg-green-500' : 'bg-gray-400')
                                : (selectedProfile.status === 'active' ? 'bg-green-500' : 'bg-red-500')
                        }`} />
                        <span className="text-sm font-medium text-gray-700">
                            {isKarigar(selectedProfile) 
                                ? (selectedProfile.online ? 'Currently Online' : 'Currently Offline')
                                : (selectedProfile.status === 'active' ? 'Account Active' : 'Account Blocked')
                            }
                        </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center">
                        Joined: {selectedProfile.joinedDate}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                     <div>
                        <p className="text-xs text-gray-500 mb-1 flex items-center"><Phone size={12} className="mr-1"/> Contact Number</p>
                        <p className="text-sm font-semibold text-gray-800">{selectedProfile.phone}</p>
                     </div>
                     <div>
                        <p className="text-xs text-gray-500 mb-1 flex items-center"><MapPin size={12} className="mr-1"/> Primary Location</p>
                        <p className="text-sm font-semibold text-gray-800 line-clamp-2">{selectedProfile.address}</p>
                     </div>
                  </div>

                  {isKarigar(selectedProfile) ? (
                    // Karigar Specific Stats
                    <div className="grid grid-cols-3 gap-4">
                       <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-100">
                          <div className="flex items-center gap-2 mb-2">
                             <Star size={18} className="text-yellow-500 fill-current" />
                             <span className="text-xs font-bold text-yellow-700 uppercase">Rating</span>
                          </div>
                          <p className="text-2xl font-bold text-gray-800">{selectedProfile.rating}</p>
                       </div>
                       <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                          <div className="flex items-center gap-2 mb-2">
                             <Briefcase size={18} className="text-blue-500" />
                             <span className="text-xs font-bold text-blue-700 uppercase">Jobs</span>
                          </div>
                          <p className="text-2xl font-bold text-gray-800">{selectedProfile.totalJobs}</p>
                       </div>
                       <div className="p-3 rounded-xl bg-green-50 border border-green-100">
                          <div className="flex items-center gap-2 mb-2">
                             <IndianRupee size={18} className="text-green-500" />
                             <span className="text-xs font-bold text-green-700 uppercase">Earned</span>
                          </div>
                          <p className="text-2xl font-bold text-gray-800">{(selectedProfile.totalEarnings / 1000).toFixed(1)}k</p>
                       </div>
                    </div>
                  ) : (
                    // User Specific Stats
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-between">
                          <div>
                             <p className="text-xs font-bold text-purple-700 uppercase mb-1">Total Orders</p>
                             <p className="text-2xl font-bold text-gray-800">{(selectedProfile as User).totalOrders}</p>
                          </div>
                          <ShoppingBag size={32} className="text-purple-200" />
                       </div>
                       <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                          <div>
                             <p className="text-xs font-bold text-emerald-700 uppercase mb-1">Lifetime Spent</p>
                             <p className="text-2xl font-bold text-gray-800">₹{((selectedProfile as User).totalSpent).toLocaleString()}</p>
                          </div>
                          <CreditCard size={32} className="text-emerald-200" />
                       </div>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="pt-4 border-t border-gray-100 flex gap-3">
                     <button 
                       onClick={() => {
                           onLocate(selectedProfile.id);
                           setSelectedProfile(null);
                       }}
                       className="flex-1 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition flex items-center justify-center"
                     >
                       <MapPin size={16} className="mr-2"/> Locate on Map
                     </button>
                     {isKarigar(selectedProfile) ? (
                        <button 
                            onClick={() => {
                                onToggleKarigar(selectedProfile.id);
                                // Update local state to reflect change immediately in modal
                                setSelectedProfile({...selectedProfile, online: !selectedProfile.online});
                            }}
                            className={`flex-1 py-2.5 rounded-lg font-medium text-white transition flex items-center justify-center ${selectedProfile.online ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            {selectedProfile.online ? <><Ban size={16} className="mr-2"/> Suspend</> : <><CheckCircle size={16} className="mr-2"/> Activate</>}
                        </button>
                     ) : (
                        <button 
                            onClick={() => {
                                onToggleUser(selectedProfile.id);
                                // Update local state
                                setSelectedProfile({...selectedProfile, status: selectedProfile.status === 'active' ? 'blocked' : 'active'});
                            }}
                            className={`flex-1 py-2.5 rounded-lg font-medium text-white transition flex items-center justify-center ${selectedProfile.status === 'active' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            {selectedProfile.status === 'active' ? <><Ban size={16} className="mr-2"/> Block</> : <><CheckCircle size={16} className="mr-2"/> Unblock</>}
                        </button>
                     )}
                  </div>
               </div>
            </div>
         </div>
       )}

      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Customer and Karagir Management</h2>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder={`Search ${activeTab === 'users' ? 'Name / Phone' : 'Name / Phone / Category'}`}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none w-full sm:w-72"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            {/* Filter Dropdown */}
            <div className="relative flex-1 sm:flex-none">
                <button 
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className={`flex items-center justify-center px-4 py-2 border rounded-lg hover:bg-gray-50 text-gray-700 w-full ${statusFilter !== 'all' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'border-gray-300'}`}
                >
                <Filter size={18} className="mr-2" />
                {statusFilter === 'all' ? 'Filter' : `Status: ${statusFilter}`}
                </button>
                
                {showFilterMenu && (
                <div className="absolute top-full mt-2 right-0 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-50 p-1">
                    <button onClick={() => { setStatusFilter('all'); setShowFilterMenu(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">All</button>
                    {activeTab === 'users' ? (
                    <>
                        <button onClick={() => { setStatusFilter('active'); setShowFilterMenu(false); }} className="block w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 rounded">Active Only</button>
                        <button onClick={() => { setStatusFilter('blocked'); setShowFilterMenu(false); }} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded">Blocked Only</button>
                    </>
                    ) : (
                    <>
                        <button onClick={() => { setStatusFilter('online'); setShowFilterMenu(false); }} className="block w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 rounded">Online Only</button>
                        <button onClick={() => { setStatusFilter('offline'); setShowFilterMenu(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded">Offline Only</button>
                    </>
                    )}
                </div>
                )}
            </div>

            {/* Export Buttons */}
            <div className="flex gap-2">
                <button 
                onClick={() => handleExport('csv')}
                className="flex items-center justify-center px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:text-green-700 transition"
                title="Download Excel/CSV"
                >
                <FileSpreadsheet size={18} />
                </button>
                <button 
                onClick={() => handleExport('pdf')}
                className="flex items-center justify-center px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:text-red-700 transition"
                title="Download PDF"
                >
                <FileText size={18} />
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit overflow-x-auto max-w-full">
        <button
          onClick={() => { setActiveTab('users'); setStatusFilter('all'); }}
          className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'users' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users size={16} className="mr-2" />
          Customer
        </button>
        <button
          onClick={() => { setActiveTab('karigars'); setStatusFilter('all'); }}
          className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'karigars' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Wrench size={16} className="mr-2" />
          Karagir
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {activeTab === 'users' ? (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Info</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Live Location Address</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stats</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </>
                ) : (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Partner Details</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Live Location Address</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stats</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Availability</th>
                  </>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activeTab === 'users' ? (
                // Users Rows
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-500 mb-1"><Phone size={12} className="mr-1"/>{user.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                          onClick={() => onLocate(user.id)}
                          className="flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline cursor-pointer group"
                        >
                          <MapPin size={12} className="mr-1 text-blue-400 group-hover:text-blue-600"/> 
                          {user.address}
                          <ExternalLink size={10} className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">Joined: {user.joinedDate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-semibold">{user.totalOrders} Orders</div>
                        <div className="text-xs text-gray-500">Spent: ₹{user.totalSpent}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.status === 'active' ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                       <button 
                        onClick={() => handleViewProfile(user)}
                        className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md transition"
                        title="View Profile"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => onToggleUser(user.id)}
                        className={`flex items-center px-3 py-1 rounded-md transition ${
                          user.status === 'active' 
                            ? 'text-red-600 hover:bg-red-50' 
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                      >
                        {user.status === 'active' ? <><Ban size={14} className="mr-1"/> Block Customer</> : <><CheckCircle size={14} className="mr-1"/> Unblock</>}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                // Karigars Rows
                filteredKarigars.map((karigar) => (
                  <tr key={karigar.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{karigar.name}</div>
                        <div className="text-xs text-gray-500">{karigar.id} • {karigar.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {karigar.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                           onClick={() => onLocate(karigar.id)}
                           className="flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline cursor-pointer group"
                        >
                            <MapPin size={12} className="mr-1 text-blue-400 group-hover:text-blue-600"/> 
                            {karigar.address}
                            <ExternalLink size={10} className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex items-center text-xs text-gray-400 mt-0.5">
                            {karigar.rating} <Star size={10} className="mx-1 text-yellow-500 fill-current" /> Rating
                        </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                         <div className="text-sm text-gray-900 font-semibold">{karigar.totalJobs} Jobs</div>
                         <div className="text-xs text-gray-500">Earned: ₹{karigar.totalEarnings}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        karigar.online ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {karigar.online ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                      <button 
                        onClick={() => handleViewProfile(karigar)}
                        className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md transition"
                        title="View Profile"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => onToggleKarigar(karigar.id)}
                        className={`flex items-center px-3 py-1 rounded-md transition ${
                          karigar.online 
                            ? 'text-red-600 hover:bg-red-50' 
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                      >
                        {karigar.online ? <><Ban size={14} className="mr-1"/> Suspend Partner</> : <><CheckCircle size={14} className="mr-1"/> Activate</>}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {((activeTab === 'users' && filteredUsers.length === 0) || (activeTab === 'karigars' && filteredKarigars.length === 0)) && (
          <div className="p-8 text-center text-gray-500">
            No results found matching your search or filter.
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;