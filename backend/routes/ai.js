const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { classifyComplaint } = require('../services/aiService');

// @route   POST api/ai/suggest
// @desc    Get AI suggestions for complaint classification
// @access  Private
router.post('/suggest', protect, async (req, res) => {
  try {
    const { description } = req.body;
    
    if (!description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Description is required' 
      });
    }

    const classification = await classifyComplaint('', description);
    
    res.json({
      success: true,
      department: classification.department || 'general',
      priority: classification.priority || 'medium',
      
    });
  } catch (error) {
    console.error('Error getting AI suggestion:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error getting AI suggestion' 
    });
  }
});

module.exports = router; 