import { useState, useEffect } from 'react';
import { Smartphone, Plus, RefreshCw, Trash2, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';
import api from '../services/api';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  
  // QR Code Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQr, setCurrentQr] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Connect to Socket.IO backend
    const socketInstance = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5007');
    setSocket(socketInstance);

    // Fetch initial devices
    fetchDevices();

    // Listen to QR Code generation
    socketInstance.on('qr', (data) => {
      console.log('Received QR Code for session:', data.sessionId);
      setCurrentQr(data.qr);
    });

    // Listen to Connection Success
    socketInstance.on('connected', (data) => {
      console.log('Session Connected:', data.sessionId);
      setIsModalOpen(false);
      fetchDevices(); // Refresh list to get new phone name/number
    });

    // Listen to Disconnections
    socketInstance.on('disconnected', (data) => {
      fetchDevices();
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/devices');
      setDevices(res);
    } catch (error) {
      console.error('Error fetching devices', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectDevice = async () => {
    try {
      setIsConnecting(true);
      setIsModalOpen(true);
      setCurrentQr(''); // Reset QR

      // Call API to initialize a connection record on backend
      const res = await api.post('/devices', { name: `Device ${devices.length + 1}` });
      
      // The backend uses Socket.io to asynchronously push the QR code back to the frontend
      // once Baileys loads it up. (Listened via socketInstance.on('qr'))
    } catch (error) {
      console.error('Failed to create device connection', error);
      setIsModalOpen(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDeleteDevice = async (id) => {
    try {
      await api.delete(`/devices/${id}`);
      fetchDevices();
    } catch (error) {
      console.error('Failed to delete device', error);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Connected Devices</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your WhatsApp instances for routing campaigns.</p>
        </div>
        <button 
          onClick={handleConnectDevice}
          className="mt-4 sm:mt-0 flex items-center px-5 py-2.5 bg-gradient-to-tr from-primary-600 to-primary-500 text-sm font-semibold text-white rounded-xl shadow-[0_4px_16px_rgba(34,197,94,0.3)] hover:shadow-primary-500/50 hover:-translate-y-0.5 transition-all"
        >
          <Plus size={18} className="mr-2" /> Connect New Device
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
           <p className="text-gray-500 font-medium">Loading devices...</p>
        ) : devices.map((device) => (
          <div key={device._id} className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 flex flex-col transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner
                  ${device.status === 'connected' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`
                }>
                  <Smartphone size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{device.name}</h3>
                  <p className="text-sm font-medium text-gray-500">{device.phoneNumber || 'Pending...'}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="relative flex h-3 w-3">
                  {device.status === 'connected' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                  <span className={`relative inline-flex rounded-full h-3 w-3 
                    ${device.status === 'connected' ? 'bg-green-500' : 'bg-red-500'}
                  `}></span>
                </span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100/80">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-sm font-medium text-gray-500">
                  {device.status === 'connected' ? (
                    <div className="flex flex-col">
                      <div className="flex items-center"><ShieldCheck size={16} className="text-green-500 mr-2" /> Active Connection</div>
                      {device.isBusiness && (
                         <div className="mt-2 flex items-center bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight">
                           <Star size={10} className="mr-1 fill-blue-600"/> Business Account
                         </div>
                      )}
                    </div>
                  ) : (
                    <><AlertTriangle size={16} className="text-red-500 mr-2" /> Connection Lost</>
                  )}
                </div>
                <span className="text-xs font-semibold text-gray-400 bg-gray-50 px-2.5 py-1 rounded-lg">
                  {device.status}
                </span>
              </div>
              
              <div className="flex space-x-3 mt-4">
                <button 
                  onClick={fetchDevices}
                  className="flex-1 flex items-center justify-center py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 text-sm font-bold rounded-xl transition-colors border border-gray-200/50"
                >
                  <RefreshCw size={16} className="mr-2" /> Sync
                </button>
                <button 
                  onClick={() => handleDeleteDevice(device._id)}
                  className="flex items-center justify-center px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Empty placeholder to add more */}
        <div 
          onClick={handleConnectDevice} 
          className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-100 hover:border-gray-300 transition-colors h-full min-h-[250px] group"
        >
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm mb-4 text-gray-400 group-hover:text-primary-500 group-hover:scale-110 transition-all">
            <Plus size={28} />
          </div>
          <h3 className="text-lg font-bold text-gray-700">Add Instance</h3>
          <p className="text-sm font-medium text-gray-400 mt-2 max-w-xs">Scan QR code to link a new WhatsApp account.</p>
        </div>
      </div>

      {/* QR Code Modal for Scanning */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Scan QR Code</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-800 p-1">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 text-center flex flex-col items-center min-h-[300px] justify-center">
              {currentQr ? (
                <>
                  <div className="bg-white p-3 rounded-2xl border-4 border-gray-100 shadow-sm mb-6 inline-block">
                    <QRCodeSVG value={currentQr} size={220} />
                  </div>
                  <p className="text-sm font-medium text-gray-500 px-4">
                    Open WhatsApp on your phone, go to Linked Devices and point your camera at this code.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <RefreshCw size={36} className="animate-spin mb-4 text-primary-500" />
                  <p className="font-medium text-sm">Generating WhatsApp Server QR Code...</p>
                  <p className="text-xs text-gray-400 mt-2">Connecting to Baileys engine...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
