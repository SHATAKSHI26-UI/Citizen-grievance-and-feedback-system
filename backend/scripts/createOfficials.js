const mongoose = require('mongoose');
const User = require('../models/User');
const Department = require('../models/Department');
require('dotenv').config();

async function createOfficials() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Get all departments
    const departments = await Department.find();
    if (departments.length === 0) {
      console.log('No departments found. Please run createDepartments.js first');
      process.exit(1);
    }

    // Clear existing official users
    await User.deleteMany({ role: 'official' });
    console.log('Cleared existing official users');

    // Create official users for each department
    for (const dept of departments) {
      const email = `${dept.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@city.gov`;
      const password = `${dept.name.toLowerCase().replace(/[^a-z0-9]/g, '')}123`;
      
      // Create new user instance
      const official = new User({
        name: `${dept.name} Official`,
        email: email,
        password: password, // The User model's pre-save middleware will hash this
        role: 'official',
        department: dept._id,
        designation: 'Department Official',
        permissions: ['view_complaints', 'update_complaints', 'assign_complaints', 'view_analytics']
      });

      // Save the user (this will trigger the password hashing)
      await official.save();
      
      console.log(`Created official user:`);
      console.log(`- ${official.name} (${official.email})`);
      console.log(`  Department: ${dept.name}`);
      console.log(`  Password: ${password}`); // Log the unhashed password for reference
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error creating official users:', error);
    process.exit(1);
  }
}

// Run the function
createOfficials(); 