const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Public routes - accessible to all users (including citizens)

/**
 * @route   GET /api/departments
 * @desc    Get all active departments (for dropdown/selection purposes)
 * @access  Public
 */
router.get('/', departmentController.getAllDepartments);


/**
 * @route   GET /api/departments/:id
 * @desc    Get department details by ID
 * @access  Public
 */
router.get('/:id', departmentController.getDepartmentById);

/**
 * @route   GET /api/departments/category/:category
 * @desc    Get departments by category (e.g., 'infrastructure', 'health', 'education')
 * @access  Public
 */
router.get('/category/:category', departmentController.getDepartmentsByCategory);

/**
 * @route   GET /api/departments/search/:searchTerm
 * @desc    Search departments by name or keywords
 * @access  Public
 */
router.get('/search/:searchTerm', departmentController.searchDepartments);

// Protected routes - require authentication

/**
 * @route   GET /api/departments/:id/officials
 * @desc    Get officials/staff of a specific department
 * @access  Private (authenticated users only)
 */
router.get('/:id/officials', protect, departmentController.getDepartmentOfficials);

/**
 * @route   GET /api/departments/:id/complaints
 * @desc    Get complaints assigned to a specific department
 * @access  Private (department officials and admins only)
 */
router.get('/:id/complaints', protect, roleCheck(['admin', 'department_head', 'department_staff']), departmentController.getDepartmentComplaints);

/**
 * @route   GET /api/departments/:id/stats
 * @desc    Get department statistics (complaint counts, resolution rates, etc.)
 * @access  Private (officials and admins only)
 */
router.get('/:id/stats', protect, roleCheck(['admin', 'department_head', 'department_staff']), departmentController.getDepartmentStats);

// Admin-only routes - require admin privileges

/**
 * @route   POST /api/departments
 * @desc    Create a new department
 * @access  Private (admin only)
 */
router.post('/', protect, roleCheck(['admin']), departmentController.createDepartment);

/**
 * @route   PUT /api/departments/:id
 * @desc    Update department information
 * @access  Private (admin only)
 */
router.put('/:id', protect, roleCheck(['admin']), departmentController.updateDepartment);

/**
 * @route   DELETE /api/departments/:id
 * @desc    Delete/deactivate a department
 * @access  Private (admin only)
 */
router.delete('/:id', protect, roleCheck(['admin']), departmentController.deleteDepartment);

/**
 * @route   PUT /api/departments/:id/status
 * @desc    Update department status (active/inactive)
 * @access  Private (admin only)
 */
router.put('/:id/status', protect, roleCheck(['admin']), departmentController.updateDepartmentStatus);

/**
 * @route   POST /api/departments/:id/officials
 * @desc    Assign an official to a department
 * @access  Private (admin only)
 */
router.post('/:id/officials', protect, roleCheck(['admin']), departmentController.assignOfficialToDepartment);

/**
 * @route   DELETE /api/departments/:id/officials/:officialId
 * @desc    Remove an official from a department
 * @access  Private (admin only)
 */
router.delete('/:id/officials/:officialId', protect, roleCheck(['admin']), departmentController.removeOfficialFromDepartment);

// Department head specific routes

/**
 * @route   PUT /api/departments/:id/head
 * @desc    Assign/change department head
 * @access  Private (admin only)
 */
router.put('/:id/head', protect, roleCheck(['admin']), departmentController.assignDepartmentHead);

/**
 * @route   GET /api/departments/:id/workload
 * @desc    Get department workload analysis
 * @access  Private (department heads and admins only)
 */
router.get('/:id/workload', protect, roleCheck(['admin', 'department_head']), departmentController.getDepartmentWorkload);

/**
 * @route   PUT /api/departments/:id/settings
 * @desc    Update department-specific settings (response time targets, etc.)
 * @access  Private (department heads and admins only)
 */
router.put('/:id/settings', protect, roleCheck(['admin', 'department_head']), departmentController.updateDepartmentSettings);

// Complaint routing and assignment routes

/**
 * @route   POST /api/departments/auto-assign
 * @desc    Auto-assign complaint to appropriate department using AI classification
 * @access  Private (system internal use, admins)
 */
router.post('/auto-assign', protect, roleCheck(['admin', 'system']), departmentController.autoAssignComplaint);

/**
 * @route   PUT /api/departments/:id/complaints/:complaintId/reassign
 * @desc    Reassign complaint to different department
 * @access  Private (department heads and admins only)
 */
router.put('/:id/complaints/:complaintId/reassign', protect, roleCheck(['admin', 'department_head']), departmentController.reassignComplaint);

/**
 * @route   GET /api/departments/:id/performance
 * @desc    Get department performance metrics
 * @access  Private (department heads and admins only)
 */
router.get('/:id/performance', protect, roleCheck(['admin', 'department_head']), departmentController.getDepartmentPerformance);

// Special routes for citizen interface

/**
 * @route   GET /api/departments/relevant/:complaintType
 * @desc    Get relevant departments for a specific complaint type
 * @access  Public (for citizen complaint form)
 */
router.get('/relevant/:complaintType', departmentController.getRelevantDepartments);

/**
 * @route   GET /api/departments/categories
 * @desc    Get list of valid complaint categories
 * @access  Public
 */
router.get('/categories', departmentController.getComplaintCategories);

/**
 * @route   GET /api/departments/:id/contact
 * @desc    Get department contact information
 * @access  Public
 */
router.get('/:id/contact', departmentController.getDepartmentContact);

/**
 * @route   GET /api/departments/:id/hours
 * @desc    Get department working hours and availability
 * @access  Public
 */
router.get('/:id/hours', departmentController.getDepartmentHours);

// Bulk operations (admin only)

/**
 * @route   POST /api/departments/bulk/create
 * @desc    Create multiple departments at once
 * @access  Private (admin only)
 */
router.post('/bulk/create', protect, roleCheck(['admin']), departmentController.bulkCreateDepartments);

/**
 * @route   PUT /api/departments/bulk/update
 * @desc    Update multiple departments at once
 * @access  Private (admin only)
 */
router.put('/bulk/update', protect, roleCheck(['admin']), departmentController.bulkUpdateDepartments);

/**
 * @route   GET /api/departments/export/csv
 * @desc    Export departments data as CSV
 * @access  Private (admin only)
 */
router.get('/export/csv', protect, roleCheck(['admin']), departmentController.exportDepartmentsCSV);

// Department hierarchy routes

/**
 * @route   GET /api/departments/:id/parent
 * @desc    Get parent department
 * @access  Public
 */
router.get('/:id/parent', departmentController.getParentDepartment);

/**
 * @route   GET /api/departments/:id/children
 * @desc    Get child departments
 * @access  Public
 */
router.get('/:id/children', departmentController.getChildDepartments);

/**
 * @route   GET /api/departments/hierarchy/tree
 * @desc    Get complete department hierarchy tree
 * @access  Public
 */
router.get('/hierarchy/tree', departmentController.getDepartmentHierarchy);

module.exports = router;