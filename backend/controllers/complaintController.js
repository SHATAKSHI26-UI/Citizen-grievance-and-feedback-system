const Complaint = require('../models/Complaint');
const { classifyComplaint } = require('../services/aiService');
const Department = require('../models/Department');

// Helper function to transform complaint data
const transformComplaintData = (complaint) => {
  const complaintObj = complaint.toObject();
  return {
    ...complaintObj,
    // Keep both department and assignedTo for proper routing
    department: complaintObj.department

  };
};

// Create a new complaint
exports.createComplaint = async (req, res) => {
  try {
    const { title, description, department, priority, location} = req.body;

    // Get AI classification with error handling
    let aiClassification = { department: department, priority: priority || 'medium' };

    try {
      aiClassification = await classifyComplaint(title, description);
      console.log('AI Classification result:', aiClassification);
    } catch (error) {
      console.warn('AI classification unavailable:', error.message);
    }

    // Determine which department to use
    let departmentToUse = department;
    if (!departmentToUse && aiClassification.department) {
      departmentToUse = aiClassification.department;
      console.log('Using AI-suggested department:', departmentToUse);
    }

    // Find the department by name if department is provided as a string
    let departmentId = departmentToUse;
    if (typeof departmentToUse === 'string') {
      // Case-insensitive search for department
      const dept = await Department.findOne({ 
        name: { $regex: new RegExp(`^${departmentToUse}$`, 'i') }
      });
      
      if (!dept) {
        console.error('Department not found:', departmentToUse);
        // Try to find by partial match
        const partialDept = await Department.findOne({ 
          name: { $regex: new RegExp(departmentToUse, 'i') }
        });
        
        if (partialDept) {
          departmentId = partialDept._id;
          console.log('Found department by partial match:', partialDept.name, 'ID:', departmentId);
        } else {
          return res.status(400).json({ 
            message: 'Invalid department specified',
            details: `Department "${departmentToUse}" not found in the system`
          });
        }
      } else {
        departmentId = dept._id;
        console.log('Found department:', dept.name, 'ID:', departmentId);
      }
    }

    const complaint = new Complaint({
      title,
      description,
      department: department || aiClassification.suggestedDepartment,
      location,
      priority: priority || aiClassification.priority,
      citizen: req.user.id,
      assignedTo: departmentId,
      
      status: 'pengding-review',  // Default status
      statusUpdates: [{
        status: 'assigned',
        comment: `Complaint assigned to department`,
        timestamp: Date.now()
      }]
    });

    await complaint.save();
    
    // Populate and transform
    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('department', 'name')
      .populate('citizen', 'name email')
      .populate('assignedOfficial', 'name');
    
    console.log('Created complaint:', populatedComplaint);
    res.status(201).json(transformComplaintData(populatedComplaint));
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ message: 'Error creating complaint' });
  }
};

// Get all complaints (with filters)
exports.getComplaints = async (req, res) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficial', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const transformedComplaints = complaints.map(complaint => transformComplaintData(complaint));

    res.json({
      complaints: transformedComplaints,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ message: 'Error fetching complaints' });
  }
};

// Get complaint by ID
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficial', 'name')
      .populate('comments.user', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json(transformComplaintData(complaint));
  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(500).json({ message: 'Error fetching complaint' });
  }
};

// Update complaint status
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (status) complaint.status = status;
    if (assignedTo) complaint.assignedTo = assignedTo;

    await complaint.save();
    
    // Fetch updated complaint with populated fields
    const updatedComplaint = await Complaint.findById(complaint._id)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficial', 'name')
      .populate('comments.user', 'name email');

    res.json(transformComplaintData(updatedComplaint));
  } catch (error) {
    console.error('Error updating complaint:', error);
    res.status(500).json({ message: 'Error updating complaint' });
  }
};

// Add comment to complaint
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.comments.push({
      text,
      user: req.user.id,
    });

    await complaint.save();
    
    // Fetch updated complaint with populated fields
    const updatedComplaint = await Complaint.findById(complaint._id)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficial', 'name')
      .populate('comments.user', 'name email');

    res.json(transformComplaintData(updatedComplaint));
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Error adding comment' });
  }
};

// Get complaint statistics
exports.getComplaintStats = async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryStats = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      statusStats: stats,
      categoryStats,
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
};
