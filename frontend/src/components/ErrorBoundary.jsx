import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
          <div className="w-16 h-16 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-red-200">
            <AlertTriangle size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Something went wrong</h1>
          <p className="text-gray-500 max-w-md mb-8">
            An unexpected error has occurred. Our team has been notified. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center px-6 py-3 bg-gradient-to-tr from-primary-600 to-primary-500 text-sm font-bold text-white rounded-xl shadow-[0_4px_16px_rgba(34,197,94,0.3)] hover:shadow-primary-500/50 transition-all hover:-translate-y-0.5"
          >
            <RefreshCw size={18} className="mr-2" /> Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
