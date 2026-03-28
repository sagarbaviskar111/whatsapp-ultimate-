import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Search, Smile, Bold, Italic, Strikethrough, Code, List, Quote, Image as ImageIcon, RefreshCw, X } from 'lucide-react';
import api from '../services/api';

export default function AutoReply() {
  const [rules, setRules] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  
  const [formData, setFormData] = useState({ 
    keyword: '', 
    matchType: 'Contains', 
    replyText: '',
    enabled: true,
    instance: 'All Instance',
    messageType: 'Text'
  });

  const fetchRules = async () => {
    try {
      const { data } = await api.get('/autoreply');
      if (Array.isArray(data)) setRules(data);
      else setRules([]);
    } catch (err) { setRules([]); }
  };

  useEffect(() => { fetchRules(); }, []);

  const handleDelete = async (id) => {
    try {
      if(window.confirm('Delete this Auto Reply rule?')) {
        await api.delete(`/autoreply/${id}`);
        setRules(rules.filter(r => r._id !== id));
      }
    } catch (err) {}
  };

  const handleClearAll = async () => {
    if(window.confirm('Are you sure you want to clear ALL auto reply rules?')) {
      for (const rule of rules) {
         await api.delete(`/autoreply/${rule._id}`);
      }
      setRules([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, name: formData.keyword || 'Rule' };
      if (editingRule) {
        await api.put(`/autoreply/${editingRule._id}`, payload);
      } else {
        await api.post('/autoreply', payload);
      }
      fetchRules();
      setIsModalOpen(false);
      setEditingRule(null);
    } catch (err) { alert('Failed storing Auto Reply.'); }
  };

  const openEditor = (rule = null) => {
    if (rule) {
      setEditingRule(rule);
      setFormData({ 
        keyword: rule.keyword, 
        matchType: rule.matchType || 'Contains', 
        replyText: rule.replyText,
        enabled: rule.enabled,
        instance: 'All Instance',
        messageType: 'Text'
      });
    } else {
      setEditingRule(null);
      setFormData({ keyword: '', matchType: 'Contains', replyText: '', enabled: true, instance: 'All Instance', messageType: 'Text' });
    }
    setIsModalOpen(true);
  };

  const insertFormatting = (syntax) => {
     setFormData({...formData, replyText: formData.replyText + syntax});
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-8 relative text-gray-700 max-w-[1400px] mx-auto">
      {/* Header aligned with Screenshot #2 */}
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <h1 className="text-[1.75rem] font-medium text-gray-800 tracking-tight">Auto Reply</h1>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button onClick={handleClearAll} className="px-4 py-2 border border-red-300 text-red-500 text-sm font-semibold rounded-[2rem] hover:bg-red-50 flex items-center transition-all bg-white shadow-sm">
            <Trash2 size={16} className="mr-2"/> Clear All
          </button>
          <button className="px-5 py-2 border border-gray-300 text-gray-600 text-sm font-semibold rounded-[2rem] hover:bg-gray-50 transition-all bg-white shadow-sm">
            Show Report
          </button>
          <button onClick={() => openEditor()} className="flex items-center px-6 py-2 bg-[#1b84ff] text-sm font-semibold text-white rounded-[2rem] shadow-md hover:bg-blue-600 transition-all">
             Add Auto Reply
          </button>
        </div>
      </div>

      {/* Main Table Container aligned with Screenshot #2 */}
      <div className="bg-white rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-gray-200">
        
        {/* Filter Bar */}
        <div className="p-4 flex flex-wrap gap-4 items-center bg-white rounded-t-xl">
          <div className="flex bg-white rounded-lg border border-gray-300 px-3 py-2 items-center w-64 focus-within:ring-2 focus-within:ring-blue-100">
             <input type="text" placeholder="Search" className="w-full text-sm outline-none text-gray-700 bg-transparent" />
             <Search size={16} className="text-gray-400 ml-2" />
          </div>
          <select className="bg-white rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 outline-none w-48 form-select">
            <option>Filter by instance</option>
          </select>
          <select className="bg-white rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 outline-none w-48 form-select">
            <option>Filter by message...</option>
          </select>
          <select className="bg-white rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 outline-none w-32 form-select">
            <option>Sort By</option>
          </select>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-t border-gray-200 text-gray-600 font-semibold tracking-wide bg-[#f9fafb]">
                <th className="px-6 py-4 w-16">SN</th>
                <th className="px-6 py-4">Enable</th>
                <th className="px-6 py-4">Keyword</th>
                <th className="px-6 py-4">Instance</th>
                <th className="px-6 py-4">Message Type</th>
                <th className="px-6 py-4">Message</th>
                <th className="px-6 py-4">Created At</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {rules.length === 0 ? <tr><td colSpan="8" className="p-8 text-center text-gray-400">No records found.</td></tr> : null}
              {rules.map((rule, idx) => (
                <tr key={rule._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">{idx + 1}</td>
                  <td className="px-6 py-4">
                    {rule.enabled ? (
                      <div className="flex items-center text-green-600 font-medium space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" /><span>Yes</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-red-500 font-medium space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400" /><span>No</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">{rule.keyword}</td>
                  <td className="px-6 py-4">
                    <span className="bg-[#e8fff3] text-[#00c853] px-3 py-1 rounded text-xs font-semibold border border-[#bbf7d0]">All Instance</span>
                  </td>
                  <td className="px-6 py-4">Text</td>
                  <td className="px-6 py-4 flex items-center">
                    <span className="truncate max-w-[180px] mr-3 font-medium text-gray-600">{rule.replyText}</span>
                    <button className="px-3 py-1 text-xs font-medium border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 transition-colors bg-white shadow-sm">Preview</button>
                   </td>
                  <td className="px-6 py-4 text-gray-500">{new Date(rule.createdAt || Date.now()).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'})}</td>
                  <td className="px-6 py-4 text-center space-x-2">
                    <button onClick={() => openEditor(rule)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Edit3 size={16} /></button>
                    <button onClick={() => handleDelete(rule._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Pagination Footer */}
          <div className="px-6 py-4 flex items-center justify-end text-sm text-gray-500 space-x-4 bg-white rounded-b-xl border-t border-gray-100">
             <span>{rules.length > 0 ? `1-${rules.length} of ${rules.length} items` : '0 items'}</span>
             <div className="flex items-center space-x-1">
               <button className="p-1 rounded text-gray-400 hover:text-gray-600">&lt;</button>
               <button className="w-7 h-7 rounded-full bg-white border border-blue-500 text-blue-500 font-medium flex items-center justify-center">1</button>
               <button className="p-1 rounded text-gray-400 hover:text-gray-600">&gt;</button>
             </div>
          </div>
        </div>
      </div>

      {/* Modal matching Screenshot #1 explicitly */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[1rem] w-full max-w-[900px] shadow-2xl overflow-hidden transform transition-all animate-fade-in-up">
            
            <div className="p-5 flex items-center justify-between border-b border-gray-100">
              <h3 className="text-[1.1rem] font-bold text-gray-800">Create Auto Reply</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              
              <div className="grid grid-cols-1 md:grid-cols-[100px_1fr_1fr_1fr] gap-6 mb-6">
                <div>
                  <label className="block text-[13px] font-medium text-gray-600 mb-2">Enable</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={formData.enabled} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="sr-only peer"/>
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#009ef7] peer-focus:ring-2 peer-focus:ring-blue-100 transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                  </label>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-600 mb-2"><span className="text-red-500">*</span> Instances</label>
                  <div className="relative">
                    <select className="w-full border border-gray-200 bg-white text-[13px] rounded-lg px-3 py-2 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 appearance-none text-gray-700">
                      <option>All Instance</option>
                    </select>
                    {/* Mock badge in select feeling */}
                    <div className="absolute left-2.5 top-1.5 bg-gray-100 border border-gray-200 text-gray-600 text-[11px] px-2 py-0.5 rounded flex items-center pointer-events-none">
                      All Instance <X size={10} className="ml-1 text-gray-400"/>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-600 mb-2"><span className="text-red-500">*</span> Keyword</label>
                  <select value={formData.keyword} onChange={e=>setFormData({...formData, keyword: e.target.value})} className="w-full border border-gray-200 bg-white text-[13px] rounded-lg px-3 py-2 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 appearance-none text-gray-700">
                    <option value="" disabled>Select or type...</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="all">All</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-600 mb-2"><span className="text-red-500">*</span> Message Type</label>
                  <select value={formData.messageType} onChange={e=>setFormData({...formData, messageType: e.target.value})} className="w-full border border-gray-200 bg-white text-[13px] rounded-lg px-3 py-2 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 appearance-none text-gray-700">
                    <option value="Text">Text</option>
                    <option value="Image">Image</option>
                  </select>
                </div>
              </div>

              <div className="mb-2">
                <label className="block text-[13px] font-medium text-gray-600 mb-2"><span className="text-red-500">*</span> Message</label>
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                   {/* Rich Editor Toolbar Mock */}
                   <div className="flex flex-wrap items-center bg-white p-2 border-b border-gray-200 gap-1.5">
                     <button type="button" className="flex items-center px-3 py-1.5 text-[12px] font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm"><List size={14} className="mr-1.5"/> Use Column</button>
                     <button type="button" onClick={()=>insertFormatting('🤖 ')} className="p-1.5 text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm"><Smile size={14}/></button>
                     <button type="button" onClick={()=>insertFormatting('*bold* ')} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm font-serif font-bold">B</button>
                     <button type="button" onClick={()=>insertFormatting('_italic_ ')} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm font-serif italic">I</button>
                     <button type="button" onClick={()=>insertFormatting('~strikethrough~ ')} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm font-serif line-through">S</button>
                     <button type="button" onClick={()=>insertFormatting('```code``` ')} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm font-mono tracking-tighter">M</button>
                     <button type="button" onClick={()=>insertFormatting('- list\n')} className="p-1.5 text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm"><List size={14}/></button>
                     <button type="button" onClick={()=>insertFormatting('> quote\n')} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm font-serif">"</button>
                     <button type="button" className="p-1.5 text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm"><ImageIcon size={14}/></button>
                     <button type="button" className="p-1.5 text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm"><RefreshCw size={14}/></button>
                   </div>
                   <textarea required rows="7" value={formData.replyText} onChange={e=>setFormData({...formData, replyText: e.target.value})} className="w-full p-4 outline-none text-[13px] text-gray-700 resize-none placeholder-gray-400" placeholder="Message" />
                </div>
                <p className="text-[13px] text-[#9ca3af] mt-4 font-normal">Use <span className="font-semibold text-gray-500">{"{{name}}"}</span> for replace whatsapp profile name.</p>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-[13px] font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-[2rem] transition-all">Cancel</button>
                <button type="submit" className="px-6 py-2.5 text-[13px] font-bold text-white bg-[#009ef7] hover:bg-[#0095e8] rounded-[2rem] shadow-md transition-all">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
