import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RotateCw, Trash2, ExternalLink, Calendar, Users, MessageSquare } from 'lucide-react';
import api from '../services/api';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    try {
      const { data } = await api.get('/campaign');
      setCampaigns(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed fetching history natively', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCampaigns(); }, []);

  const handleUseAgain = (id) => {
    navigate(`/send-message?cloneId=${id}`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-green-100 text-green-600">Completed</span>;
      case 'pending': return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-yellow-100 text-yellow-600">Pending</span>;
      case 'processing': return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-600 animate-pulse">Processing</span>;
      default: return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-gray-100 text-gray-500">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Campaign History</h1>
          <p className="text-gray-500 mt-1 text-sm">Review your previous broadcasts and re-use configurations natively!</p>
        </div>
        <button onClick={() => navigate('/send-message')} className="mt-4 sm:mt-0 px-6 py-2.5 bg-primary-600 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-primary-500/30 transition-all">
          New Campaign
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
          <div className="relative w-72">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search campaign name..." className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
          </div>
          <button onClick={fetchCampaigns} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all">
            <RotateCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-500 text-[10px] uppercase tracking-widest font-black">
                <th className="p-4 border-b border-gray-100">Campaign Name</th>
                <th className="p-4 border-b border-gray-100">Status</th>
                <th className="p-4 border-b border-gray-100">Sent to</th>
                <th className="p-4 border-b border-gray-100">Message Type</th>
                <th className="p-4 border-b border-gray-100">Date Spawned</th>
                <th className="p-4 border-b border-gray-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {campaigns.length === 0 && !loading && (
                <tr><td colSpan="6" className="p-12 text-center text-gray-400 font-medium">No previous campaigns found natively!</td></tr>
              )}
              {campaigns.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="p-4">
                    <div className="font-bold text-gray-800 flex items-center">
                      <MessageSquare size={16} className="mr-2 text-primary-500" />
                      {c.name}
                    </div>
                    {c.schedule_time && (
                      <div className="text-[10px] text-yellow-600 mt-1 flex items-center font-bold">
                        <Calendar size={12} className="mr-1" /> Scheduled
                      </div>
                    )}
                  </td>
                  <td className="p-4">{getStatusBadge(c.status)}</td>
                  <td className="p-4">
                    <div className="flex items-center text-gray-700 font-bold">
                      <Users size={16} className="mr-1.5 text-gray-400" />
                      {c.contactCount || 0} contacts
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-black uppercase">{c.type}</span>
                  </td>
                  <td className="p-4 text-xs text-gray-500 font-medium">
                    {new Date(c.createdAt).toLocaleDateString()} at {new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleUseAgain(c._id)} className="inline-flex items-center px-3 py-1.5 bg-primary-50 text-primary-600 text-xs font-bold rounded-lg hover:bg-primary-600 hover:text-white transition-all">
                      <ExternalLink size={14} className="mr-1.5" /> Use Again
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
