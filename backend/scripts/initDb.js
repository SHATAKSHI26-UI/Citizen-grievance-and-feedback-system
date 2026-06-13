require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');

const initializeDb = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Complaint.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('Created admin user');

    // Create citizen user
    const citizenUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'citizen'
    });
    console.log('Created citizen user');

    // Get departments
    const departments = await Department.find();
    if (departments.length === 0) {
      console.log('No departments found. Please run createDepartments.js first');
      process.exit(1);
    }

    // Create sample complaints
    const sampleComplaints = [
      {
        title: 'Pothole on Main Street',
        description: 'Large pothole causing traffic issues',
        location: 'Main Street, Downtown',
        category: 'Roads',
        status: 'pending',
        priority: 'high',
        citizen: citizenUser._id,
        department: departments[0]._id
      },
      {
        title: 'Street Light Outage',
        description: 'Street light not working for past 3 days',
        location: 'Park Avenue, Sector 5',
        category: 'Electricity',
        status: 'pending',
        priority: 'medium',
        citizen: citizenUser._id,
        department: departments[1]._id
      },
      {
        title: 'Garbage Collection Issue',
        description: 'Garbage not collected for 2 days',
        location: 'Green Park Colony',
        category: 'Waste Management',
        status: 'pending',
        priority: 'high',
        citizen: citizenUser._id,
        department: departments[2]._id
      },
      {
        title: 'Water Supply Problem',
        description: 'No water supply for the last 24 hours',
        location: 'Lake View Apartments',
        category: 'Water',
        status: 'pending',
        priority: 'high',
        citizen: citizenUser._id,
        department: departments[0]._id
      },
      {
        title: 'Bus Service Delay',
        description: 'Regular bus service delayed by 30 minutes',
        location: 'Central Bus Terminal',
        category: 'Public Transport',
        status: 'pending',
        priority: 'medium',
        citizen: citizenUser._id,
        department: departments[1]._id
      }
    ];

    await Complaint.insertMany(sampleComplaints);
    console.log('Created sample complaints');

    console.log('Database initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initializeDb(); 