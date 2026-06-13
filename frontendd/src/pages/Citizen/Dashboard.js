import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from '../../utils/axios';

const getDepartmentName = (complaint) => {
  if (complaint?.department?.name) return complaint.department.name;
  if (typeof complaint?.department === 'string') return complaint.department;
  if (complaint?.aiClassification?.department) return complaint.aiClassification.department;
  return 'N/A';
};

function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const activeTab = queryParams.get('tab') || 'dashboard'; // Default to 'dashboard'
  const [feedback, setFeedback] = useState({ rating: '', comment: '' });
  const [feedbackMessage, setFeedbackMessage] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await axios.get('http://localhost:5000/api/complaints', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        setComplaints(response.data.complaints);
      } catch (error) {
        console.error('Error fetching complaints:', error);
        setError(error.response?.data?.errors?.[0]?.msg || 'Failed to fetch complaints');
      } finally {
        setLoading(false);
      }
    };

    // Fetch complaints if dashboard or my_complaints tab is active
    if (activeTab === 'dashboard' || activeTab === 'my_complaints' || activeTab === 'feedback') {
      fetchComplaints();
    } else {
      setLoading(false);
    }
  }, [activeTab]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'assigned':
        return 'bg-indigo-100 text-indigo-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending Review';
      case 'assigned':
        return 'Assigned';
      case 'in-progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  const totalComplaints = complaints.length;
  const inProgressComplaints = complaints.filter(c => c.status === 'in-progress').length;
  const resolvedComplaints = complaints.filter(c => c.status === 'resolved').length;

  // Sort complaints by creation date in descending order and get the top 3
  const recentComplaints = [...complaints]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const handleFeedbackChange = (e) => {
    const { name, value } = e.target;
    setFeedback({ ...feedback, [name]: value });
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.post('/api/feedback/general', {
        rating: feedback.rating,
        comment: feedback.comment,
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setFeedbackMessage(response.data.message);
      setFeedback({ rating: '', comment: '' });
    } catch (error) {
      console.error('Error submitting general feedback:', error);
      setError(error.response?.data?.errors?.[0]?.msg || 'Failed to submit general feedback');
    }
  };

  const pendingComplaints = complaints.filter(c => c.status === 'pending');
  const assignedComplaintsList = complaints.filter(c => c.status === 'assigned');

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeTab === 'dashboard' && (
        <>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Dashboard Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md flex flex-col items-center justify-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Complaints Filed</h3>
              <p className="text-5xl font-bold text-blue-600 dark:text-blue-400">{totalComplaints}</p>
            </div>
            <div className="card bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md flex flex-col items-center justify-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">In Progress</h3>
              <p className="text-5xl font-bold text-yellow-600 dark:text-yellow-400">{inProgressComplaints}</p>
            </div>
            <div className="card bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md flex flex-col items-center justify-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Resolved Complaints</h3>
              <p className="text-5xl font-bold text-green-600 dark:text-green-400">{resolvedComplaints}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md mb-8">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Recent Complaints</h3>
            {recentComplaints.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No recent complaints to display.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Complaint Title</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Dept</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-700 dark:divide-gray-600">
                    {recentComplaints.map((complaint) => (
                      <tr key={complaint._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{complaint.title}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{getDepartmentName(complaint)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(complaint.status)}`}>
                            {getStatusText(complaint.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(complaint.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Temporarily removed ResolutionPieChart to debug rendering issue */}
          {/* <ResolutionPieChart resolved={5} total={10} /> */}
        </>
      )}

      {activeTab === 'my_complaints' && (
        <>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Complaints</h2>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {!error && complaints.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-md dark:bg-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No complaints yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Submit your first complaint to get started</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {complaints.map((complaint) => (
                <div key={complaint._id} className="card dark:bg-gray-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">{complaint.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">{complaint.description}</p>
                      <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        <p>Department: {getDepartmentName(complaint)}</p>
                        <p>Location: {complaint.location}</p>
                        <p>Priority: {complaint.priority}</p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        getStatusColor(complaint.status)
                      }`}
                    >
                      {getStatusText(complaint.status)}
                    </span>
                  </div>
                  <div className="mt-4 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                    <span>Submitted on {new Date(complaint.createdAt).toLocaleDateString()}</span>
                    <div className="space-x-4">
                      <Link
                        to={`/complaints/${complaint._id}`}
                        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                      >
                        View Details
                      </Link>
                      {complaint.status === 'resolved' && (
                        <Link
                          to={`/feedback/${complaint._id}`}
                          className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                        >
                          Provide Feedback
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'complaint_status' && (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Complaint Status Overview</h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {complaints.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-md dark:bg-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No complaints to track yet.</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">File a new complaint to see its status here.</p>
              <Link to="/submit-complaint" className="btn-primary">
                File a New Complaint
              </Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Complaint Progress Timeline</h3>
              <div className="relative text-gray-700 dark:text-gray-300">
                <div className="border-l-2 border-gray-200 dark:border-gray-600 absolute h-full left-2"></div>

                {/* Assigned Complaints */}
                <div className="mb-8 flex items-start">
                  <div className="w-4 h-4 rounded-full bg-indigo-500 dark:bg-indigo-400 absolute mt-1.5 -left-2 border border-white dark:border-gray-700"></div>
                  <div className="ml-8">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Assigned Complaints ({complaints.filter(c => c.status === 'assigned').length})</h4>
                    {complaints.filter(c => c.status === 'assigned').length > 0 ? (
                      <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400">
                        {complaints.filter(c => c.status === 'assigned').map(c => (
                          <li key={c._id}><Link to={`/complaints/${c._id}`} className="text-blue-600 hover:underline">{c.title}</Link> - Assigned on {new Date(c.updatedAt).toLocaleDateString()}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400">No complaints currently assigned.</p>
                    )}
                  </div>
                </div>

                {/* In Progress Complaints */}
                <div className="mb-8 flex items-start">
                  <div className="w-4 h-4 rounded-full bg-blue-500 dark:bg-blue-400 absolute mt-1.5 -left-2 border border-white dark:border-gray-700"></div>
                  <div className="ml-8">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white">In Progress Complaints ({complaints.filter(c => c.status === 'in-progress').length})</h4>
                    {complaints.filter(c => c.status === 'in-progress').length > 0 ? (
                      <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400">
                        {complaints.filter(c => c.status === 'in-progress').map(c => (
                          <li key={c._id}><Link to={`/complaints/${c._id}`} className="text-blue-600 hover:underline">{c.title}</Link> - Last update on {new Date(c.updatedAt).toLocaleDateString()}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400">No complaints currently in progress.</p>
                    )}
                  </div>
                </div>

                {/* Resolved Complaints */}
                <div className="mb-8 flex items-start">
                  <div className="w-4 h-4 rounded-full bg-green-500 dark:bg-green-400 absolute mt-1.5 -left-2 border border-white dark:border-gray-700"></div>
                  <div className="ml-8">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Resolved Complaints ({complaints.filter(c => c.status === 'resolved').length})</h4>
                    {complaints.filter(c => c.status === 'resolved').length > 0 ? (
                      <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400">
                        {complaints.filter(c => c.status === 'resolved').map(c => (
                          <li key={c._id}><Link to={`/complaints/${c._id}`} className="text-blue-600 hover:underline">{c.title}</Link> - Resolved on {new Date(c.updatedAt).toLocaleDateString()}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400">No complaints have been resolved yet.</p>
                    )}
                  </div>
                </div>

                {/* Rejected Complaints */}
                <div className="flex items-start">
                  <div className="w-4 h-4 rounded-full bg-red-500 dark:bg-red-400 absolute mt-1.5 -left-2 border border-white dark:border-gray-700"></div>
                  <div className="ml-8">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Rejected Complaints ({complaints.filter(c => c.status === 'rejected').length})</h4>
                    {complaints.filter(c => c.status === 'rejected').length > 0 ? (
                      <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400">
                        {complaints.filter(c => c.status === 'rejected').map(c => (
                          <li key={c._id}><Link to={`/complaints/${c._id}`} className="text-blue-600 hover:underline">{c.title}</Link> - Rejected on {new Date(c.updatedAt).toLocaleDateString()}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400">No complaints have been rejected.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Provide Feedback on Resolved Grievances</h2>
            {resolvedComplaints.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No resolved complaints available for feedback.</p>
            ) : (
              <div className="grid gap-4">
                {complaints.filter(c => c.status === 'resolved').map((complaint) => (
                  <div key={complaint._id} className="border border-gray-200 dark:border-gray-600 p-4 rounded-md flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">{complaint.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Resolved on: {new Date(complaint.updatedAt).toLocaleDateString()}</p>
                    </div>
                    <Link
                      to={`/feedback/${complaint._id}`}
                      className="btn-primary-sm"
                    >
                      Provide Feedback
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Rate Gwaliorite experience for your grievance.</h2>
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label htmlFor="rating" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Overall Rating:</label>
                <select
                  id="rating"
                  name="rating"
                  value={feedback.rating}
                  onChange={handleFeedbackChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select a rating</option>
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Very Good</option>
                  <option value="3">3 - Good</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </select>
              </div>
              <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Comments (Optional):</label>
                <textarea
                  id="comment"
                  name="comment"
                  rows="4"
                  value={feedback.comment}
                  onChange={handleFeedbackChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  placeholder="Share your thoughts..."
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn-primary"
              >
                Submit Feedback
              </button>
            </form>
            {feedbackMessage && <p className="mt-4 text-center text-green-600 dark:text-green-400">{feedbackMessage}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard; 