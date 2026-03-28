import { useState, useEffect, useRef } from 'react';
import { Send, Image as ImageIcon, Video, FileText, Upload, Plus, Trash2, AlertTriangle, CheckCircle2, Phone, Smile, Clock, Download, X, Bold, Italic, Code, Link, Star } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';

export default function SendMessage() {
  const [searchParams] = useSearchParams();
  const cloneId = searchParams.get('cloneId');
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [messageType, setMessageType] = useState('Text');
  const [message, setMessage] = useState('');
  
  // Media State
  const [mediaFile, setMediaFile] = useState(null);
  const [buttons, setButtons] = useState(['']); // Up to 3
  
  // Contacts Table State
  const [contacts, setContacts] = useState([]);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', number: '', var1: '', var2: '' });
  
  // Scheduling State
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  // Status State
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await api.get('/devices');
        const connected = res.filter(d => d.status === 'connected');
        setDevices(connected);
        if (connected.length > 0) setSelectedDevice(connected[0].sessionId);
      } catch (err) {
        console.error('Failed to load devices', err);
      }
    };
    fetchDevices();

    if (cloneId) {
       const fetchTemplate = async () => {
          try {
             const { data } = await api.get(`/messages/campaign/${cloneId}`);
             setCampaignName(`${data.campaign.name} (Copy)`);
             setMessageType(data.campaign.type);
             setMessage(data.campaign.message);
             setButtons(data.campaign.buttons?.length > 0 ? data.campaign.buttons : ['']);
             setContacts(data.contacts.map((c, idx) => ({
                id: Date.now() + idx,
                name: c.name,
                number: c.number,
                var1: c.var1,
                var2: c.var2
             })));
          } catch (err) { console.error('Failed fetching clone source'); }
       };
       fetchTemplate();
    }
  }, [cloneId]);

  const handleAddContact = () => {
    if (!newContact.number) return alert('Number is required');
    setContacts([...contacts, { ...newContact, id: Date.now() }]);
    setNewContact({ name: '', number: '', var1: '', var2: '' });
    setIsContactModalOpen(false);
  };

  const removeContact = (id) => setContacts(contacts.filter(c => c.id !== id));

  const handleTextFormat = (format) => {
    switch(format) {
      case 'bold': setMessage(message + '*bold*'); break;
      case 'italic': setMessage(message + '_italic_'); break;
      case 'strikethrough': setMessage(message + '~strike~'); break;
      case 'monospace': setMessage(message + '```code```'); break;
    }
  };

  const insertVariable = (variable) => setMessage(message + `{{${variable}}}`);

  const insertCountryCode = () => {
    const code = prompt("Enter Country Code without '+' (e.g. 91):");
    if(!code) return;
    setContacts(contacts.map(c => ({
      ...c,
      number: c.number.startsWith(code) ? c.number : `${code}${c.number}`
    })));
  };

  const removeDuplicates = () => {
    const unique = contacts.filter((c, index, self) =>
      index === self.findIndex((t) => (t.number === c.number))
    );
    setContacts(unique);
  };
  
  const handleDownloadSample = () => {
    const csvContent = "Name,Number,Var1,Var2\nJohn Doe,15551234567,Order #123,$50.00\nJane Smith,15557654321,Order #456,$99.00";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'whatsapp_campaign_sample.csv';
    link.click();
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const rows = text.split('\n');
      const newContacts = [];
      // Start loop from 1 natively to intelligently skip massive column headers
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i].split(',');
        if (row.length >= 2 && row[1].trim() !== '') {
          newContacts.push({
            id: Date.now() + i,
            name: row[0]?.trim() || '',
            number: row[1]?.trim().replace(/\D/g, ''),
            var1: row[2]?.trim() || '',
            var2: row[3]?.trim() || ''
          });
        }
      }
      if (newContacts.length > 0) setContacts([...contacts, ...newContacts]);
      e.target.value = null; // Reset securely
    };
    reader.readAsText(file);
  };
  
  const handleButtonChange = (idx, val) => {
    const newBtns = [...buttons];
    newBtns[idx] = val;
    setButtons(newBtns);
  }

  const handleSendNow = async () => {
    if (!selectedDevice || !campaignName || contacts.length === 0 || !message) {
      return setStatus({ type: 'error', text: 'Please fill all required fields, messages, and add contacts.'});
    }
    if (['Image', 'Video', 'Document'].includes(messageType) && !mediaFile) {
      return setStatus({ type: 'error', text: `Please upload a ${messageType} file.`});
    }

    try {
      setIsSending(true);
      setStatus(null);
      
      let mediaUrl = null;
      if (['Image', 'Video', 'Document'].includes(messageType) && mediaFile) {
        const formData = new FormData();
        formData.append('media', mediaFile);
        
        const uploadUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5007/api') + '/upload';
        const rawRes = await fetch(uploadUrl, {
            method: 'POST',
            body: formData
        });
        
        if (!rawRes.ok) {
           const errMsg = await rawRes.json();
           throw new Error(errMsg.message || 'Media payload systematically failed organically');
        }
        const uploadData = await rawRes.json();
        mediaUrl = uploadData.url;
      }
      
      const payload = {
        name: campaignName,
        instance_id: selectedDevice,
        message,
        type: messageType,
        mediaUrl,
        buttons: messageType === 'Button' ? buttons.filter(b => b.trim() !== '') : [],
        schedule_time: isScheduled && scheduleDate && scheduleTime ? `${scheduleDate}T${scheduleTime}` : null,
        contacts: contacts.map(c => ({
          name: c.name,
          number: c.number,
          variables: { var1: c.var1, var2: c.var2 }
        }))
      };

      const res = await api.post('/messages/campaign', payload);
      setStatus({ type: 'success', text: `Campaign Queued! ${contacts.length} messages processing.`});
      
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', text: err.response?.data?.message || err.message || 'Failed to trigger campaign.'});
    } finally {
      setIsSending(false);
    }
  };

  const getInvalidContacts = () => contacts.filter(c => c.number.length < 10);

  return (
    <div className="space-y-6 animate-fade-in-up pb-8 max-w-7xl mx-auto text-gray-800">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between mb-8 pb-6 border-b border-gray-100">
        <div className="mb-4 xl:mb-0">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Bulk Messaging Campaign</h1>
          <p className="text-gray-500 mt-1 text-sm">Design, target, and execute high-volume WhatsApp blasts.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button onClick={handleDownloadSample} className="flex items-center px-4 py-2 bg-white text-sm font-semibold text-gray-600 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-all">
            <Download size={16} className="mr-2 text-blue-500" /> Download Sample
          </button>
          <button onClick={() => setIsContactModalOpen(true)} className="flex items-center px-4 py-2 bg-white text-sm font-semibold text-gray-600 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-all">
            <Plus size={16} className="mr-2 text-primary-500" /> Manual Import
          </button>
          
          <label className="flex items-center px-4 py-2 bg-blue-50 text-sm font-semibold text-blue-600 rounded-lg shadow-sm border border-blue-100 hover:bg-blue-100 transition-all cursor-pointer">
            <Upload size={16} className="mr-2" /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
          </label>
        </div>
      </div>

      {status && (
        <div className={`p-4 rounded-xl flex items-center mb-6 font-medium text-sm border shadow-sm
          ${status.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
          {status.type === 'error' ? <AlertTriangle size={18} className="mr-2" /> : <CheckCircle2 size={18} className="mr-2" />}
          {status.text}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          
          {/* CAMPAIGN SETTINGS */}
          <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
              Campaign Settings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Campaign Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={e => setCampaignName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 focus:bg-white text-gray-900 rounded-lg px-4 py-2.5 outline-none transition-all focus:ring-4 focus:ring-blue-50 text-sm"
                  placeholder="e.g. Diwali Mega Sale"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sender Instance <span className="text-red-500">*</span></label>
                <select 
                  value={selectedDevice}
                  onChange={e => setSelectedDevice(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm appearance-none cursor-pointer"
                >
                  {devices.length === 0 && <option value="">No Active Devices</option>}
                  {devices.map(d => (
                    <option key={d.sessionId} value={d.sessionId}>{d.name} ({d.phoneNumber})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col md:flex-row md:items-center justify-between">
              <div className="mb-4 md:mb-0">
                <p className="text-sm font-semibold text-gray-800">Schedule Campaign</p>
                <p className="text-xs text-gray-500 mt-1">Send instantly or queue for a later time.</p>
              </div>
              <div className="flex items-center space-x-4">
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input type="checkbox" checked={isScheduled} onChange={() => setIsScheduled(!isScheduled)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
                {isScheduled && (
                  <div className="flex space-x-2">
                    <input type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-500" />
                    <input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MESSAGE EDITOR */}
          <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800">Message Content</h2>
              <select 
                value={messageType}
                onChange={e => setMessageType(e.target.value)}
                className="bg-blue-50 border border-blue-100 text-blue-700 text-sm rounded-lg px-4 py-2 outline-none font-bold cursor-pointer hover:bg-blue-100 transition-colors"
              >
                <option value="Text">Text Message</option>
                <option value="Image">Image (Media)</option>
                <option value="Video">Video (Media)</option>
                <option value="Document">Document (PDF/Zip)</option>
                <option value="Button">Interactive Buttons</option>
              </select>
            </div>
            
            {/* Dynamic Media Context Panels */}
            {['Image', 'Video', 'Document'].includes(messageType) && (
              <div className="mb-4 p-5 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl text-center hover:bg-gray-100 transition-colors cursor-pointer relative">
                <input type="file" onChange={e => setMediaFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept={messageType === 'Image' ? 'image/*' : messageType === 'Video' ? 'video/*' : '*/*'} />
                <Upload className="mx-auto text-gray-400 mb-2" size={24}/>
                <p className="text-sm font-semibold text-gray-700">{mediaFile ? mediaFile.name : `Click or Drag to upload ${messageType}`}</p>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">Upload the media file you want to broadcast alongside your message text below.</p>
              </div>
            )}
            
            {messageType === 'Button' && (
              <div className="mb-4 p-5 bg-[#f0f9ff] border border-blue-100 rounded-xl">
                <p className="text-sm font-semibold text-blue-800 mb-3 flex items-center"><Link size={16} className="mr-2"/> Configure Interactive Buttons</p>
                <p className="text-xs text-gray-600 mb-4">You can add up to 3 interactive buttons. (Note: Buttons may strictly render on official WA apps only).</p>
                <div className="space-y-3">
                  {buttons.map((btn, idx) => (
                    <div key={idx} className="flex gap-2">
                       <input 
                         type="text" 
                         value={btn}
                         onChange={e => handleButtonChange(idx, e.target.value)}
                         placeholder={`Button ${idx + 1} Text`} 
                         className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-blue-500 text-sm"
                       />
                       {idx === buttons.length - 1 && buttons.length < 3 && (
                         <button onClick={() => setButtons([...buttons, ''])} className="px-3 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"><Plus size={16}/></button>
                       )}
                       {buttons.length > 1 && (
                         <button onClick={() => setButtons(buttons.filter((_, i) => i !== idx))} className="px-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"><Trash2 size={16}/></button>
                       )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all shadow-sm">
              <div className="flex flex-wrap items-center px-4 py-2.5 border-b border-gray-100 bg-gray-50/80 gap-1">
                {/* Formatting Tools */}
                <button onClick={() => handleTextFormat('bold')} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors" title="Bold"><Bold size={15} /></button>
                <button onClick={() => handleTextFormat('italic')} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors" title="Italic"><Italic size={15} /></button>
                <button onClick={() => handleTextFormat('monospace')} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors" title="Monospace"><Code size={15} /></button>
                
                <div className="h-4 w-px bg-gray-300 mx-1"></div>
                
                {/* Variables */}
                <span className="text-[10px] uppercase font-bold text-gray-400 mx-1 tracking-wider">Variables:</span>
                <button onClick={() => insertVariable('name')} className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors">
                  {`{{name}}`}
                </button>
                <button onClick={() => insertVariable('number')} className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors">
                  {`{{number}}`}
                </button>
                <button onClick={() => insertVariable('var1')} className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors">
                  {`{{var1}}`}
                </button>
                <button onClick={() => insertVariable('var2')} className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors">
                  {`{{var2}}`}
                </button>
              </div>
              
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full h-48 bg-transparent text-gray-800 px-5 py-4 outline-none resize-none text-sm placeholder:text-gray-400"
                placeholder={['Image', 'Video'].includes(messageType) ? "Type your media caption here..." : "Type your message here. Combine static text with dynamic {{variables}} for personalized blasts..."}
              />
              
              <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50/50 text-[11px] text-gray-400 font-bold uppercase tracking-wide">
                <button className="text-gray-400 hover:text-gray-700 transition-colors"><Smile size={16} /></button>
                <span>{message.length} chars • {Math.ceil(message.length / 160) || 1} SMS Credits</span>
              </div>
            </div>
          </div>
          
           {/* CONTACT MANAGEMENT SECTION */}
           <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800 flex items-center">Target Contacts <span className="ml-2 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">{contacts.length}</span></h2>
              <div className="flex gap-2">
                <button onClick={insertCountryCode} className="text-xs px-3 py-1.5 font-semibold bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg border border-gray-200 transition-colors">+ Add Code</button>
                <button onClick={removeDuplicates} className="text-xs px-3 py-1.5 font-semibold bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg border border-gray-200 transition-colors">Deduplicate</button>
                <button onClick={() => setContacts([])} className="text-xs px-3 py-1.5 font-semibold bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors">Clear</button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 bg-gray-50 uppercase border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Number</th>
                    <th className="px-5 py-3 font-semibold">Var 1</th>
                    <th className="px-5 py-3 font-semibold">Var 2</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-8 text-gray-400 font-medium">No active contacts. Add numbers to begin.</td></tr>
                  ) : contacts.map((contact, idx) => (
                    <tr key={contact.id} className="bg-white border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3 font-medium text-gray-700">{contact.name || '-'}</td>
                      <td className="px-5 py-3 font-medium text-gray-700">
                        {contact.number.length < 10 && <AlertTriangle size={12} className="inline text-yellow-500 mr-1"/>}
                        {contact.number}
                      </td>
                      <td className="px-5 py-3 text-gray-500">{contact.var1 || '-'}</td>
                      <td className="px-5 py-3 text-gray-500">{contact.var2 || '-'}</td>
                      <td className="px-5 py-3 text-right text-gray-400">
                        <button onClick={() => removeContact(contact.id)} className="hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* LIVE PREVIEW (iPhone Mockup style) */}
        <div className="relative hidden xl:block">
          <div className="sticky top-24">
            
            <div className="mb-6 flex justify-end space-x-3">
              <button 
                onClick={handleSendNow}
                disabled={isSending}
                className={`flex items-center w-full justify-center px-6 py-3.5 text-sm font-bold text-white rounded-xl shadow-md transition-all
                  ${isSending ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-tr from-green-500 to-green-600 hover:shadow-lg hover:-translate-y-0.5'}`}
              >
                {isScheduled ? <Clock size={16} className="mr-2"/> : <Send size={16} className="mr-2" />}
                {isSending ? 'Processing Campaign...' : (isScheduled ? 'Schedule Broadcasting' : 'Execute Campaign Now')}
              </button>
            </div>
            
            <div className="bg-[#111] rounded-[3rem] p-3 shadow-2xl border-[4px] border-[#222] h-[650px] flex flex-col mx-auto w-full max-w-[340px] relative overflow-hidden ring-4 ring-gray-100">
              <div className="absolute top-0 inset-x-0 h-6 bg-[#222] rounded-b-3xl w-36 mx-auto z-20"></div>
              
              <div className="flex items-center justify-between bg-[#075e54] px-4 pt-10 pb-3 -mx-3 -mt-3 text-white shadow-xl z-10 relative">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mr-3 border border-white/20 overflow-hidden">
                    <Phone size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold">{contacts[0]?.name || 'Target User'}</h3>
                    <p className="text-[11px] text-white/80 font-medium">{contacts[0]?.number || 'online'}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 bg-[#efeae2] -mx-3 p-4 overflow-y-auto w-[calc(100%+1.5rem)] relative z-0" style={{backgroundImage: `url('https://i.ibb.co/3sVz47C/wa-bg.png')`, backgroundSize: 'cover'}}>
                <div className="flex flex-col space-y-3 pt-2">
                  <div className="bg-white text-gray-800 p-3 rounded-2xl rounded-tl-none shadow-sm text-[13px] max-w-[85%] self-start relative">
                    Customer reply preview...
                    <span className="text-[10px] text-gray-400 block text-right mt-1">10:00 AM</span>
                  </div>
                  
                  {message && (
                    <div className="bg-[#dcf8c6] text-gray-800 p-1.5 rounded-2xl rounded-tr-none shadow-sm text-[13px] max-w-[85%] self-end relative animate-fade-in-up">
                      
                      {['Image', 'Video'].includes(messageType) && (
                         <div className="w-full h-32 bg-gray-200 rounded-xl mb-2 flex items-center justify-center text-gray-400 overflow-hidden relative">
                           {mediaFile ? <div className="absolute inset-0 bg-cover bg-center opacity-50" style={{backgroundImage: `url(${URL.createObjectURL(mediaFile)})`}}></div> : <ImageIcon size={24}/>}
                           <span className="relative z-10 text-xs font-bold text-gray-600 bg-white/80 px-2 py-1 rounded">{messageType} Attached</span>
                         </div>
                      )}
                      
                      {messageType === 'Document' && (
                         <div className="w-full bg-[#128c7e]/10 p-3 flex items-center rounded-xl border border-[#128c7e]/20 mb-2">
                           <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-500 mr-3"><FileText size={20}/></div>
                           <div>
                             <p className="font-bold text-[#128c7e] text-xs truncate max-w-[120px]">{mediaFile?.name || 'document.pdf'}</p>
                             <p className="text-[10px] text-gray-500">Document 2 MB</p>
                           </div>
                         </div>
                      )}

                      <p className="whitespace-pre-wrap px-2 pb-1">
                        {message
                          .replace('{{name}}', contacts[0]?.name || '[Name]')
                          .replace('{{number}}', contacts[0]?.number || '[Number]')
                          .replace('{{var1}}', contacts[0]?.var1 || '[Var1]')
                          .replace('{{var2}}', contacts[0]?.var2 || '[Var2]')
                          .replace(/\*(.*?)\*/g, '<strong>$1</strong>')
                          .replace(/_(.*?)_/g, '<em>$1</em>')
                          .replace(/~(.*?)~/g, '<del>$1</del>')
                        }
                      </p>
                      <div className="flex items-center justify-end space-x-1 px-2 pb-1">
                        <span className="text-[10px] text-gray-500 font-medium">Just now</span>
                        <CheckCircle2 size={13} className="text-[#53bdeb]" />
                      </div>
                      
                      {messageType === 'Button' && buttons.length > 0 && buttons[0].trim() !== '' && (
                         <div className="mt-2 border-t border-black/5 flex flex-col pt-1">
                           {buttons.filter(b => b.trim() !== '').map((btn, idx) => (
                              <button key={idx} className="w-full py-2 text-center text-[#06b6d4] font-bold border-b border-black/5 text-xs last:border-0">{btn}</button>
                           ))}
                         </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="bg-[#f0f2f5] -mx-3 -mb-3 p-2.5 flex items-center space-x-2 z-10 relative">
                <div className="text-gray-500 px-2"><Smile size={20}/></div>
                <div className="flex-1 bg-white rounded-full px-4 py-2 text-[13px] text-gray-400 font-medium">Type a message</div>
                <div className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0 cursor-pointer">
                  <Send size={16} className="-ml-0.5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MANUAL CONTACT ADD MODAL */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Add New Contact</h3>
              <button onClick={() => setIsContactModalOpen(false)} className="text-gray-400 hover:text-gray-800"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Full Name</label>
                <input type="text" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 rounded-lg px-4 py-2.5 outline-none text-sm" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">WhatsApp Number *</label>
                <input type="text" value={newContact.number} onChange={e => setNewContact({...newContact, number: e.target.value})} className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 rounded-lg px-4 py-2.5 outline-none text-sm" placeholder="e.g. 15551234567" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Variable 1</label>
                  <input type="text" value={newContact.var1} onChange={e => setNewContact({...newContact, var1: e.target.value})} className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 rounded-lg px-4 py-2.5 outline-none text-sm" placeholder="Order #123" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Variable 2</label>
                  <input type="text" value={newContact.var2} onChange={e => setNewContact({...newContact, var2: e.target.value})} className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 rounded-lg px-4 py-2.5 outline-none text-sm" placeholder="$50.00" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3">
              <button onClick={() => setIsContactModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-800">Cancel</button>
              <button onClick={handleAddContact} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-sm">Save Contact</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
