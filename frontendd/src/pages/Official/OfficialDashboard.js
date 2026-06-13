import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

function OfficialDashboard() {
  const { user } = useSelector((state) => state.auth);
  const { complaints, loading } = useSelector((state) => state.complaints);

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Official Dashboard</h1>
        <p className="text-gray-600">Welcome, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
          <div className="space-y-4">
            <div>
              <p className="text-gray-600">Total Complaints</p>
              <p className="text-2xl font-bold">{complaints?.length || 0}</p>
            </div>
            <div>
              <p className="text-gray-600">Pending Complaints</p>
              <p className="text-2xl font-bold">
                {complaints?.filter(c => c.status === 'pending').length || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-4">
            <Link
              to="/official/complaints"
              className="block w-full text-center bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
            >
              View Complaints
            </Link>
            <Link
              to="/official/analytics"
              className="block w-full text-center bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600"
            >
              View Analytics
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          {loading ? (
            <p>Loading...</p>
          ) : complaints?.length > 0 ? (
            <div className="space-y-4">
              {complaints.slice(0, 5).map((complaint) => (
                <div key={complaint._id} className="border-b pb-2">
                  <p className="font-medium">{complaint.title}</p>
                  <p className="text-sm text-gray-600">Status: {complaint.status}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default OfficialDashboard; 