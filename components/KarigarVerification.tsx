
import React, { useState } from 'react';
import { VerificationRequest } from '../types';
import { FileText, Check, X, AlertCircle, CheckCircle, FileSpreadsheet, Download, Filter, Phone } from 'lucide-react';

interface KarigarVerificationProps {
  requests: VerificationRequest[];
  onUpdateRequest: (id: string, status: 'approved' | 'rejected') => void;
  showNotification: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const KarigarVerification: React.FC<KarigarVerificationProps> = ({ requests, onUpdateRequest, showNotification }) => {
  const [statusFilter, setStatusFilter] = useState('all');

  const handleAction = (id: string, action: 'approved' | 'rejected') => {
    onUpdateRequest(id, action);
  };

  const handleViewDocs = (name: string, type: string) => {
    showNotification(`Opening ${type} for ${name}...`, 'info');
  };

  const filteredRequests = requests.filter(req => 
    statusFilter === 'all' || req.status === statusFilter
  );

  const handleExport = () => {
    const headers = 'ID,Name,Phone,Category,DocType,PaymentStatus,TxnRef,Status,RequestDate';
    const rows = filteredRequests.map(req => `${req.id},${req.name},${req.phone},${req.category},${req.documentType},${req.paymentStatus},${req.transactionRef || '-'},${req.status},${req.requestDate}`).join('\n');
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verification_requests_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotification('Export successful', 'success');
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Karigar KYC Verification</h2>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Filter */}
            <div className="relative flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm flex-1">
                <Filter size={16} className="text-gray-400 mr-2" />
                <select 
                    className="text-sm text-gray-700 outline-none bg-transparent w-full"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">All Requests</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {/* Export */}
             <div className="flex gap-2">
                <button onClick={handleExport} className="flex items-center justify-center p-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-green-700 transition" title="Export CSV">
                  <FileSpreadsheet size={18} />
                </button>
                <button onClick={() => showNotification('Downloading PDF...', 'success')} className="flex items-center justify-center p-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-red-700 transition" title="Print/PDF">
                  <Download size={18} />
                </button>
            </div>
        </div>
      </div>
      
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md flex items-start">
        <AlertCircle className="text-yellow-600 mr-3 mt-0.5" size={20} />
        <div>
          <p className="text-sm text-yellow-700 font-semibold">Verification Policy</p>
          <p className="text-sm text-yellow-600 mt-1">
            Ensure the ₹200 registration fee is marked as "Paid" before approving any Karigar profile. Check all uploaded documents carefully.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment (₹200)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Req Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{req.name}</div>
                    <div className="text-xs text-gray-500">{req.id} • {req.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                     <div className="flex items-center text-sm text-gray-500 mb-1"><Phone size={12} className="mr-1"/>{req.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700 font-medium">{req.documentType}</div>
                    <button 
                        onClick={() => handleViewDocs(req.name, req.documentType)}
                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center mt-1"
                    >
                        <FileText size={12} className="mr-1"/> View File
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        req.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                        {req.paymentStatus.toUpperCase()}
                    </span>
                    {req.transactionRef && (
                        <div className="text-[10px] text-gray-400 mt-1 font-mono">Ref: {req.transactionRef}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     {req.requestDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {req.status === 'pending' ? (
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => handleAction(req.id, 'approved')}
                                disabled={req.paymentStatus !== 'paid'}
                                className={`p-1.5 rounded-md transition ${
                                    req.paymentStatus === 'paid' ? 'text-green-600 hover:bg-green-100' : 'text-gray-300 cursor-not-allowed'
                                }`}
                                title="Approve"
                            >
                                <Check size={18} />
                            </button>
                            <button 
                                onClick={() => handleAction(req.id, 'rejected')}
                                className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition"
                                title="Reject"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    ) : (
                        <span className={`flex items-center text-sm font-bold ${
                            req.status === 'approved' ? 'text-green-600' : 'text-red-600'
                        }`}>
                            {req.status === 'approved' ? <CheckCircle size={16} className="mr-1"/> : <X size={16} className="mr-1"/>}
                            {req.status === 'approved' ? 'Approved' : 'Rejected'}
                        </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredRequests.length === 0 && (
          <p className="text-gray-500 text-center py-8">No verifications found.</p>
        )}
      </div>
    </div>
  );
};

export default KarigarVerification;