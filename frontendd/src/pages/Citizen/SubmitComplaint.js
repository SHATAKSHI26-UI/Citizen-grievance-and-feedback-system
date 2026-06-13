import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from '../../utils/axios';

const getErrorMessage = (err) => {
  if (typeof err === 'string') {
    return err;
  }
  if (err && typeof err === 'object') {
    // Check for network error structure from axios or similar
    if (err.response && err.response.data && err.response.data.errors && err.response.data.errors[0] && typeof err.response.data.errors[0].msg === 'string') {
      return err.response.data.errors[0].msg;
    }
    if (err.response && err.response.data && typeof err.response.data.message === 'string') {
      return err.response.data.message;
    }
    // Check for standard Error object message
    if (typeof err.message === 'string') {
      return err.message;
    }
    // Fallback if it's an object but we can't extract a string message
    return JSON.stringify(err);
  }
  return 'An unknown error occurred.';
};

function SubmitComplaint() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    priority: 'medium',
    department: '',
    status: 'pending'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiSuggestedDescription, setAiSuggestedDescription] = useState('');
  const [departments, setDepartments] = useState([]);

  // Check if user is authenticated
  useEffect(() => {
    if (!user) {
      setError('Please log in to submit a complaint');
      navigate('/login');
    }
  }, [user, navigate]);

  // Fetch departments on component mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get('/api/departments');
        console.log('Departments API response data:', response.data.data);
        setDepartments(response.data.data || []);
      } catch (error) {
        console.error('Error fetching departments:', error);
        setError(getErrorMessage(error));
      }
    };
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const getAiSuggestion = async () => {
    if (!formData.description) return;
    
    setLoading(true);
    try {
      const response = await axios.post('/api/ai/suggest', {
        description: formData.description,
      });
      
      if (response.data.success) {
        const suggestedDept = response.data.department;
        setAiSuggestion({
          priority: response.data.priority,
          department: suggestedDept,
        });
        // Pre-select department in form when AI suggests one that exists in the list
        if (suggestedDept && departments.some((d) => d.name === suggestedDept)) {
          setFormData((prev) => ({ ...prev, department: suggestedDept }));
        }
        setAiSuggestedDescription(response.data.description || '');
      } else {
        console.error('Error in AI suggestion response:', response.data.message);
        setError(getErrorMessage(response.data));
      }
    } catch (error) {
      console.error('Error getting AI suggestion:', error);
      setError(getErrorMessage(error));
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Check if user is authenticated
    if (!user || !user.id) {
      setError('Please log in to submit a complaint');
      setLoading(false);
      navigate('/login');
      return;
    }

    try {
      // Find the department ID from the name
      const selectedDepartment = departments.find(dept => dept.name === formData.department);
      if (!selectedDepartment) {
        throw new Error('Invalid department selected');
      }

      // Send the complaint data to the backend
      const response = await axios.post('/api/complaints', {
        ...formData,
        department: selectedDepartment._id,  // Send department ID instead of name
        citizen: user.id
      });

      console.log('Complaint submitted successfully:', response.data);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error submitting complaint:', error);
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit a Complaint</h2>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            {console.log('Type of error before rendering:', typeof error, error)}
            <span className="block sm:inline">{String(error || 'An unknown rendering error occurred.')}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="input-field mt-1"
              placeholder="Brief description of your complaint"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              className="input-field mt-1"
              placeholder="Please provide detailed information about your complaint"
            />
            <button
              type="button"
              onClick={getAiSuggestion}
              disabled={loading || !formData.description}
              className="mt-2 text-sm text-primary-600 hover:text-primary-700"
            >
              Get AI Assistance
            </button>
          </div>

          {aiSuggestion && (
            <div className="bg-blue-50 p-4 rounded-md">
              <h4 className="text-sm font-medium text-blue-800 mb-2">AI Suggestion</h4>
              <div className="text-sm text-blue-700">
                <p>Suggested Department: {aiSuggestion.department}</p>
                <p>Suggested Priority: {aiSuggestion.priority}</p>
              
              </div>
            </div>
          )}

          {aiSuggestedDescription && (
            <div className="bg-green-50 p-4 rounded-md mt-4">
              <h4 className="text-sm font-medium text-green-800 mb-2">AI Suggested Description</h4>
              <p className="text-sm text-green-700 mb-3">{aiSuggestedDescription}</p>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, description: aiSuggestedDescription });
                    setAiSuggestedDescription(''); // Clear suggestion after using
                    setAiSuggestion(null); // Clear other AI suggestions too
                  }}
                  className="px-3 py-1 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  Use AI Suggestion
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiSuggestedDescription('');
                    setAiSuggestion(null);
                  }}
                  className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}


          

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              required
              className="input-field mt-1"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700">
              Department
            </label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className="input-field mt-1"
            >
              <option value="">Select a department</option>
              {departments.map(dept => (
                <option key={dept._id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700">
              Location
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              className="input-field mt-1"
              placeholder="Enter the location of the issue"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SubmitComplaint; 