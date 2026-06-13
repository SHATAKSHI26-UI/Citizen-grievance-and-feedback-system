const mongoose = require('mongoose');
const Department = require('../models/Department');
const e = require('express');
require('dotenv').config(); // Load environment variables

const departments = [
  {
    name: 'Public Works Department (PWD)',
    description: 'Handles infrastructure, roads, bridges, and public buildings',
    categories: [
      {
        name: 'infrastructure',
        subCategories: ['roads', 'bridges', 'buildings', 'drainage', 'street_lights']
      }
    ],
    contactEmail: 'pwd@city.gov',
    contactPhone: '123-456-7890'
  },
  {
    name: 'Health & Sanitation Department',
    description: 'Handles public health, sanitation, and solid waste management',
    categories: [
      {
        name: 'health',
        subCategories: ['sanitation', 'waste_management', 'public_health', 'disease_control']
      }
    ],
    contactEmail: 'health@city.gov',
    contactPhone: '123-456-7891'
  },
  {
    name: 'Water Supply Department',
    description: 'Manages water supply, treatment, and distribution',
    categories: [
      {
        name: 'utilities',
        subCategories: ['water_supply', 'water_quality', 'water_treatment', 'distribution']
      }
    ],
    contactEmail: 'water@city.gov',
    contactPhone: '123-456-7892'
  },
  {
    name: 'Municipal Corporation',
    description: 'General municipal services and administration',
    categories: [
      {
        name: 'administration',
        subCategories: ['licenses', 'permits', 'taxes', 'general_services']
      }
    ],
    contactEmail: 'municipal@city.gov',
    contactPhone: '123-456-7893'
  },
  {
    name: 'Traffic Police Department',
    description: 'Manages traffic, parking, and road safety',
    categories: [
      {
        name: 'public_safety',
        subCategories: ['traffic_management', 'parking', 'road_safety', 'violations']
      }
    ],
    contactEmail: 'traffic@city.gov',
    contactPhone: '123-456-7894'
  },
  {
    name: 'Electricity Department',
    description: 'Manages power supply and electrical infrastructure',
    categories: [
      {
        name: 'utilities',
        subCategories: ['power_supply', 'electrical_infrastructure', 'billing', 'maintenance']
      }
    ],
    contactEmail: 'electricity@city.gov',
    contactPhone: '123-456-7895'
  },

  {
    name: 'Fire Brigade Department',
    description: 'Manages fire safety, prevention, and emergency response',
    categories: [
      {
        name: 'emergency_services',
        subCategories: ['fire_safety', 'fire_prevention', 'emergency_response', 'rescue_operations']
      }
    ],
    contactEmail: 'firebrigade@city.gov',
    contactPhone: '123-456-7896'
  }
];

async function createDepartments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    // Clear existing departments
    await Department.deleteMany({});

    // Create new departments
    const createdDepartments = await Department.insertMany(departments);
    console.log('Departments created successfully:', createdDepartments);

    // Disconnect from MongoDB
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error creating departments:', error);
    process.exit(1);
  }
}

// Run the function
createDepartments(); 