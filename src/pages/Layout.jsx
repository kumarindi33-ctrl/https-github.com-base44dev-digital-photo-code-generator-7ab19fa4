
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from './utils';

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();

  // Redirect to Home if no specific page
  useEffect(() => {
    if (!currentPageName || currentPageName === '') {
      navigate(createPageUrl('Home'));
    }
  }, [currentPageName, navigate]);

  // If on Home page, show without any wrapper layout
  if (currentPageName === 'Home') {
    return children;
  }

  // For other pages like AdminDashboard, PrintFlyer - show simple nav
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <Link to={createPageUrl('Home')} className="text-blue-600 font-semibold">
          ← Back to Home
        </Link>
        <div className="flex gap-4 text-sm">
          <Link to={createPageUrl('Home')} className="text-gray-600 hover:text-gray-900">Home</Link>
          <Link to={createPageUrl('AdminDashboard')} className="text-gray-600 hover:text-gray-900">Admin</Link>
          <Link to={createPageUrl('PrintFlyer')} className="text-gray-600 hover:text-gray-900">Print Flyer</Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
