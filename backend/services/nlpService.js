// nlpService.js - Chatbot responses via Groq
const { chatCompletion, isGroqConfigured } = require('./groqClient');

const SYSTEM_PROMPT =
  'You are a helpful assistant for a citizen grievance management system. Answer questions about filing complaints, tracking status, and using the portal. Be concise and friendly.';

/**
 * Generate chatbot response for citizen queries
 * @param {string} message - User's message
 * @param {Array} context - Conversation context [{ sender, content }]
 * @returns {string} Generated response
 */
exports.generateResponse = async (message, context = []) => {
  if (!isGroqConfigured()) {
    return "I'm sorry, the assistant is temporarily unavailable. Please try again later or contact support.";
  }

  try {
    const messages = [{ role: 'system', content: SYSTEM_PROMPT }];

    for (const msg of context) {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    }

    messages.push({ role: 'user', content: message });

    return await chatCompletion({
      messages,
      maxTokens: 250,
      temperature: 0.7,
    });
  } catch (error) {
    console.error('NLP service error:', error.message || error);
    return "I'm sorry, I couldn't process your request. Please try again or contact support.";
  }
};
