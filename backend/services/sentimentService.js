// sentimentService.js
const { HfInference } = require('@huggingface/inference');

// Initialize HuggingFace client with proper error handling
let hf;
try {
  if (!process.env.HUGGINGFACE_API_KEY) {
    throw new Error('HUGGINGFACE_API_KEY is not set in environment variables');
  }
  hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
} catch (error) {
  console.warn('Failed to initialize HuggingFace client:', error.message);
  hf = null;
}

/**
 * Simple rule-based sentiment analysis as fallback
 * @param {string} text - Text to analyze
 * @returns {Object} Sentiment analysis results
 */
function simpleSentimentAnalysis(text) {
  const positiveWords = ['good', 'great', 'excellent', 'happy', 'satisfied', 'thank', 'helpful', 'wonderful', 'amazing', 'best'];
  const negativeWords = ['bad', 'poor', 'terrible', 'unhappy', 'dissatisfied', 'angry', 'worst', 'horrible', 'awful', 'disappointed'];
  
  const words = text.toLowerCase().split(/\s+/);
  let positiveCount = 0;
  let negativeCount = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveCount++;
    if (negativeWords.includes(word)) negativeCount++;
  });
  
  const total = positiveCount + negativeCount;
  if (total === 0) return { score: 0, label: 'neutral' };
  
  const score = (positiveCount - negativeCount) / total;
  return {
    score: score,
    label: score > 0.2 ? 'positive' : score < -0.2 ? 'negative' : 'neutral'
  };
}

/**
 * Analyze sentiment of complaint text
 * @param {string} text - Text to analyze
 * @returns {Object} Sentiment analysis results
 */
exports.analyzeSentiment = async (text) => {
  // If HuggingFace client is not available, use simple sentiment analysis
  if (!hf) {
    console.log('Using fallback sentiment analysis');
    return simpleSentimentAnalysis(text);
  }

  try {
    // Using a more reliable model and approach
    const result = await hf.textClassification({
      model: 'finiteautomata/bertweet-base-sentiment-analysis',
      inputs: text,
      options: {
        use_cache: true
      }
    });

    // The model returns POS, NEG, NEU labels
    const scores = {
      positive: result.find(r => r.label === 'POS')?.score || 0,
      negative: result.find(r => r.label === 'NEG')?.score || 0,
      neutral: result.find(r => r.label === 'NEU')?.score || 0
    };

    // Calculate normalized score between -1 and 1
    const normalizedScore = scores.positive - scores.negative;
    
    // Determine label based on highest score
    let label = 'neutral';
    if (scores.positive > scores.negative && scores.positive > scores.neutral) {
      label = 'positive';
    } else if (scores.negative > scores.positive && scores.negative > scores.neutral) {
      label = 'negative';
    }

    return {
      score: normalizedScore,
      label: label
    };
  } catch (error) {
    console.error('Sentiment analysis error:', error.message);
    // Fallback to simple sentiment analysis if HuggingFace fails
    return simpleSentimentAnalysis(text);
  }
};
