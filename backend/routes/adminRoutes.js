const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');

// All routes in this file are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// User Management
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error fetching users' }] });
  }
});

router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error creating user' }] });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ errors: [{ msg: 'User not found' }] });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error updating user' }] });
  }
});

// Department Management
router.get('/departments', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error fetching departments' }] });
  }
});

router.post('/departments', async (req, res) => {
  try {
    const department = new Department(req.body);
    await department.save();
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error creating department' }] });
  }
});

// System Statistics
router.get('/statistics', async (req, res) => {
  try {
    const [userStats, complaintStats, departmentStats] = await Promise.all([
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Department.aggregate([
        { $lookup: {
          from: 'complaints',
          localField: '_id',
          foreignField: 'department',
          as: 'complaints'
        }},
        { $project: {
          name: 1,
          complaintCount: { $size: '$complaints' }
        }}
      ])
    ]);

    res.json({
      users: userStats,
      complaints: complaintStats,
      departments: departmentStats
    });
  } catch (error) {
    res.status(500).json({ errors: [{ msg: 'Error fetching statistics' }] });
  }
});

module.exports = router; 