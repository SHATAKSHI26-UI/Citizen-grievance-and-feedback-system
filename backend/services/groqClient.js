// groqClient.js - Shared Groq API client (OpenAI-compatible)
const OpenAI = require('openai');

const DEFAULT_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

let client = null;

const getClient = () => {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    });
  }
  return client;
};

const isGroqConfigured = () => Boolean(process.env.GROQ_API_KEY);

const isRateLimitError = (error) =>
  error?.status === 429 ||
  String(error?.message || '').includes('429') ||
  String(error?.message || '').toLowerCase().includes('rate limit');

/**
 * @param {Object} options
 * @param {Array<{role: string, content: string}>} options.messages
 * @param {string} [options.model]
 * @param {number} [options.maxTokens]
 * @param {number} [options.temperature]
 * @returns {Promise<string>}
 */
const chatCompletion = async ({
  messages,
  model = DEFAULT_MODEL,
  maxTokens = 1024,
  temperature = 0.3,
}) => {
  const groq = getClient();
  if (!groq) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  const response = await groq.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
  });

  return response.choices[0]?.message?.content?.trim() || '';
};

module.exports = {
  chatCompletion,
  isGroqConfigured,
  isRateLimitError,
  DEFAULT_MODEL,
};
