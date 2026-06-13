// aiService.js - Centralized service for AI functionality (Groq)
const classificationService = require('./classificationService');
const nlpService = require('./nlpService');

/**
 * Process a new complaint with AI services
 * @param {Object} complaint - The complaint data
 * @returns {Object} Enhanced complaint with AI-generated data
 */
exports.processComplaint = async (complaint) => {
  try {
    const classificationResult = await classificationService.classifyComplaint(
      complaint.title,
      complaint.description
    );

    return {
      ...complaint,
      aiClassification: classificationResult,
      priority: determinePriority(classificationResult),
    };
  } catch (error) {
    console.error('Error processing complaint:', error);
    return {
      ...complaint,
      aiClassification: {
        department: 'Municipal Corporation',
      },
      priority: 'medium',
    };
  }
};

/**
 * Generate chatbot response for user queries
 * @param {string} userMessage - User's message
 * @param {Object} context - Conversation context
 * @returns {string} Chatbot response
 */
exports.generateChatbotResponse = async (userMessage, context = []) => {
  return nlpService.generateResponse(userMessage, context);
};

/**
 * Determine complaint priority based on AI classification
 */
function determinePriority(classification) {
  const { department, confidence } = classification;
  const deptLower = (department || '').toLowerCase();

  const urgentKeywords = ['fire', 'emergency', 'police', 'health'];
  if (urgentKeywords.some((kw) => deptLower.includes(kw))) {
    return 'high';
  }

  if (confidence > 0.8) {
    return 'medium';
  }

  return 'low';
}

module.exports = {
  processComplaint: exports.processComplaint,
  classifyComplaint: classificationService.classifyComplaint,
  generateChatbotResponse: exports.generateChatbotResponse,
};
