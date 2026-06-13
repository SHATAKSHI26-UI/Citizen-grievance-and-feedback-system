const Department = require('../models/Department');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const { validationResult } = require('express-validator');
const classificationService = require('../services/classificationService');

// @desc    Get all active departments
// @route   GET /api/departments
// @access  Public
exports.getAllDepartments = async (req, res) => {
  try {
    const { active, includeStats = false } = req.query;
    
    let query = {};
    // If 'active' is not explicitly 'all' or 'false', default to fetching active departments
    if (active === undefined || active === 'true') {
      query.isActive = true;
    } else if (active === 'false') {
      query.isActive = false;
    }

    let departments = await Department.find(query)
      .populate('head', 'name email')
      .populate('parentDepartment', 'name')
      .sort({ name: 1 });

    // Include basic stats if requested
    if (includeStats === 'true') {
      for (let dept of departments) {
        const complaintCount = await Complaint.countDocuments({ 
          department: dept._id 
        });
        const pendingCount = await Complaint.countDocuments({ 
          department: dept._id, 
          status: { $in: ['open', 'in_progress'] }
        });
        
        dept = dept.toObject();
        dept.stats = {
          totalComplaints: complaintCount,
          pendingComplaints: pendingCount
        };
      }
    }

    res.json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching departments'
    });
  }
};

// @desc    Get department by ID
// @route   GET /api/departments/:id
// @access  Public
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('head', 'name email phone')
      .populate('staff', 'name email role')
      .populate('parentDepartment', 'name')
      .populate('subDepartments', 'name description');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Get basic statistics
    const totalComplaints = await Complaint.countDocuments({ 
      department: department._id 
    });
    const pendingComplaints = await Complaint.countDocuments({ 
      department: department._id, 
      status: { $in: ['open', 'in_progress'] }
    });
    const resolvedComplaints = await Complaint.countDocuments({ 
      department: department._id, 
      status: 'resolved' 
    });

    const departmentData = department.toObject();
    departmentData.statistics = {
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(2) : 0
    };

    res.json({
      success: true,
      data: departmentData
    });
  } catch (error) {
    console.error('Error fetching department:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department'
    });
  }
};

// @desc    Get departments by category
// @route   GET /api/departments/category/:category
// @access  Public
exports.getDepartmentsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    const departments = await Department.find({ 
      category: category,
      isActive: true 
    })
    .populate('head', 'name email')
    .sort({ name: 1 });

    res.json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    console.error('Error fetching departments by category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching departments'
    });
  }
};

// @desc    Search departments
// @route   GET /api/departments/search/:searchTerm
// @access  Public
exports.searchDepartments = async (req, res) => {
  try {
    const { searchTerm } = req.params;
    const regex = new RegExp(searchTerm, 'i');

    const departments = await Department.find({
      $and: [
        { isActive: true },
        {
          $or: [
            { name: regex },
            { description: regex },
            { keywords: { $in: [regex] } },
            { services: { $in: [regex] } }
          ]
        }
      ]
    })
    .populate('head', 'name email')
    .sort({ name: 1 });

    res.json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    console.error('Error searching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching departments'
    });
  }
};

// @desc    Create new department
// @route   POST /api/departments
// @access  Private (Admin only)
exports.createDepartment = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      name,
      description,
      category,
      head,
      parentDepartment,
      contactInfo,
      workingHours,
      services,
      keywords,
      responseTimeTarget
    } = req.body;

    // Check if department name already exists
    const existingDepartment = await Department.findOne({ name });
    if (existingDepartment) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists'
      });
    }

    // Validate head user exists and has appropriate role
    if (head) {
      const headUser = await User.findById(head);
      if (!headUser || !['admin', 'department_head'].includes(headUser.role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid department head user'
        });
      }
    }

    const department = await Department.create({
      name,
      description,
      category,
      head,
      parentDepartment,
      contactInfo,
      workingHours,
      services: services || [],
      keywords: keywords || [],
      responseTimeTarget: responseTimeTarget || 72,
      createdBy: req.user.id
    });

    await department.populate('head', 'name email');

    // Update parent department's subDepartments array
    if (parentDepartment) {
      await Department.findByIdAndUpdate(
        parentDepartment,
        { $push: { subDepartments: department._id } }
      );
    }

    res.status(201).json({
      success: true,
      data: department
    });
  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating department'
    });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private (Admin only)
exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const updateFields = { ...req.body };
    updateFields.updatedBy = req.user.id;
    updateFields.updatedAt = Date.now();

    // Validate head user if being updated
    if (updateFields.head) {
      const headUser = await User.findById(updateFields.head);
      if (!headUser || !['admin', 'department_head'].includes(headUser.role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid department head user'
        });
      }
    }

    const updatedDepartment = await Department.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('head', 'name email');

    res.json({
      success: true,
      data: updatedDepartment
    });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating department'
    });
  }
};

// @desc    Delete/deactivate department
// @route   DELETE /api/departments/:id
// @access  Private (Admin only)
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Check if department has active complaints
    const activeComplaints = await Complaint.countDocuments({
      department: department._id,
      status: { $in: ['open', 'in_progress'] }
    });

    if (activeComplaints > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department with ${activeComplaints} active complaints. Please resolve or reassign them first.`
      });
    }

    // Soft delete - mark as inactive instead of actual deletion
    department.isActive = false;
    department.deactivatedAt = Date.now();
    department.deactivatedBy = req.user.id;
    await department.save();

    res.json({
      success: true,
      message: 'Department deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting department'
    });
  }
};

// @desc    Get department officials
// @route   GET /api/departments/:id/officials
// @access  Private
exports.getDepartmentOfficials = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('head', 'name email role')
      .populate('staff', 'name email role');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: {
        head: department.head,
        staff: department.staff
      }
    });
  } catch (error) {
    console.error('Error fetching department officials:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department officials'
    });
  }
};

// @desc    Get department complaints
// @route   GET /api/departments/:id/complaints
// @access  Private
exports.getDepartmentComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ department: req.params.id })
      .populate('citizen', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    console.error('Error fetching department complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department complaints'
    });
  }
};

// @desc    Get department stats
// @route   GET /api/departments/:id/stats
// @access  Private
exports.getDepartmentStats = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const totalComplaints = await Complaint.countDocuments({ department: department._id });
    const pendingComplaints = await Complaint.countDocuments({ 
      department: department._id,
      status: { $in: ['open', 'in_progress'] }
    });
    const resolvedComplaints = await Complaint.countDocuments({
      department: department._id,
      status: 'resolved'
    });

    const stats = {
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(2) : 0,
      averageResolutionTime: 0 // TODO: Implement this calculation
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching department stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department stats'
    });
  }
};

// @desc    Update department status
// @route   PUT /api/departments/:id/status
// @access  Private (Admin only)
exports.updateDepartmentStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    department.isActive = isActive;
    if (!isActive) {
      department.deactivatedAt = Date.now();
      department.deactivatedBy = req.user.id;
    } else {
      department.deactivatedAt = undefined;
      department.deactivatedBy = undefined;
    }

    await department.save();

    res.json({
      success: true,
      message: `Department ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error updating department status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating department status'
    });
  }
};

// @desc    Assign official to department
// @route   POST /api/departments/:id/officials
// @access  Private (Admin only)
exports.assignOfficialToDepartment = async (req, res) => {
  try {
    const { officialId } = req.body;
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const official = await User.findById(officialId);
    if (!official || !['department_staff', 'department_head'].includes(official.role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid official user'
      });
    }

    if (department.staff.includes(officialId)) {
      return res.status(400).json({
        success: false,
        message: 'Official is already assigned to this department'
      });
    }

    department.staff.push(officialId);
    await department.save();

    res.json({
      success: true,
      message: 'Official assigned to department successfully'
    });
  } catch (error) {
    console.error('Error assigning official:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning official'
    });
  }
};

// @desc    Remove official from department
// @route   DELETE /api/departments/:id/officials/:officialId
// @access  Private (Admin only)
exports.removeOfficialFromDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const officialId = req.params.officialId;
    if (!department.staff.includes(officialId)) {
      return res.status(400).json({
        success: false,
        message: 'Official is not assigned to this department'
      });
    }

    department.staff = department.staff.filter(id => id.toString() !== officialId);
    await department.save();

    res.json({
      success: true,
      message: 'Official removed from department successfully'
    });
  } catch (error) {
    console.error('Error removing official:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing official'
    });
  }
};

// @desc    Assign department head
// @route   PUT /api/departments/:id/head
// @access  Private (Admin only)
exports.assignDepartmentHead = async (req, res) => {
  try {
    const { headId } = req.body;
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const head = await User.findById(headId);
    if (!head || head.role !== 'department_head') {
      return res.status(400).json({
        success: false,
        message: 'Invalid department head user'
      });
    }

    department.head = headId;
    await department.save();

    res.json({
      success: true,
      message: 'Department head assigned successfully'
    });
  } catch (error) {
    console.error('Error assigning department head:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning department head'
    });
  }
};

// @desc    Get department workload
// @route   GET /api/departments/:id/workload
// @access  Private
exports.getDepartmentWorkload = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const workload = await Complaint.aggregate([
      { $match: { department: department._id } },
      { $group: {
        _id: '$assignedTo',
        totalComplaints: { $sum: 1 },
        pendingComplaints: {
          $sum: {
            $cond: [{ $in: ['$status', ['open', 'in_progress']] }, 1, 0]
          }
        }
      }},
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'official'
      }},
      { $unwind: '$official' }
    ]);

    res.json({
      success: true,
      data: workload
    });
  } catch (error) {
    console.error('Error fetching department workload:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department workload'
    });
  }
};

// @desc    Update department settings
// @route   PUT /api/departments/:id/settings
// @access  Private
exports.updateDepartmentSettings = async (req, res) => {
  try {
    const { responseTimeTarget, workingHours, autoAssignEnabled } = req.body;
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    department.responseTimeTarget = responseTimeTarget;
    department.workingHours = workingHours;
    department.autoAssignEnabled = autoAssignEnabled;
    await department.save();

    res.json({
      success: true,
      message: 'Department settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating department settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating department settings'
    });
  }
};

// @desc    Auto-assign complaint
// @route   POST /api/departments/auto-assign
// @access  Private
exports.autoAssignComplaint = async (req, res) => {
  try {
    const { complaintId } = req.body;
    const complaint = await Complaint.findById(complaintId);
    
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Use classification service to determine appropriate department
    const suggestedDepartment = await classificationService.classifyComplaint(complaint);
    
    if (!suggestedDepartment) {
      return res.status(400).json({
        success: false,
        message: 'Could not determine appropriate department'
      });
    }

    complaint.department = suggestedDepartment._id;
    await complaint.save();

    res.json({
      success: true,
      message: 'Complaint auto-assigned successfully',
      data: {
        department: suggestedDepartment.name
      }
    });
  } catch (error) {
    console.error('Error auto-assigning complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while auto-assigning complaint'
    });
  }
};

// @desc    Reassign complaint
// @route   PUT /api/departments/:id/complaints/:complaintId/reassign
// @access  Private
exports.reassignComplaint = async (req, res) => {
  try {
    const { newDepartmentId } = req.body;
    const complaint = await Complaint.findById(req.params.complaintId);
    
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const newDepartment = await Department.findById(newDepartmentId);
    if (!newDepartment) {
      return res.status(404).json({
        success: false,
        message: 'New department not found'
      });
    }

    complaint.department = newDepartmentId;
    complaint.status = 'open';
    complaint.reassignedAt = Date.now();
    complaint.reassignedBy = req.user.id;
    await complaint.save();

    res.json({
      success: true,
      message: 'Complaint reassigned successfully'
    });
  } catch (error) {
    console.error('Error reassigning complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while reassigning complaint'
    });
  }
};

// @desc    Get department performance
// @route   GET /api/departments/:id/performance
// @access  Private
exports.getDepartmentPerformance = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const performance = await Complaint.aggregate([
      { $match: { department: department._id } },
      { $group: {
        _id: null,
        totalComplaints: { $sum: 1 },
        resolvedComplaints: {
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
        },
        averageResolutionTime: { $avg: '$resolutionTime' },
        averageResponseTime: { $avg: '$responseTime' }
      }}
    ]);

    res.json({
      success: true,
      data: performance[0] || {
        totalComplaints: 0,
        resolvedComplaints: 0,
        averageResolutionTime: 0,
        averageResponseTime: 0
      }
    });
  } catch (error) {
    console.error('Error fetching department performance:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department performance'
    });
  }
};

// @desc    Get relevant departments
// @route   GET /api/departments/relevant/:complaintType
// @access  Public
exports.getRelevantDepartments = async (req, res) => {
  try {
    const { complaintType } = req.params;
    const departments = await Department.find({
      isActive: true,
      $or: [
        { category: complaintType },
        { services: complaintType },
        { keywords: complaintType }
      ]
    }).select('name description category');

    res.json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    console.error('Error fetching relevant departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching relevant departments'
    });
  }
};

// @desc    Get department contact
// @route   GET /api/departments/:id/contact
// @access  Public
exports.getDepartmentContact = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .select('name contactInfo workingHours')
      .populate('head', 'name email phone');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: {
        name: department.name,
        contactInfo: department.contactInfo,
        workingHours: department.workingHours,
        head: department.head
      }
    });
  } catch (error) {
    console.error('Error fetching department contact:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department contact'
    });
  }
};

// @desc    Get department hours
// @route   GET /api/departments/:id/hours
// @access  Public
exports.getDepartmentHours = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .select('name workingHours');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: {
        name: department.name,
        workingHours: department.workingHours
      }
    });
  } catch (error) {
    console.error('Error fetching department hours:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department hours'
    });
  }
};

// @desc    Bulk create departments
// @route   POST /api/departments/bulk/create
// @access  Private (Admin only)
exports.bulkCreateDepartments = async (req, res) => {
  try {
    const { departments } = req.body;
    
    if (!Array.isArray(departments) || departments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid departments data'
      });
    }

    const createdDepartments = await Department.insertMany(
      departments.map(dept => ({
        ...dept,
        createdBy: req.user.id
      }))
    );

    res.json({
      success: true,
      count: createdDepartments.length,
      data: createdDepartments
    });
  } catch (error) {
    console.error('Error bulk creating departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while bulk creating departments'
    });
  }
};

// @desc    Bulk update departments
// @route   PUT /api/departments/bulk/update
// @access  Private (Admin only)
exports.bulkUpdateDepartments = async (req, res) => {
  try {
    const { departments } = req.body;
    
    if (!Array.isArray(departments) || departments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid departments data'
      });
    }

    const updatePromises = departments.map(dept => 
      Department.findByIdAndUpdate(
        dept._id,
        { ...dept, updatedBy: req.user.id },
        { new: true }
      )
    );

    const updatedDepartments = await Promise.all(updatePromises);

    res.json({
      success: true,
      count: updatedDepartments.length,
      data: updatedDepartments
    });
  } catch (error) {
    console.error('Error bulk updating departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while bulk updating departments'
    });
  }
};

// @desc    Export departments as CSV
// @route   GET /api/departments/export/csv
// @access  Private (Admin only)
exports.exportDepartmentsCSV = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate('head', 'name email')
      .populate('parentDepartment', 'name');

    const csvData = departments.map(dept => ({
      name: dept.name,
      description: dept.description,
      category: dept.category,
      head: dept.head ? dept.head.name : 'Not assigned',
      parentDepartment: dept.parentDepartment ? dept.parentDepartment.name : 'None',
      isActive: dept.isActive,
      createdAt: dept.createdAt
    }));

    // TODO: Implement CSV generation and download
    res.json({
      success: true,
      message: 'CSV export functionality to be implemented',
      data: csvData
    });
  } catch (error) {
    console.error('Error exporting departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting departments'
    });
  }
};

// @desc    Get parent department
// @route   GET /api/departments/:id/parent
// @access  Public
exports.getParentDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('parentDepartment', 'name description');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: department.parentDepartment
    });
  } catch (error) {
    console.error('Error fetching parent department:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching parent department'
    });
  }
};

// @desc    Get child departments
// @route   GET /api/departments/:id/children
// @access  Public
exports.getChildDepartments = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const childDepartments = await Department.find({
      parentDepartment: department._id,
      isActive: true
    }).select('name description');

    res.json({
      success: true,
      count: childDepartments.length,
      data: childDepartments
    });
  } catch (error) {
    console.error('Error fetching child departments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching child departments'
    });
  }
};

// @desc    Get department hierarchy
// @route   GET /api/departments/hierarchy/tree
// @access  Public
exports.getDepartmentHierarchy = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('parentDepartment', 'name')
      .select('name parentDepartment');

    const buildTree = (departments, parentId = null) => {
      return departments
        .filter(dept => {
          if (parentId === null) {
            return !dept.parentDepartment;
          }
          return dept.parentDepartment && dept.parentDepartment._id.toString() === parentId.toString();
        })
        .map(dept => ({
          id: dept._id,
          name: dept.name,
          children: buildTree(departments, dept._id)
        }));
    };

    const hierarchy = buildTree(departments);

    res.json({
      success: true,
      data: hierarchy
    });
  } catch (error) {
    console.error('Error fetching department hierarchy:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching department hierarchy'
    });
  }
};

// @desc    Get list of valid complaint categories
// @route   GET /api/departments/categories
// @access  Public
exports.getComplaintCategories = async (req, res) => {
  try {
    // Get the enum values directly from the Complaint model schema
    const categories = Complaint.schema.path('category').enumValues;

    res.json(categories);
  } catch (error) {
    console.error('Error fetching complaint categories:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching complaint categories'
    });
  }
};