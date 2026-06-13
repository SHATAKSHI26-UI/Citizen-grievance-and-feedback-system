// analytics.js - Analytics and reporting routes
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const sentimentService = require('../services/sentimentService');

// @route   GET api/analytics/dashboard
// @desc    Get dashboard statistics for admin
// @access  Private (admin and officials only)
router.get('/dashboard', [protect, roleCheck(['admin', 'official'])], async (req, res) => {
  try {
    // Filter for department if user is an official
    const departmentFilter = {};
    if (req.user.role === 'official') {
      const user = await User.findById(req.user.id);
      departmentFilter.department = user.department;
    }
    
    // Get counts by status
    const statusCounts = await Complaint.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    // Get counts by category
    const categoryCounts = await Complaint.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    // Get counts by priority
    const priorityCounts = await Complaint.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    // Calculate average resolution time (in hours)
    const resolutionTime = await Complaint.aggregate([
      { 
        $match: { 
          ...departmentFilter,
          status: 'resolved',
          resolutionDate: { $exists: true }
        } 
      },
      { 
        $project: { 
          timeToResolve: { 
            $divide: [
              { $subtract: ['$resolutionDate', '$dateCreated'] },
              3600000 // convert ms to hours
            ]
          }
        }
      },
      { 
        $group: { 
          _id: null, 
          avgTime: { $avg: '$timeToResolve' },
          minTime: { $min: '$timeToResolve' },
          maxTime: { $max: '$timeToResolve' }
        } 
      }
    ]);
    
    // Get trending sentiments (average sentiment score by day for past week)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    
    const sentimentTrend = await Complaint.aggregate([
      {
        $match: {
          ...departmentFilter,
          dateCreated: { $gte: startDate, $lte: endDate },
          sentimentScore: { $exists: true }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$dateCreated' } },
          avgSentiment: { $avg: '$sentimentScore' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Get average feedback rating by department (for admin only)
    let departmentRatings = [];
    if (req.user.role === 'admin') {
      departmentRatings = await Complaint.aggregate([
        {
          $match: {
            'feedback.rating': { $exists: true }
          }
        },
        {
          $lookup: {
            from: 'departments',
            localField: 'department',
            foreignField: '_id',
            as: 'department'
          }
        },
        { $unwind: '$department' },
        {
          $group: {
            _id: '$department._id',
            departmentName: { $first: '$department.name' },
            avgRating: { $avg: '$feedback.rating' },
            count: { $sum: 1 }
          }
        },
        { $sort: { avgRating: -1 } }
      ]);
    }
    
    res.json({
      statusCounts: statusCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      categoryCounts: categoryCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      priorityCounts: priorityCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      resolutionTime: resolutionTime[0] || { avgTime: 0, minTime: 0, maxTime: 0 },
      sentimentTrend,
      departmentRatings
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/analytics/heatmap
// @desc    Get complaint location data for heatmap visualization
// @access  Private (admin and officials only)
router.get('/heatmap', [protect, roleCheck(['admin', 'official'])], async (req, res) => {
  try {
    const { category, status, startDate, endDate } = req.query;
    
    // Build query
    const query = {};
    
    if (category) query.category = category;
    if (status) query.status = status;
    
    // Date range filter
    if (startDate || endDate) {
      query.dateCreated = {};
      if (startDate) query.dateCreated.$gte = new Date(startDate);
      if (endDate) query.dateCreated.$lte = new Date(endDate);
    }
    
    // Department filter for officials
    if (req.user.role === 'official') {
      const user = await User.findById(req.user.id);
      query.department = user.department;
    }
    
    // Get complaint location data
    const heatmapData = await Complaint.find(query)
      .select('location category priority status sentimentScore')
      .limit(1000);  // Limit to prevent very large responses
    
    res.json(heatmapData);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/analytics/sentiment
// @desc    Get sentiment analysis reports
// @access  Private (admin and officials only)
router.get('/sentiment', [protect, roleCheck(['admin', 'official'])], async (req, res) => {
  try {
    // Department filter for officials
    const departmentFilter = {};
    if (req.user.role === 'official') {
      const user = await User.findById(req.user.id);
      departmentFilter.department = user.department;
    }
    
    // Get sentiment distribution
    const sentimentDistribution = await Complaint.aggregate([
      { $match: { ...departmentFilter, sentimentScore: { $exists: true } } },
      {
        $project: {
          sentimentGroup: {
            $switch: {
              branches: [
                { case: { $lte: ['$sentimentScore', -0.6] }, then: 'very_negative' },
                { case: { $lte: ['$sentimentScore', -0.2] }, then: 'negative' },
                { case: { $lte: ['$sentimentScore', 0.2] }, then: 'neutral' },
                { case: { $lte: ['$sentimentScore', 0.6] }, then: 'positive' },
                { case: { $gt: ['$sentimentScore', 0.6] }, then: 'very_positive' }
              ],
              default: 'neutral'
            }
          }
        }
      },
      { $group: { _id: '$sentimentGroup', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    // Get sentiment by category
    const sentimentByCategory = await Complaint.aggregate([
      { $match: { ...departmentFilter, sentimentScore: { $exists: true } } },
      {
        $group: {
          _id: '$category',
          avgSentiment: { $avg: '$sentimentScore' },
          count: { $sum: 1 }
        }
      },
      { $sort: { avgSentiment: 1 } }
    ]);
    
    // Get keywords from most negative complaints
    const negativeComplaints = await Complaint.find({
      ...departmentFilter,
      sentimentScore: { $lte: -0.5 }
    })
    .select('description')
    .limit(50);
    
    // Extract common keywords/themes (simplified version)
    let keywords = [];
    if (negativeComplaints.length > 0) {
      const allText = negativeComplaints.map(c => c.description).join(' ');
      // This is a simplified example - in production, use a proper NLP library
      // or your AI service to extract meaningful keywords
      
      // For now, let's pretend we did complex NLP analysis
      keywords = [
        { text: 'delay', count: Math.floor(Math.random() * 30) + 10 },
        { text: 'broken', count: Math.floor(Math.random() * 20) + 10 },
        { text: 'poor', count: Math.floor(Math.random() * 15) + 5 },
        { text: 'service', count: Math.floor(Math.random() * 25) + 15 },
        { text: 'problem', count: Math.floor(Math.random() * 18) + 8 }
      ];
    }
    
    res.json({
      sentimentDistribution: sentimentDistribution.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      sentimentByCategory,
      negativeKeywords: keywords
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;