import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ComplaintTracker = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackData, setFeedbackData] = useState({
    rating: 0,
    comment: ''
  });
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  
  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await axios.get(`/api/complaints/${id}`);
        setComplaint(res.data);
      } catch (err) {
        console.error('Error fetching complaint:', err);
        setError(err.response?.data?.msg || 'Failed to load complaint details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchComplaint();
  }, [id]);
  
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
  
  const handleFeedbackChange = (e) => {
    const { name, value } = e.target;
    setFeedbackData({
      ...feedbackData,
      [name]: name === 'rating' ? parseInt(value) : value
    });
  };
  
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setIsSubmittingFeedback(true);
    setFeedbackError('');
    setFeedbackSuccess(false);
    
    try {
      await axios.post(`/api/complaints/${id}/feedback`, feedbackData);
      setFeedbackSuccess(true);
      
      // Update the complaint to reflect the feedback submission
      const res = await axios.get(`/api/complaints/${id}`);
      setComplaint(res.data);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setFeedbackError(err.response?.data?.msg || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };
  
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
  
  if (!complaint) {
    return (
      <div className="text-center p-4">
        <p>Complaint not found.</p>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4">
          <h1 className="text-2xl font-bold">{complaint.title}</h1>
          <p className="text-blue-100">Complaint ID: {complaint._id}</p>
        </div>
        
        {/* Status Section */}
        <div className="p-4 border-b">
          <div className="flex justify-between items-center">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(complaint.status)}`}>
                {complaint.status.toUpperCase()}
              </span>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ml-2 ${
                complaint.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                complaint.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                complaint.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {complaint.priority.toUpperCase()} PRIORITY
              </span>
            </div>
            <div className="text-right text-sm text-gray-600">
              <p>Submitted: {new Date(complaint.dateCreated).toLocaleDateString()}</p>
              {complaint.targetResolutionDate && (
                <p>Target Resolution: {new Date(complaint.targetResolutionDate).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Details Section */}
        <div className="p-4 border-b">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Details</h3>
              <p><strong>Department:</strong> {complaint.department?.name || complaint.aiClassification?.department || 'N/A'}</p>
              {complaint.subCategory && <p><strong>Sub-Category:</strong> {complaint.subCategory}</p>}
              <p><strong>Location:</strong> {complaint.location.address}</p>
              {complaint.assignedDepartment && (
                <p><strong>Assigned Department:</strong> {complaint.assignedDepartment.name}</p>
              )}
              {complaint.assignedOfficial && (
                <p><strong>Assigned Official:</strong> {complaint.assignedOfficial.name}</p>
              )}
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">AI Analysis</h3>
              {complaint.aiClassification && (
                <>
                  <p><strong>AI Department Suggestion:</strong> {complaint.aiClassification.department}</p>
                  <p><strong>Confidence:</strong> {Math.round(complaint.aiClassification.confidence * 100)}%</p>
                </>
              )}
              <p><strong>Sentiment Score:</strong> 
                <span className={`ml-1 ${
                  complaint.sentimentScore > 0.2 ? 'text-green-600' :
                  complaint.sentimentScore < -0.2 ? 'text-red-600' :
                  'text-yellow-600'
                }`}>
                  {complaint.sentimentScore > 0.2 ? 'Positive' :
                   complaint.sentimentScore < -0.2 ? 'Negative' : 'Neutral'}
                  ({complaint.sentimentScore.toFixed(2)})
                </span>
              </p>
            </div>
          </div>
        </div>
        
        {/* Description */}
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
          <p className="text-gray-600 whitespace-pre-wrap">{complaint.description}</p>
        </div>
        
        {/* Media */}
        {complaint.media && complaint.media.length > 0 && (
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-700 mb-2">Media</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {complaint.media.map((item, index) => (
                <div key={index} className="relative">
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-24 object-cover rounded cursor-pointer"
                      onClick={() => window.open(item.url, '_blank')}
                    />
                  ) : (
                    <div className="w-full h-24 bg-gray-200 flex items-center justify-center rounded cursor-pointer">
                      <span className="text-xs text-center">{item.caption}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Status Updates Timeline */}
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-700 mb-4">Status Timeline</h3>
          <div className="space-y-4">
            {complaint.statusUpdates.map((update, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className={`w-3 h-3 rounded-full mt-2 ${getStatusColor(update.status).replace('bg-', 'bg-').split(' ')[0]}`}></div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{update.status.toUpperCase()}</span>
                    <span className="text-sm text-gray-500">
                      {new Date(update.timestamp).toLocaleString()}
                    </span>
                  </div>
                  {update.comment && (
                    <p className="text-gray-600 text-sm mt-1">{update.comment}</p>
                  )}
                  {update.updatedBy && (
                    <p className="text-gray-500 text-xs mt-1">
                      Updated by: {update.updatedBy.name} ({update.updatedBy.role})
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Feedback Section */}
        {complaint.status === 'resolved' && (
          <div className="p-4">
            {complaint.feedback ? (
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Your Feedback</h3>
                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex items-center mb-2">
                    <span className="text-sm text-gray-600 mr-2">Rating:</span>
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={`text-lg ${i < complaint.feedback.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-600">{complaint.feedback.comment}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Submitted: {new Date(complaint.feedback.dateSubmitted).toLocaleString()}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Submit Feedback</h3>
                <p className="text-gray-600 mb-4">
                  Your complaint has been resolved. Please rate your experience and provide feedback.
                </p>
                
                {feedbackSuccess && (
                  <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4" role="alert">
                    <p>Thank you for your feedback!</p>
                  </div>
                )}
                
                {feedbackError && (
                  <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
                    <p>{feedbackError}</p>
                  </div>
                )}
                
                <form onSubmit={handleSubmitFeedback}>
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Rating
                    </label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setFeedbackData({ ...feedbackData, rating })}
                          className={`text-2xl ${
                            rating <= feedbackData.rating ? 'text-yellow-400' : 'text-gray-300'
                          } hover:text-yellow-400`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="comment">
                      Comment
                    </label>
                    <textarea
                      id="comment"
                      name="comment"
                      value={feedbackData.comment}
                      onChange={handleFeedbackChange}
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      rows="3"
                      placeholder="Please share your experience..."
                      required
                    ></textarea>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback || feedbackData.rating === 0}
                    className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${
                      (isSubmittingFeedback || feedbackData.rating === 0) ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintTracker;