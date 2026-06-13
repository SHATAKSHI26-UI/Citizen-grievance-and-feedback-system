const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');

// All routes in this file are protected and require citizen role
router.use(protect);
router.use(authorize('citizen'));

// Get all complaints for the logged-in citizen
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find({ citizen: req.user.id })
      .populate('department', 'name')
      .sort('-createdAt');
    res.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ errors: [{ msg: 'Error fetching complaints' }] });
  }
});

// Create a new complaint
router.post('/complaints', async (req, res) => {
  try {
    // Find the department by name
    const department = await Department.findOne({ name: req.body.department });
    if (!department) {
      return res.status(400).json({ errors: [{ msg: 'Invalid department' }] });
    }

    const complaint = new Complaint({
      ...req.body,
      citizen: req.user.id,
      department: department._id
    });

    await complaint.save();
    
    // Populate department name before sending response
    await complaint.populate('department', 'name');
    
    res.status(201).json(complaint);
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ errors: [{ msg: 'Error creating complaint' }] });
  }
});

// Update a complaint (only if it's in draft status)
router.put('/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      citizen: req.user.id,
      status: 'draft'
    });

    if (!complaint) {
      return res.status(404).json({ errors: [{ msg: 'Complaint not found or cannot be updated' }] });
    }

    // If department is being updated, find the new department
    if (req.body.department) {
      const department = await Department.findOne({ name: req.body.department });
      if (!department) {
        return res.status(400).json({ errors: [{ msg: 'Invalid department' }] });
      }
      req.body.department = department._id;
    }

    Object.assign(complaint, req.body);
    await complaint.save();
    
    // Populate department name before sending response
    await complaint.populate('department', 'name');
    
    res.json(complaint);
  } catch (error) {
    console.error('Error updating complaint:', error);
    res.status(500).json({ errors: [{ msg: 'Error updating complaint' }] });
  }
});

// Delete a complaint (only if it's in draft status)
router.delete('/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findOneAndDelete({
      _id: req.params.id,
      citizen: req.user.id,
      status: 'draft'
    });

    if (!complaint) {
      return res.status(404).json({ errors: [{ msg: 'Complaint not found or cannot be deleted' }] });
    }

    res.json({ msg: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Error deleting complaint:', error);
    res.status(500).json({ errors: [{ msg: 'Error deleting complaint' }] });
  }
});

module.exports = router; 