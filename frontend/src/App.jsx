import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy loading for pages to improve performance for production
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Devices = React.lazy(() => import('./pages/Devices'));
const SendMessage = React.lazy(() => import('./pages/SendMessage'));
const AutoReply = React.lazy(() => import('./pages/AutoReply'));
const Contacts = React.lazy(() => import('./pages/Contacts'));
const Inbox = React.lazy(() => import('./pages/Inbox'));
const Campaigns = React.lazy(() => import('./pages/Campaigns'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
          <Sidebar />
          <div className="flex-1 flex flex-col h-screen overflow-hidden">
            <Topbar />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-6 lg:p-8">
              <Suspense fallback={
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100 border-t-primary-500"></div>
                </div>
              }>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/devices" element={<Devices />} />
                  <Route path="/send" element={<SendMessage />} />
                  <Route path="/inbox" element={<Inbox />} />
                  <Route path="/campaigns" element={<Campaigns />} />
                  <Route path="/auto-reply" element={<AutoReply />} />
                  <Route path="/contacts" element={<Contacts />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
