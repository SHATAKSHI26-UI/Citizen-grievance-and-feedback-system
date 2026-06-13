// src/components/citizen/ComplaintForm.jsx
import React, { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { useNavigate } from 'react-router-dom';

const ComplaintForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '', // for tagging/filtering only
    location: '',
    priority: 'medium',
    department: '',
    status: 'pending',
    media: []
  });
  const [departments, setDepartments] = useState([]);
  const [locationName, setLocationName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [suggestionActive, setSuggestionActive] = useState(false);
  
  // Fetch departments on mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await axios.get('/api/departments');
        setDepartments(res.data.data || []);
      } catch (err) {
        console.error('Error fetching departments:', err);
      }
    };
    fetchDepartments();
    // Geolocation logic (unchanged)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            location: {
              ...prev.location,
              coordinates: [position.coords.longitude, position.coords.latitude]
            }
          }));
          reverseGeocode(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  }, []);

  // Simulate AI suggestion for category (auto-fill based on description)
  useEffect(() => {
    if (formData.description.length > 10) {
      // Simulate AI suggestion (replace with real API call as needed)
      if (formData.description.toLowerCase().includes('water')) {
        setFormData((prev) => ({ ...prev, category: 'Water' }));
      } else if (formData.description.toLowerCase().includes('road')) {
        setFormData((prev) => ({ ...prev, category: 'Roads' }));
      } else {
        setFormData((prev) => ({ ...prev, category: 'General' }));
      }
    }
  }, [formData.description]);
  
  const reverseGeocode = async (lat, lng) => {
    try {
      // In a real application, you would use a geocoding service like Google Maps API
      // For this example, we'll simulate it
      setLocationName('123 Main Street, Cityville');
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          address: '123 Main Street, Cityville'
        }
      });
    } catch (err) {
      console.error('Geocoding error:', err);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested objects (e.g., location.address)
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };
  
  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Process each file - in a real app, you'd upload these to your server or cloud storage
    const newMedia = files.map(file => ({
      type: file.type.startsWith('image/') ? 'image' : 
            file.type.startsWith('video/') ? 'video' : 'document',
      url: URL.createObjectURL(file), // This is temporary for preview
      caption: file.name
    }));
    
    setFormData({
      ...formData,
      media: [...formData.media, ...newMedia]
    });
  };
  
  const removeMedia = (index) => {
    const updatedMedia = [...formData.media];
    updatedMedia.splice(index, 1);
    setFormData({
      ...formData,
      media: updatedMedia
    });
  };
  
  // AI-powered description suggestion (simulated)
  const getSuggestions = () => {
    setSuggestionActive(true);
    
    // In a real app, this would call your backend AI service
    setTimeout(() => {
      if (formData.category === 'Water') {
        setFormData({
          ...formData,
          description: formData.description + (formData.description ? '\n\n' : '') + 
            "There is a water leak in front of my building that's been getting worse for the past 3 days. " +
            "Water is constantly flowing onto the street and is causing damage to the sidewalk. " +
            "This is wasting water and creating a hazard for pedestrians."
        });
      } else if (formData.category === 'Roads') {
        setFormData({
          ...formData,
          description: formData.description + (formData.description ? '\n\n' : '') + 
            "There is a large pothole in the middle of the road that has damaged several cars. " +
            "It's approximately 2 feet wide and 6 inches deep. This poses a significant safety hazard, " +
            "especially at night when it's hard to see."
        });
      }
      
      setSuggestionActive(false);
    }, 1500);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      // In a real app, you would upload media files and get their URLs first
      
      // Submit the complaint
      const res = await axios.post('/api/complaints', {
        ...formData
      });
      
      // Redirect to the complaint details page
      navigate(`/complaints/${res.data._id}`);
    } catch (err) {
      console.error('Error submitting complaint:', err);
      setError(err.response?.data?.errors?.[0]?.msg || 'Failed to submit complaint. Please try again.');
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="max-w-2xl mx-auto p-4 bg-white shadow-md rounded-lg">
      <h2 className="text-xl font-bold mb-4">Submit a New Complaint</h2>
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
          <p>{error}</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="title">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Brief title of your complaint"
            required
          />
        </div>
        {/* Description */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            rows="5"
            placeholder="Please provide detailed information about your complaint"
            required
          ></textarea>
        </div>
        {/* Department Dropdown */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="department">
            Department
          </label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          >
            <option value="">Select a department</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>{dept.name}</option>
            ))}
          </select>
        </div>
        {/* Location */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Location
          </label>
          <div className="flex items-center mb-2">
            <input
              type="text"
              value={locationName}
              disabled
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-gray-100"
            />
            <button
              type="button"
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      setFormData((prev) => ({
                        ...prev,
                        location: {
                          ...prev.location,
                          coordinates: [position.coords.longitude, position.coords.latitude]
                        }
                      }));
                      reverseGeocode(position.coords.latitude, position.coords.longitude);
                    }
                  );
                }
              }}
              className="ml-2 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded"
            >
              Update
            </button>
          </div>
          <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded">
            Map would be displayed here
          </div>
        </div>
        {/* Priority */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        {/* Category (read-only, auto-filled by AI) */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="category">
            Category (auto-tagged)
          </label>
          <input
            type="text"
            id="category"
            name="category"
            value={formData.category}
            readOnly
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-gray-100 cursor-not-allowed"
            placeholder="Auto-filled by AI suggestion"
          />
        </div>
        {/* Media Upload (unchanged) */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Upload Media
          </label>
          <input
            type="file"
            onChange={handleMediaUpload}
            multiple
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          <p className="text-xs text-gray-500 mt-1">
            You can upload images, videos, or documents related to your complaint
          </p>
          {formData.media.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {formData.media.map((item, index) => (
                <div key={index} className="relative">
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="h-20 w-20 object-cover rounded"
                    />
                  ) : (
                    <div className="h-20 w-20 bg-gray-200 flex items-center justify-center rounded">
                      <span className="text-xs text-center">{item.caption}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${
              isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ComplaintForm;