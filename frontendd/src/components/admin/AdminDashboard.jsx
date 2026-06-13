// src/components/admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, BarChart, Bar, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  
  useEffect(() => {
    fetchDashboardData();
  }, [selectedTimeRange]);
  
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/analytics/dashboard?range=${selectedTimeRange}`);
      setDashboardData(res.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner-border text-primary" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 m-4" role="alert">
        <p>{error}</p>
      </div>
    );
  }
  
  // Prepare data for charts
  const statusData = Object.entries(dashboardData.statusCounts).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count
  }));
  
  const categoryData = Object.entries(dashboardData.categoryCounts).map(([category, count]) => ({
    category,
    count
  }));
  
  const sentimentTrendData = dashboardData.sentimentTrend.map(item => ({
    date: item._id,
    sentiment: item.avgSentiment,
    count: item.count
  }));
  
  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">System overview and analytics</p>
          </div>
          <div>
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="shadow border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Complaints</h3>
              <p className="text-2xl font-bold text-blue-600">
                {Object.values(dashboardData.statusCounts).reduce((a, b) => a + b, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Avg Resolution Time</h3>
              <p className="text-2xl font-bold text-yellow-600">
                {Math.round(dashboardData.resolutionTime.avgTime)}h
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Resolution Rate</h3>
              <p className="text-2xl font-bold text-green-600">
                {Math.round((dashboardData.statusCounts.resolved / Object.values(dashboardData.statusCounts).reduce((a, b) => a + b, 0)) * 100)}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Avg Sentiment</h3>
              <p className="text-2xl font-bold text-purple-600">
                {dashboardData.sentimentTrend.length > 0 ? 
                  (dashboardData.sentimentTrend.reduce((sum, item) => sum + item.avgSentiment, 0) / dashboardData.sentimentTrend.length).toFixed(2)
                  (dashboardData.sentimentTrend.reduce((sum, item) => sum + item.avgSentiment, 0) / dashboardData.sentimentTrend.length).toFixed(2)
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Complaint Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Complaints by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="category" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Sentiment Trend */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Sentiment Trend Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={sentimentTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[-1, 1]} />
            <Tooltip 
              formatter={(value, name) => [
                name === 'sentiment' ? value.toFixed(2) : value,
                name === 'sentiment' ? 'Avg Sentiment' : 'Count'
              ]}
            />
            <Legend />
            <Line type="monotone" dataKey="sentiment" stroke="#8884d8" strokeWidth={2} />
            <Line type="monotone" dataKey="count" stroke="#82ca9d" strokeWidth={2} yAxisId="right" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* Department Performance */}
      {dashboardData.departmentRatings && dashboardData.departmentRatings.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Department Performance (Average Rating)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData.departmentRatings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="departmentName" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis domain={[0, 5]} />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'avgRating' ? value.toFixed(2) : value,
                  name === 'avgRating' ? 'Avg Rating' : 'Count'
                ]}
              />
              <Bar dataKey="avgRating" fill="#00C49F" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      
      {/* Recent Activity Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-700">Quick Actions</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => window.location.href = '/admin/complaints'}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded text-center"
            >
              Manage All Complaints
            </button>
            <button
              onClick={() => window.location.href = '/admin/departments'}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-3 px-4 rounded text-center"
            >
              Manage Departments
            </button>
            <button
              onClick={() => window.location.href = '/admin/analytics'}
              className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded text-center"
            >
              View Detailed Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;