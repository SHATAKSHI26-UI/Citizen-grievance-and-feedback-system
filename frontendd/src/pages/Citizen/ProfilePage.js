import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';

function ProfilePage() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // It's good practice to refetch user data on component mount
    // to ensure the profile is up-to-date.
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }
        const response = await axios.get('http://localhost:5000/api/auth/user', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setProfile(response.data);
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError('Failed to load profile. Please try again.');
      }
    };
    fetchUserProfile();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('http://localhost:5000/api/auth/profile', profile, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setProfile(response.data);
      setIsEditingProfile(false);
    } catch (error) {
      setError(error.response?.data?.errors?.[0]?.msg || 'Failed to update profile');
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setProfile(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [name.split('.')[1]]: value
        }
      }));
    } else {
      setProfile({
        ...profile,
        [name]: value,
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete('http://localhost:5000/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect to login
      navigate('/login');
    } catch (error) {
      setError('Failed to delete account. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card dark:bg-primary-400 dark:text-white">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Information</h2>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 dark:bg-red-900/50 dark:border-red-800 dark:text-red-200" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="mb-6 p-4 bg-red-50 rounded-md">
            <h3 className="text-lg font-medium text-red-800 mb-2">Delete Account</h3>
            <p className="text-sm text-red-700 mb-4">
              Warning: This action cannot be undone. All your data will be permanently deleted.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={handleDeleteAccount}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isEditingProfile ? (
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Email ID
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
                required
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
              />
            </div>
            <div>
              <label htmlFor="street" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Street
              </label>
              <input
                type="text"
                id="street"
                name="address.street"
                value={profile.address?.street || ''}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
              />
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                City
              </label>
              <input
                type="text"
                id="city"
                name="address.city"
                value={profile.address?.city || ''}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
              />
            </div>
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                State
              </label>
              <input
                type="text"
                id="state"
                name="address.state"
                value={profile.address?.state || ''}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
              />
            </div>
            <div>
              <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Zip Code
              </label>
              <input
                type="text"
                id="zipCode"
                name="address.zipCode"
                value={profile.address?.zipCode || ''}
                onChange={handleProfileChange}
                className="input-field mt-1 dark:bg-primary-300 dark:text-white dark:border-primary-400"
              />
            </div>
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200 dark:bg-primary-600 dark:hover:bg-primary-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 w-32">Full Name:</h3>
              <p className="mt-1 text-gray-900 dark:text-white text-lg">{profile.name}</p>
            </div>
            <div className="flex items-center">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 w-32">Email ID:</h3>
              <p className="mt-1 text-gray-900 dark:text-white text-lg">{profile.email}</p>
            </div>
            <div className="flex items-center">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 w-32">Phone:</h3>
              <p className="mt-1 text-gray-900 dark:text-white text-lg">{profile.phone || 'Not provided'}</p>
            </div>
            <div className="flex items-start">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 w-32">Address:</h3>
              {profile.address && Object.keys(profile.address).length > 0 ? (
                <p className="mt-1 text-gray-900 dark:text-white text-lg">
                  {[profile.address.street, profile.address.city, profile.address.state, profile.address.zipCode, profile.address.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              ) : (
                <p className="mt-1 text-gray-900 dark:text-white text-lg">Not provided</p>
              )}
            </div>
          </div>
        )}
      </div>
      
      {!isEditingProfile && (
        <div className="flex justify-center space-x-4 mt-6">
          <button
            onClick={() => setIsEditingProfile(true)}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200 dark:bg-primary-600 dark:hover:bg-primary-700"
          >
            Edit Profile
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
          >
            Delete Account
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfilePage; 