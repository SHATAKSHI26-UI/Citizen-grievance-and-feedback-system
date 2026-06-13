import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const activeTabFromUrl = queryParams.get('tab') || 'dashboard'; // Default to 'dashboard' if no tab is present

  const navItems = [
    { 
      name: 'Dashboard', 
      path: '/dashboard', 
      tab: 'dashboard',
      icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2 2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>)
    },
    { 
      name: 'My Complaints', 
      path: '/dashboard?tab=my_complaints', 
      tab: 'my_complaints',
      icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>)
    },
    { 
      name: 'File a New Complaint', 
      path: '/submit-complaint',
      icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>)
    },
    { 
      name: 'Complaints Status', 
      path: '/dashboard?tab=complaint_status', 
      tab: 'complaint_status',
      icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>)
    },
    { 
      name: 'Feedback', 
      path: '/dashboard?tab=feedback', 
      tab: 'feedback',
      icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>)
    },
  ];

  const isLinkActive = (item) => {
    // Handle direct links that are not part of the dashboard tab system (e.g., /submit-complaint)
    // This applies if the current pathname matches the item's path exactly and the item doesn't have a 'tab' property
    if (location.pathname === item.path && !item.tab) {
      return true;
    }

    // Handle dashboard and its sub-tabs
    // This applies only if the current pathname is '/dashboard'
    if (location.pathname === '/dashboard') {
      // If the item itself represents a dashboard tab (has a 'tab' property)
      // AND its 'tab' property matches the activeTabFromUrl
      if (item.tab && activeTabFromUrl === item.tab) {
        return true;
      }
    }

    return false;
  };

  return (
    <div className="w-64 flex flex-col bg-black text-white dark:bg-blue-800 dark:text-white min-h-screen p-4">
      <h2 className="text-2xl font-bold mb-8">Gwalior Grievance</h2>
      <nav>
        <ul>
          {navItems.map((item) => (
            <li key={item.name} className="mb-4">
              <Link
                to={item.path}
                className={`flex items-center py-2 px-4 rounded transition-colors duration-200 ${isLinkActive(item) ? 'bg-blue-600' : 'hover:bg-gray-700 dark:hover:bg-blue-700'}`}
              >
                {item.icon}
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar; 