import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

function Home() {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20 bg-white rounded-lg shadow-md">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to the Citizen Grievance System
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          A platform for citizens to submit and track their grievances, and for administrators to efficiently manage and resolve them.
        </p>
        <div className="space-x-4">
          <Link to="/register" className="btn-primary">
            Get Started
          </Link>
          <Link to="/login" className="text-primary-600 hover:text-primary-700">
            Login
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Easy Complaint Submission</h3>
          <p className="text-gray-600">
            Submit your grievances through our user-friendly interface with AI-powered assistance.
          </p>
        </div>
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Tracking</h3>
          <p className="text-gray-600">
            Track the status of your complaints in real-time and receive updates on their progress.
          </p>
        </div>
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Routing</h3>
          <p className="text-gray-600">
            Our AI system automatically routes your complaints to the appropriate department.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home; 