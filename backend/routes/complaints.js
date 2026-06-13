// complaints.js - Complaint management routes
const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const User = require('../models/User');
const aiService = require('../services/aiService');

// @route   POST api/complaints
// @desc    Create a new complaint
// @access  Private (citizens only)
router.post('/', [
  protect,
  roleCheck('citizen'),
  [
    check('title', 'Title is required').not().isEmpty(),
    check('description', 'Description is required').not().isEmpty(),
    // Validation for location as a string only
    check('location', 'Location is required').not().isEmpty().isString(),
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { title, description, location, department: userDepartmentId } = req.body;

    let complaintData = {
      title,
      description,
      location,
      citizen: req.user.id,
      status: 'pending'
    };

    let assignedDepartment;

    // 1. Prioritize user-selected department
    if (userDepartmentId) {
      assignedDepartment = await Department.findById(userDepartmentId);
    }

    // 2. If no department is selected by the user, use AI suggestion as a fallback
    if (!assignedDepartment) {
      console.log('No user department selected, using AI suggestion...');
      const aiResult = await aiService.processComplaint({ title, description });
      complaintData.aiClassification = aiResult.aiClassification;
      complaintData.priority = aiResult.priority || 'medium';

      if (aiResult.aiClassification && aiResult.aiClassification.department) {
        // Find department by name, as AI returns a name string
        assignedDepartment = await Department.findOne({ 
          name: { $regex: new RegExp(aiResult.aiClassification.department, 'i') }
        });
        console.log(`AI suggested department: "${aiResult.aiClassification.department}", Found: ${assignedDepartment ? assignedDepartment.name : 'None'}`);
      }
    }

    // 3. Assign department if found, otherwise it remains unassigned (or handle default)
    if (assignedDepartment) {
      complaintData.department = assignedDepartment._id;
      complaintData.status = 'assigned';
      
      // Add status update
      complaintData.statusUpdates = [{
        status: 'assigned',
        comment: `Automatically assigned to ${assignedDepartment.name} department`,
        timestamp: Date.now()
      }];
      
      // Calculate target resolution date based on SLA
      const targetDate = new Date();
      targetDate.setHours(targetDate.getHours() + (assignedDepartment.slaTimeframe || 24)); // Default SLA: 24 hours
      complaintData.targetResolutionDate = targetDate;
    } else {
        // Fallback to a default department if none is found
        const defaultDepartment = await Department.findOne({ name: 'Municipal Corporation' });
        if (defaultDepartment) {
            complaintData.department = defaultDepartment._id;
            complaintData.status = 'assigned';
            complaintData.statusUpdates = [{
                status: 'assigned',
                comment: `Assigned to default department: Municipal Corporation`,
                timestamp: Date.now()
            }];
        }
        console.warn('Complaint could not be assigned to a specific department and no default was found.');
    }

    const complaint = new Complaint(complaintData);
    await complaint.save();

    // Populate the department field for the response
    await complaint.populate('department', 'name');

    res.status(201).json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints
// @desc    Get all complaints (with filtering)
// @access  Private (different views for citizens vs officials)
router.get('/', protect, async (req, res) => {
  try {
    const { status, department, priority, near } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build query object
    const query = {};
    
    // Filter by status
    if (status) query.status = status;
    
    
    // Filter by department
    if (department) query.department = department;
    
    // Filter by priority
    if (priority) query.priority = priority;
    
    // If user is a citizen, only show their complaints
    if (req.user.role === 'citizen') {
      query.citizen = req.user.id;
    }
    
    // If user is an official, show complaints assigned to their department
    if (req.user.role === 'official') {
      const user = await User.findById(req.user.id);
      query.department = user.department;
    }
    
    // If 'near' parameter is provided (format: lat,lng,radius in km)
    if (near) {
      const [lat, lng, radius = 5] = near.split(',').map(Number);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        query.location = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [lng, lat]  // GeoJSON format: [longitude, latitude]
            },
            $maxDistance: radius * 1000  // Convert km to meters
          }
        };
      }
    }
    
    // Execute query with pagination
    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficial', 'name')
      .sort({ dateCreated: -1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count for pagination
    const total = await Complaint.countDocuments(query);
    
    res.json({
      complaints,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints/:id
// @desc    Get complaint by ID
// @access  Private (citizen who created it or officials)
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizen', 'name email')
      .populate('department', 'name contactEmail contactPhone')
      .populate('assignedOfficial', 'name email')
      .populate('statusUpdates.updatedBy', 'name role');
    
    if (!complaint) {
      return res.status(404).json({ msg: 'Complaint not found' });
    }
    
    // Check if user has permission to view this complaint
    if (
      req.user.role === 'citizen' && 
      complaint.citizen._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ msg: 'Not authorized to view this complaint' });
    }
    
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Complaint not found' });
    }
    
    res.status(500).send('Server error');
  }
});

// @route   PUT api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (officials only)
router.put('/:id/status', [
  protect,
  roleCheck(['official', 'admin']),
  [
    check('status', 'Status is required').isIn(['pending', 'assigned', 'in-progress', 'resolved', 'rejected']),
    check('comment', 'Comment is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { status, comment } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ msg: 'Complaint not found' });
    }
    
    // Update complaint status
    complaint.status = status;
    
    // Add status update to history
    if (!complaint.statusUpdates) {
      complaint.statusUpdates = [];
    }
    complaint.statusUpdates.push({
      status,
      comment,
      updatedBy: req.user.id,
      timestamp: Date.now()
    });
    
    // If status is resolved, set resolution date
    if (status === 'resolved') {
      complaint.resolutionDate = Date.now();
    }
    
    await complaint.save();
    
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/complaints/:id/feedback
// @desc    Submit feedback for a resolved complaint
// @access  Private (citizen who created the complaint)
router.post('/:id/feedback', [
  protect,
  roleCheck('citizen'),
  [
    check('rating', 'Rating is required').isInt({ min: 1, max: 5 }),
    check('comment', 'Comment is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { rating, comment } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ msg: 'Complaint not found' });
    }
    
    // Check if user is the citizen who created the complaint
    if (complaint.citizen.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to provide feedback for this complaint' });
    }
    
    // Check if complaint is resolved
    if (complaint.status !== 'resolved') {
      return res.status(400).json({ msg: 'Can only provide feedback for resolved complaints' });
    }
    
    // Add feedback
    complaint.feedback = {
      rating,
      comment,
      submittedAt: Date.now()
    };
    
    await complaint.save();
    
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints/department/:departmentId
// @desc    Get complaints for a specific department
// @access  Private (department officials)
router.get('/department/:departmentId', protect, roleCheck(['official', 'admin']), async (req, res) => {
  try {
    const { departmentId } = req.params;
    const { status, category, priority, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = {
      $or: [
        { department: departmentId },
        { assignedTo: departmentId }
      ]
    };

    // Add filters if provided
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: complaints,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching department complaints:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching department complaints' 
    });
  }
});

module.exports = router;