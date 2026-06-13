import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Register from './pages/Auth/Register';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Citizen/Dashboard';
import SubmitComplaint from './pages/Citizen/SubmitComplaint';
import ComplaintDetails from './pages/Citizen/ComplaintDetails';
import ComplaintFeedback from './pages/Citizen/ComplaintFeedback';
import ProfilePage from './pages/Citizen/ProfilePage';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AdminDashboard from './pages/Admin/AdminDashboard';
import OfficialDashboard from './pages/Official/OfficialDashboard';
import OfficialComplaints from './pages/Official/OfficialComplaints';
import OfficialAnalytics from './pages/Official/OfficialAnalytics';
import Home from './pages/Common/Home';

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="flex min-h-screen dark:bg-gray-900">
        {isAuthenticated && user?.role === 'citizen' && <Sidebar />}
        <div className="flex-1 flex flex-col">
          {isAuthenticated && <Navbar />}
          <main className="flex-1 p-4">
            <Routes>
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Home />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/submit-complaint"
                element={
                  <PrivateRoute>
                    <SubmitComplaint />
                  </PrivateRoute>
                }
              />
              <Route
                path="/complaints/:id"
                element={
                  <PrivateRoute>
                    <ComplaintDetails />
                  </PrivateRoute>
                }
              />
              <Route
                path="/feedback/:id"
                element={
                  <PrivateRoute>
                    <ComplaintFeedback />
                  </PrivateRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <ProfilePage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/official/dashboard"
                element={
                  <PrivateRoute officialOnly>
                    <OfficialDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/official/complaints"
                element={
                  <PrivateRoute officialOnly>
                    <OfficialComplaints />
                  </PrivateRoute>
                }
              />
              <Route
                path="/official/analytics"
                element={
                  <PrivateRoute officialOnly>
                    <OfficialAnalytics />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <PrivateRoute adminOnly>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
