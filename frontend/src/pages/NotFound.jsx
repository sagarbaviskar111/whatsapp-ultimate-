import { Link } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50 text-center px-4 animate-fade-in-up">
      <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
        <AlertCircle size={48} />
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">404</h1>
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Page Not Found</h2>
      <p className="text-gray-500 max-w-md mb-8">
        We couldn't find the page you're looking for. It might have been moved, deleted, or doesn't exist.
      </p>
      <Link 
        to="/" 
        className="flex items-center px-6 py-3 bg-gradient-to-tr from-primary-600 to-primary-500 text-sm font-bold text-white rounded-xl shadow-[0_4px_16px_rgba(34,197,94,0.3)] hover:shadow-primary-500/50 hover:-translate-y-0.5 transition-all"
      >
        <Home size={18} className="mr-2" /> Back to Dashboard
      </Link>
    </div>
  );
}
