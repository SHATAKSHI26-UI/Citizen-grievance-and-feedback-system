import React, { useEffect, useState } from 'react';
import { complaintService } from '../../services/api';
import { useSelector } from 'react-redux';

function OfficialComplaints() {
  const { user } = useSelector((state) => state.auth);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredComplaints, setFilteredComplaints] = useState([]);

  // Fetch complaints when component mounts
  useEffect(() => {
    if (user && user.department) {
      fetchComplaints();
    } else {
      setError('Department information not available');
      setLoading(false);
    }
  }, [user]);

  // Filter complaints when status filter changes
  useEffect(() => {
    if (complaints) {
      if (statusFilter === 'all') {
        setFilteredComplaints(complaints);
      } else {
        setFilteredComplaints(complaints.filter(c => c.status === statusFilter));
      }
    }
  }, [complaints, statusFilter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      
      // Extract department ID correctly whether it's an object or string
    const departmentId = typeof user.department === 'object' ? user.department._id : user.department;
      const response = await complaintService.getDepartmentComplaints(departmentId);
      
      // Fetch complaints for the official's department
      if (response.data.success) {
        setComplaints(response.data.data);
        setError(null);
      } else {
        setError(response.data.message || 'Failed to fetch complaints');
      }
    } catch (err) {
      setError('Failed to fetch complaints. Please try again.');
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      setLoading(true);
      await complaintService.updateComplaintStatus(complaintId, newStatus);
      // Refresh complaints after update
      await fetchComplaints();
      setError(null);
    } catch (err) {
      setError('Failed to update complaint status. Please try again.');
      console.error('Error updating complaint:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddResponse = async (complaintId, response) => {
    try {
      setLoading(true);
      await complaintService.addResponse(complaintId, { message: response });
      // Refresh complaints after adding response
      await fetchComplaints();
      setError(null);
    } catch (err) {
      setError('Failed to add response. Please try again.');
      console.error('Error adding response:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Manage Complaints</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Complaints List */}
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : filteredComplaints.length > 0 ? (
          <div className="space-y-4">
            {filteredComplaints.map((complaint) => (
              <div key={complaint._id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{complaint.title}</h3>
                    <p className="text-gray-600">{complaint.description}</p>
                    <p className="text-sm text-gray-500">
                      Submitted by: {complaint.citizen?.name}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <select
                      value={complaint.status}
                      onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm">
                    <span className="font-medium">Category:</span> {complaint.category}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Priority:</span> {complaint.priority}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Created:</span>{' '}
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {/* Response Section */}
                <div className="mt-4">
                  <h4 className="font-medium mb-2">Add Response:</h4>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Type your response..."
                      className="flex-1 border rounded px-2 py-1"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.target.value.trim()) {
                          handleAddResponse(complaint._id, e.target.value);
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>
                  {/* Display existing responses */}
                  {complaint.responses && complaint.responses.length > 0 && (
                    <div className="mt-2">
                      <h4 className="font-medium mb-2">Previous Responses:</h4>
                      <div className="space-y-2">
                        {complaint.responses.map((response, index) => (
                          <div key={index} className="bg-gray-50 p-2 rounded">
                            <p className="text-sm">{response.message}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(response.timestamp).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No complaints found</p>
        )}
      </div>
    </div>
  );
}

export default OfficialComplaints; 