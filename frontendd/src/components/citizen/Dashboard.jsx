// src/components/citizen/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Chatbot from '../common/Chatbot';

const Dashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    inProgress: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    page: 1
  });
  
  useEffect(() => {
    fetchComplaints();
  }, [filters]);
  
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.category) queryParams.append('category', filters.category);
      queryParams.append('page', filters.page);
      queryParams.append('limit', '10');
      
      const res = await axios.get(`/api/complaints?${queryParams}`);
      setComplaints(res.data.complaints);
      
      // Calculate stats
      const statusCounts = res.data.complaints.reduce((acc, complaint) => {
        acc[complaint.status] = (acc[complaint.status] || 0) + 1;
        return acc;
      }, {});
      
      setStats({
        total: res.data.pagination.total,
        pending: statusCounts.pending || 0,
        resolved: statusCounts.resolved || 0,
        inProgress: (statusCounts['in-progress'] || 0) + (statusCounts.assigned || 0)
      });
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
      page: 1 // Reset to first page when filtering
    });
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'in-progress':
        return 'bg-purple-100 text-purple-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Complaints Dashboard</h1>
        <p className="text-gray-600">Track and manage your submitted complaints</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700">Total</h3>
          <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700">Pending</h3>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700">In Progress</h3>
          <p className="text-2xl font-bold text-purple-600">{stats.inProgress}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700">Resolved</h3>
          <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
        </div>
      </div>
      
      {/* Actions */}
      <div className="mb-6">
        <Link
          to="/complaints/new"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-block"
        >
          Submit New Complaint
        </Link>
      </div>
      
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Filter Complaints</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="">All Categories</option>
              <option value="Water">Water</option>
              <option value="Electricity">Electricity</option>
              <option value="Roads">Roads</option>
              <option value="Waste Management">Waste Management</option>
              <option value="Public Transport">Public Transport</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Housing">Housing</option>
              <option value="Security">Security</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Complaints List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b">
          <h3 className="font-semibold text-gray-700">Your Complaints</h3>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="spinner-border text-primary" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-100 border-l-4 border-red-500 text-red-700" role="alert">
            <p>{error}</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>No complaints found matching your criteria.</p>
            <Link
              to="/complaints/new"
              className="text-blue-500 hover:text-blue-700 underline mt-2 inline-block"
            >
              Submit your first complaint
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {complaints.map((complaint) => (
              <div key={complaint._id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <Link
                      to={`/complaints/${complaint._id}`}
                      className="text-lg font-medium text-blue-600 hover:text-blue-800"
                    >
                      {complaint.title}
                    </Link>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                      {complaint.description}
                    </p>
                    <div className="flex items-center mt-2 space-x-4 text-sm text-gray-500">
                      <span>Category: {complaint.category}</span>
                      <span>•</span>
                      <span>Submitted: {new Date(complaint.dateCreated).toLocaleDateString()}</span>
                      {complaint.assignedDepartment && (
                        <>
                          <span>•</span>
                          <span>Department: {complaint.assignedDepartment.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col items-end">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                      {complaint.status.toUpperCase()}
                    </span>
                    <span className={`inline-block px-2 py-1 rounded text-xs mt-1 ${
                      complaint.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                      complaint.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      complaint.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {complaint.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Chatbot Component */}
      <Chatbot />
    </div>
  );
};

export default Dashboard;