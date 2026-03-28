import { useState } from 'react';
import { Search, Plus, Filter, Download, MoreVertical, Upload } from 'lucide-react';

const contacts = [
  { id: 1, name: 'John Doe', number: '+1 234 567 8900', tags: ['VIP', 'Active'], lastContact: '2 hours ago' },
  { id: 2, name: 'Alice Smith', number: '+44 770 123 4567', tags: ['Lead'], lastContact: '1 day ago' },
  { id: 3, name: 'Bob Johnson', number: '+61 412 345 678', tags: ['Inactive'], lastContact: '2 weeks ago' },
  { id: 4, name: 'Emma Wilson', number: '+1 555 123 4567', tags: ['VIP', 'New'], lastContact: '5 mins ago' },
  { id: 5, name: 'Michael Brown', number: '+49 152 23456789', tags: ['Active'], lastContact: '3 days ago' },
];

export default function Contacts() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6 animate-fade-in-up pb-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Contacts CRM</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage, filter, and segment your WhatsApp audience.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button className="px-5 py-2.5 bg-white text-sm font-semibold text-gray-700 rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.03)] border border-gray-100 transition-all hover:bg-gray-50 flex items-center">
            <Upload size={18} className="mr-2 text-gray-400" /> Import
          </button>
          <button className="flex items-center px-5 py-2.5 bg-gradient-to-tr from-primary-600 to-primary-500 text-sm font-semibold text-white rounded-xl shadow-[0_4px_16px_rgba(34,197,94,0.3)] hover:shadow-primary-500/50 hover:-translate-y-0.5 transition-all">
            <Plus size={18} className="mr-2" /> Add Contact
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name, number or tags..."
              className="w-full bg-gray-50 border border-transparent focus:border-primary-200 focus:bg-white text-gray-900 rounded-xl py-2.5 pl-10 pr-4 outline-none transition-all duration-300 focus:ring-4 focus:ring-primary-50 text-sm font-medium placeholder:text-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex w-full sm:w-auto space-x-3">
            <button className="flex-1 sm:flex-none flex justify-center items-center px-4 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-medium transition-colors border border-gray-200/50">
              <Filter size={16} className="mr-2" /> Filter
            </button>
            <button className="flex-1 sm:flex-none flex justify-center items-center px-4 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-medium transition-colors border border-gray-200/50">
              <Download size={16} className="mr-2" /> Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 border-b border-gray-100 pl-6 w-12">
                  <input type="checkbox" className="rounded text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer" />
                </th>
                <th className="p-4 border-b border-gray-100">Name</th>
                <th className="p-4 border-b border-gray-100">Phone Number</th>
                <th className="p-4 border-b border-gray-100 hidden md:table-cell">Tags</th>
                <th className="p-4 border-b border-gray-100 hidden sm:table-cell">Last Contact</th>
                <th className="p-4 border-b border-gray-100 pr-6 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {contacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="p-4 pl-6">
                    <input type="checkbox" className="rounded text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer border-gray-300" />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-sm shadow-sm mr-3">
                        {contact.name.charAt(0)}
                      </div>
                      <span className="font-bold text-gray-800">{contact.name}</span>
                    </div>
                  </td>
                  <td className="p-4 font-medium text-gray-600">{contact.number}</td>
                  <td className="p-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-2">
                      {contact.tags.map((tag) => (
                        <span key={tag} className={`px-2.5 py-1 rounded-md text-xs font-bold leading-none flex items-center 
                          ${tag === 'VIP' ? 'bg-yellow-50 text-yellow-600 border border-yellow-100' : 
                            tag === 'Active' ? 'bg-green-50 text-green-600 border border-green-100' : 
                            'bg-gray-100 text-gray-600 border border-gray-200'}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell text-sm font-medium text-gray-500">{contact.lastContact}</td>
                  <td className="p-4 pr-6 text-right">
                    <button className="p-1.5 text-gray-400 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-sm text-gray-500 font-medium">
          <div>Showing 1 to 5 of 1,234 entries</div>
          <div className="flex space-x-1">
            <button className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors text-gray-400 opacity-50 cursor-not-allowed">Prev</button>
            <button className="px-3 py-1 bg-primary-50 border border-primary-100 text-primary-600 rounded-md font-bold">1</button>
            <button className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">2</button>
            <button className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">3</button>
            <button className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
