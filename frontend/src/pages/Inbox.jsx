import { useState, useEffect } from 'react';
import { MessageSquare, RefreshCw, Smartphone, Clock, User, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export default function Inbox() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/messages/inbox');
      if (Array.isArray(data)) {
        setMessages(data);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load inbox:', err);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in-up pb-8 max-w-7xl mx-auto text-gray-800">
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between mb-8 pb-6 border-b border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Customer Inbox / Responses</h1>
          <p className="text-gray-500 mt-1 text-sm">Real-time incoming replies securely captured flawlessly from your dispatched campaigns.</p>
        </div>
        <button onClick={fetchMessages} className="mt-4 xl:mt-0 flex items-center px-4 py-2 bg-blue-50 text-sm font-semibold text-blue-600 rounded-lg shadow-sm border border-blue-100 hover:bg-blue-100 transition-all">
          <RefreshCw size={16} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Feed
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400">Loading live inbound messages...</div>
        ) : messages.length === 0 ? (
          <div className="p-16 text-center text-gray-400 flex flex-col items-center">
            <MessageSquare size={48} className="mb-4 text-gray-300" />
            <p className="text-lg font-bold text-gray-500">No Responses Found natively</p>
            <p className="text-sm">Incoming organic user replies natively appear here instantly!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Sender Info</th>
                  <th className="px-6 py-4">Received Payload (Message)</th>
                  <th className="px-6 py-4">Interaction Type</th>
                  <th className="px-6 py-4">Receiver Instance</th>
                  <th className="px-6 py-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {messages.map((msg) => (
                  <tr key={msg._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                          {msg.pushName ? msg.pushName.charAt(0).toUpperCase() : <User size={14}/>}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">{msg.pushName}</p>
                          <p className="text-xs text-gray-500 font-medium">+{msg.fromNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <p className="text-gray-700 whitespace-pre-wrap truncate break-words">
                        {msg.messageText}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                        ${msg.messageType === 'text' ? 'bg-gray-100 text-gray-600' : 
                          msg.messageType === 'poll' ? 'bg-purple-100 text-purple-600' : 
                          'bg-blue-100 text-blue-600'}`}>
                        {msg.messageType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-xs font-semibold text-gray-500">
                        <Smartphone size={13} className="mr-1.5" />
                        {msg.instance_id.substring(0,6)}...
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-xs text-gray-500 font-medium whitespace-nowrap">
                        <Clock size={13} className="mr-1.5" />
                        {new Date(msg.timestamp).toLocaleString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
