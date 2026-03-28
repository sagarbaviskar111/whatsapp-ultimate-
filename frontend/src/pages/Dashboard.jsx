import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Send, Clock, AlertCircle, PhoneCall, ArrowUpRight } from 'lucide-react';

const data = [
  { name: 'Mon', sent: 4000, delivered: 2400 },
  { name: 'Tue', sent: 3000, delivered: 1398 },
  { name: 'Wed', sent: 2000, delivered: 9800 },
  { name: 'Thu', sent: 2780, delivered: 3908 },
  { name: 'Fri', sent: 1890, delivered: 4800 },
  { name: 'Sat', sent: 2390, delivered: 3800 },
  { name: 'Sun', sent: 3490, delivered: 4300 },
];

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="bg-white rounded-2xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      <div className="flex items-center text-xs mt-3 bg-gray-50 max-w-fit px-2 py-1 rounded-md">
        <ArrowUpRight size={14} className="text-green-500 mr-1" />
        <span className="text-green-600 font-medium">{trend}</span>
      </div>
    </div>
    <div className={`p-4 rounded-xl shadow-lg border-t border-b ${color.bg} ${color.border}`}>
      <Icon size={24} className={color.text} />
    </div>
  </div>
);

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white text-sm font-medium text-gray-600 rounded-xl border border-gray-100 hover:bg-gray-50 shadow-sm transition-all">Last 7 Days</button>
          <button className="px-5 py-2 bg-gradient-to-tr from-primary-600 to-primary-500 text-sm font-semibold text-white rounded-xl shadow-[0_4px_16px_rgba(34,197,94,0.3)] hover:shadow-primary-500/50 hover:-translate-y-0.5 transition-all">Export Report</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Sent"
          value="24.5k"
          trend="+12% from last week"
          icon={Send}
          color={{ bg: 'bg-primary-500/10', border: 'border-white', text: 'text-primary-600' }}
        />
        <StatCard
          title="Delivered"
          value="23.1k"
          trend="+8.2% from last week"
          icon={PhoneCall}
          color={{ bg: 'bg-blue-500/10', border: 'border-white', text: 'text-blue-600' }}
        />
        <StatCard
          title="Pending"
          value="842"
          trend="-2% from last week"
          icon={Clock}
          color={{ bg: 'bg-yellow-500/10', border: 'border-white', text: 'text-yellow-600' }}
        />
        <StatCard
          title="Failed"
          value="120"
          trend="-15% from last week"
          icon={AlertCircle}
          color={{ bg: 'bg-red-500/10', border: 'border-white', text: 'text-red-600' }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-50 pl-2">
          <h2 className="text-lg font-bold text-gray-800 ml-4 mb-6">Message Analytics</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 13}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 13}} dx={-10} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.06)'}}
                />
                <Bar dataKey="sent" fill="#e2e8f0" radius={[4, 4, 0, 0]} opacity={0.6} />
                <Bar dataKey="delivered" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-50 flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Recent Campaigns</h2>
          <div className="flex-1 space-y-5 overflow-y-auto pr-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 rounded-xl p-2 -ml-2 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 text-sm font-bold group-hover:border-primary-200 transition-colors">
                    #C{i}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-800">Summer Sale Promo</h4>
                    <p className="text-xs text-gray-400 mt-0.5">Sent 2 hrs ago • 5,000 users</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-green-50 text-green-700">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full py-2.5 text-sm font-medium text-gray-500 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-xl transition-all">
            View All Campaigns
          </button>
        </div>
      </div>
    </div>
  );
}
