
import React, { useState } from 'react';
import { 
  Bell, Save, Plus, CreditCard, FileText, HelpCircle, Shield, Users, Wrench, X, Check,
  Zap, Droplet, Hammer, Paintbrush, Thermometer, Scissors, Truck, Home, Smartphone, Briefcase, LucideProps, Upload, IndianRupee,
  Phone, Mail, Headphones
} from 'lucide-react';
import { Category } from '../types';

interface SettingsProps {
  showNotification: (msg: string, type?: 'success' | 'error') => void;
  categories: Category[];
  onUpdateCategories: (cats: Category[]) => void;
  commissionRate: number;
  onUpdateCommission: (rate: number) => void;
}

// Icon Mapping
const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  'Zap': Zap,
  'Droplet': Droplet,
  'Hammer': Hammer,
  'Paintbrush': Paintbrush,
  'Thermometer': Thermometer,
  'Scissors': Scissors,
  'Truck': Truck,
  'Home': Home,
  'Smartphone': Smartphone,
  'Briefcase': Briefcase,
  'Wrench': Wrench
};

const AVAILABLE_ICONS = Object.keys(ICON_MAP);

const Settings: React.FC<SettingsProps> = ({ 
  showNotification, 
  categories, 
  onUpdateCategories,
  commissionRate,
  onUpdateCommission
}) => {
  const [razorpayLink, setRazorpayLink] = useState('https://rzp.io/l/karigar_wallet_recharge');
  const [supportPhone, setSupportPhone] = useState('+91 98765 43210');
  const [supportEmail, setSupportEmail] = useState('support@mikaragir.com');
  
  // Local state for adding category UI
  const [isAdding, setIsAdding] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Briefcase');

  // Local state for commission input (to allow typing before saving)
  const [localCommission, setLocalCommission] = useState(commissionRate.toString());

  const handleSaveCategory = () => {
    const trimmedName = newCatName.trim();
    if (!trimmedName) {
      showNotification('Category name cannot be empty', 'error');
      return;
    }
    
    if (categories.some(c => c.name.toLowerCase() === trimmedName.toLowerCase())) {
      showNotification('Category already exists', 'error');
      return;
    }

    onUpdateCategories([...categories, { name: trimmedName, active: true, icon: newCatIcon }]);
    showNotification(`Category "${trimmedName}" added successfully`, 'success');
    setNewCatName('');
    setNewCatIcon('Briefcase');
    setIsAdding(false);
  };

  const handleCancelAdd = () => {
    setNewCatName('');
    setNewCatIcon('Briefcase');
    setIsAdding(false);
  };

  const handleToggleCategory = (index: number) => {
    // Immutable update to ensure React re-renders correctly
    const newCats = categories.map((cat, i) => 
      i === index ? { ...cat, active: !cat.active } : cat
    );
    const updatedCat = newCats[index];
    onUpdateCategories(newCats);
    showNotification(
      `Category "${updatedCat.name}" ${updatedCat.active ? 'activated' : 'deactivated'}`, 
      'success'
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500KB limit
         showNotification('Image too large. Please use a smaller image (< 500KB).', 'error');
         return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCatIcon(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCommission = () => {
    const val = parseFloat(localCommission);
    if (isNaN(val) || val < 0) {
      showNotification('Please enter a valid positive number for service fees.', 'error');
      return;
    }
    onUpdateCommission(val);
    showNotification(`Service fees rate updated to ₹${val} per active job`, 'success');
  };

  const handleSaveSupport = () => {
    showNotification('Support contact details updated successfully', 'success');
  };

  const renderIcon = (iconName: string, className?: string) => {
    // Check if it's a data URL (uploaded image)
    if (iconName.startsWith('data:') || iconName.startsWith('http') || iconName.startsWith('/')) {
         return <img src={iconName} alt="icon" className={`w-5 h-5 object-contain ${className}`} />;
    }
    const IconComponent = ICON_MAP[iconName] || Briefcase;
    return <IconComponent size={18} className={className} />;
  };

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">System Configuration</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Category Management */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">Service Categories</h3>
            {!isAdding && (
              <button 
                onClick={() => setIsAdding(true)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={16} className="mr-1" /> Add New
              </button>
            )}
          </div>
          
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
             {/* Add New Input */}
             {isAdding && (
               <div className="flex flex-col gap-3 p-4 bg-indigo-50 rounded-lg border border-indigo-100 animate-slide-in">
                 <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Category Name"
                      className="flex-1 text-sm bg-white border border-indigo-200 rounded px-3 py-2 outline-none focus:border-indigo-500"
                      autoFocus
                    />
                 </div>
                 
                 <div className="space-y-2">
                    <p className="text-xs font-semibold text-indigo-800 uppercase">Select Icon:</p>
                    <div className="flex flex-wrap gap-2">
                        {AVAILABLE_ICONS.map((icon) => (
                          <button
                            key={icon}
                            onClick={() => setNewCatIcon(icon)}
                            className={`p-2 rounded-md transition-all flex items-center justify-center ${
                              newCatIcon === icon 
                                ? 'bg-indigo-600 text-white shadow-sm' 
                                : 'bg-white text-gray-500 hover:bg-indigo-100 border border-indigo-100'
                            }`}
                            title={icon}
                          >
                            {renderIcon(icon)}
                          </button>
                        ))}
                        
                        {/* Upload Button */}
                        <label 
                          className={`p-2 rounded-md cursor-pointer transition-all border border-dashed flex items-center justify-center
                            ${newCatIcon.startsWith('data:') 
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                              : 'bg-white text-gray-400 border-gray-300 hover:border-indigo-300 hover:text-indigo-500'
                            }`}
                          title="Upload from Device"
                        >
                          <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                          {newCatIcon.startsWith('data:') ? renderIcon(newCatIcon) : <Upload size={18} />}
                        </label>
                    </div>
                 </div>

                 <div className="flex justify-end gap-2 mt-1">
                    <button 
                      onClick={handleCancelAdd}
                      className="px-3 py-1.5 text-red-600 hover:bg-red-100 rounded text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveCategory}
                      className="px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded text-sm font-medium flex items-center"
                    >
                      <Check size={16} className="mr-1"/> Save
                    </button>
                 </div>
               </div>
             )}

             {categories.map((cat, idx) => (
               <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                 <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-lg flex items-center justify-center w-9 h-9 ${cat.active ? 'bg-white text-indigo-600 shadow-sm' : 'bg-gray-200 text-gray-400'}`}>
                      {renderIcon(cat.icon)}
                   </div>
                   <span className={`font-medium ${cat.active ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{cat.name}</span>
                 </div>
                 
                 <button 
                    onClick={() => handleToggleCategory(idx)}
                    className={`px-2 py-1 text-xs font-semibold rounded border transition-all flex items-center gap-1 ${
                      cat.active 
                        ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                        : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                    }`}
                 >
                    {cat.active ? 'Active' : 'Inactive'}
                 </button>
               </div>
             ))}
          </div>
        </div>

        {/* Global Notifications */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Bell size={20} className="mr-2 text-pink-500" />
            Global Push Notifications
          </h3>
          <p className="text-sm text-gray-500 mb-4">Send alerts to all Users or Karigars instantly.</p>
          <div className="space-y-3">
            <select className="w-full p-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-pink-500 outline-none">
              <option>All Users</option>
              <option>All Karigars</option>
              <option>Both</option>
            </select>
            <textarea 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" 
              rows={3} 
              placeholder="Enter your message here..."
            ></textarea>
            <button 
              onClick={() => showNotification('Notification Sent to selected group', 'success')}
              className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-lg shadow-sm transition"
            >
              Send Notification
            </button>
          </div>
        </div>
      </div>
      
      {/* Service fees Configuration */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <IndianRupee size={20} className="mr-2 text-teal-600" />
          Service fees Configuration
        </h3>
        <p className="text-sm text-gray-500 mb-4">Set the service fee amount charged per active job (accepted/completed).</p>
        
        <div className="flex items-end gap-4">
            <div className="flex-1 max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-1">Service fees Rate (₹ per Job)</label>
                <input 
                    type="number" 
                    value={localCommission}
                    onChange={(e) => setLocalCommission(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition"
                />
            </div>
            <button 
              onClick={handleSaveCommission}
              className="mb-[1px] px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition shadow-sm flex items-center"
            >
              <Save size={18} className="mr-2" /> Update Rate
            </button>
        </div>
      </div>

      {/* Support Contact Configuration */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Headphones size={20} className="mr-2 text-purple-600" />
            Support Contact Configuration
        </h3>
        <p className="text-sm text-gray-500 mb-4">Set the contact details displayed to users for help and support.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Support Phone Number</label>
                <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        value={supportPhone}
                        onChange={(e) => setSupportPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                    />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Support Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="email" 
                        value={supportEmail}
                        onChange={(e) => setSupportEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                    />
                </div>
            </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button 
            onClick={handleSaveSupport}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-sm"
          >
            <Save size={18} className="mr-2" /> Update Support Details
          </button>
        </div>
      </div>

      {/* Razorpay Configuration */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <CreditCard size={20} className="mr-2 text-indigo-600" />
          Wallet Payment Configuration (Razorpay)
        </h3>
        <p className="text-sm text-gray-500 mb-4">Configure the payment gateway links used for wallet recharges in the app.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Razorpay Payment Page Link</label>
                <input 
                    type="text" 
                    value={razorpayLink}
                    onChange={(e) => setRazorpayLink(e.target.value)}
                    placeholder="https://rzp.io/l/..."
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Merchant Key ID (Optional)</label>
                <input 
                    type="password" 
                    placeholder="rzp_live_xxxxxxxx"
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
            </div>
        </div>
         <div className="mt-4 flex justify-end">
          <button 
            onClick={() => showNotification('Payment Gateway Configuration Saved', 'success')}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-sm"
          >
            <Save size={18} className="mr-2" /> Update Configuration
          </button>
        </div>
      </div>

      {/* Terms & Conditions (Split) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
          <FileText size={20} className="mr-2 text-gray-600" />
          Terms & Conditions
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* User Terms */}
            <div className="flex flex-col">
               <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                  <Users size={16} className="mr-2 text-blue-500"/> User Terms
               </h4>
               <p className="text-xs text-gray-500 mb-2">Terms applicable to customers.</p>
               <textarea 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none min-h-[200px] text-sm"
                  defaultValue="1. Introduction
Welcome to Karigar Service Platform. By accessing our app as a User, you agree to these terms...

2. Booking Services
We connect you with service providers. We are not responsible for the quality of work directly..."
               ></textarea>
            </div>

            {/* Karigar Terms */}
             <div className="flex flex-col">
               <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                  <Wrench size={16} className="mr-2 text-orange-500"/> Karigar Terms
               </h4>
               <p className="text-xs text-gray-500 mb-2">Terms applicable to service providers.</p>
               <textarea 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none min-h-[200px] text-sm"
                  defaultValue="1. Registration
To register as a Karigar, you must provide valid KYC documents and pay the registration fee...

2. Service Standards
You agree to maintain professional conduct and a minimum rating of 3.5 stars..."
               ></textarea>
            </div>
        </div>
        <div className="mt-6 flex justify-end">
            <button 
                onClick={() => showNotification('Terms & Conditions updated successfully', 'success')}
                className="px-6 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium shadow-sm"
            >
                Save All Terms
            </button>
        </div>
      </div>

      {/* Privacy Policy */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Shield size={20} className="mr-2 text-green-600" />
            Privacy Policy
        </h3>
        <p className="text-sm text-gray-500 mb-4">Update the privacy policy regarding user and karigar data.</p>
            <textarea 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 outline-none min-h-[160px] text-sm" 
            placeholder="1. Data Collection..."
            defaultValue="1. Data Collection
We collect personal information such as name, phone number, and location to provide services...

2. Data Usage
Your data is used solely for matching you with service providers and processing payments..."
        ></textarea>
        <div className="mt-4 flex justify-end">
            <button 
                onClick={() => showNotification('Privacy Policy updated successfully', 'success')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
            >
                Save Policy
            </button>
        </div>
      </div>
      
      {/* FAQ Management */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
          <HelpCircle size={20} className="mr-2 text-blue-500" />
          FAQ Management
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* User FAQ */}
            <div className="flex flex-col">
               <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                  <Users size={16} className="mr-2 text-blue-500"/> User FAQs
               </h4>
               <textarea 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none min-h-[200px] text-sm"
                  defaultValue="Q: How do I book a service?
A: Select a category from the home screen and choose a service.

Q: How do I pay?
A: You can pay via cash or online wallet after the job is completed."
               ></textarea>
            </div>

            {/* Karigar FAQ */}
             <div className="flex flex-col">
               <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                  <Wrench size={16} className="mr-2 text-orange-500"/> Karigar FAQs
               </h4>
               <textarea 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none min-h-[200px] text-sm"
                  defaultValue="Q: How do I get jobs?
A: Set your status to 'Online' and stay within your service area.

Q: How do I withdraw earnings?
A: Go to Wallet -> Withdraw. Minimum balance required is ₹500."
               ></textarea>
            </div>
        </div>
        <div className="mt-6 flex justify-end">
            <button 
                onClick={() => showNotification('FAQs updated successfully', 'success')}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm"
            >
                Save All FAQs
            </button>
        </div>
      </div>

    </div>
  );
};

export default Settings;
