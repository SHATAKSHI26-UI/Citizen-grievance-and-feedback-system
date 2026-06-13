const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const authController = require('../controllers/authController');
const complaintController = require('../controllers/complaintController');

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', protect, authController.getCurrentUser);

// Complaint routes
router.post('/complaints', protect, complaintController.createComplaint);
router.get('/complaints', protect, complaintController.getComplaints);
router.get('/complaints/:id', protect, complaintController.getComplaintById);
router.put('/complaints/:id/status', protect, complaintController.updateComplaintStatus);
router.post('/complaints/:id/comments', protect, complaintController.addComment);

// Admin routes
router.get('/admin/stats', protect, authorize('admin'), complaintController.getComplaintStats);

module.exports = router; 