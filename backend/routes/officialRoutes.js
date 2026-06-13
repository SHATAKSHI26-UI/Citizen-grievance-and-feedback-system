const express = require('express');
const router = express.Router();
const { protect, authorize, checkPermission } = require('../middleware/auth');
const Complaint = require('../models/Complaint');

// All routes in this file are protected and require official role
router.use(protect);
router.use(authorize('official'));

// Get all complaints assigned to the official's department
router.get('/complaints', checkPermission('view_complaints'), async (req, res) => {
  try {
    const complaints = await Complaint.find({ department: req.user.department })
      .populate('citizen', 'name email')
      .sort('-createdAt');
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error fetching complaints' }] });
  }
});

// Update complaint status and add response
router.put('/complaints/:id', checkPermission('update_complaints'), async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      department: req.user.department
    });

    if (!complaint) {
      return res.status(404).json({ errors: [{ msg: 'Complaint not found' }] });
    }

    // Add official's response
    complaint.responses.push({
      official: req.user.id,
      message: req.body.message,
      status: req.body.status
    });

    // Update complaint status
    complaint.status = req.body.status;
    await complaint.save();

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error updating complaint' }] });
  }
});

// Get department statistics
router.get('/statistics', checkPermission('view_analytics'), async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      { $match: { department: req.user.department } },
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error fetching statistics' }] });
  }
});

module.exports = router; 