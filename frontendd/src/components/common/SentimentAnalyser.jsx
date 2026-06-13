// src/components/common/SentimentAnalyzer.jsx
import React, { useState, useEffect } from 'react';

const SentimentAnalyzer = ({ text, onSentimentChange }) => {
  const [sentiment, setSentiment] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  useEffect(() => {
    if (text && text.length > 10) {
      analyzeSentiment(text);
    }
  }, [text]);
  
  const analyzeSentiment = async (textToAnalyze) => {
    setIsAnalyzing(true);
    
    try {
      // In a real implementation, this would call your backend sentiment analysis service
      // For demo purposes, we'll simulate the analysis
      setTimeout(() => {
        const mockSentiment = {
          score: Math.random() * 2 - 1, // Random score between -1 and 1
          label: Math.random() > 0.6 ? 'positive' : Math.random() > 0.3 ? 'neutral' : 'negative',
          confidence: Math.random() * 0.4 + 0.6 // Random confidence between 0.6 and 1
        };
        
        setSentiment(mockSentiment);
        if (onSentimentChange) {
          onSentimentChange(mockSentiment);
        }
        setIsAnalyzing(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
      setIsAnalyzing(false);
    }
  };
  
  const getSentimentColor = (label) => {
    switch (label) {
      case 'positive':
        return 'text-green-600 bg-green-100';
      case 'negative':
        return 'text-red-600 bg-red-100';
      case 'neutral':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };
  
  const getSentimentIcon = (label) => {
    switch (label) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😞';
      case 'neutral':
        return '😐';
      default:
        return '🤔';
    }
  };
  
  if (!text || text.length <= 10) {
    return null;
  }
  
  return (
    <div className="mt-2 p-2 bg-gray-50 rounded border">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          AI Sentiment Analysis:
        </span>
        
        {isAnalyzing ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            <span className="text-sm text-gray-500">Analyzing...</span>
          </div>
        ) : sentiment ? (
          <div className="flex items-center">
            <span className="mr-2">{getSentimentIcon(sentiment.label)}</span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${getSentimentColor(sentiment.label)}`}>
              {sentiment.label.charAt(0).toUpperCase() + sentiment.label.slice(1)}
            </span>
            <span className="text-xs text-gray-500 ml-2">
              ({Math.round(sentiment.confidence * 100)}% confident)
            </span>
          </div>
        ) : null}
      </div>
      
      {sentiment && (
        <div className="mt-1">
          <div className="text-xs text-gray-500">
            Score: {sentiment.score.toFixed(2)} (-1 = very negative, +1 = very positive)
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                sentiment.score > 0 ? 'bg-green-400' : sentiment.score < 0 ? 'bg-red-400' : 'bg-yellow-400'
              }`}
              style={{
                width: `${Math.abs(sentiment.score) * 50 + 50}%`,
                marginLeft: sentiment.score < 0 ? `${(1 + sentiment.score) * 50}%` : '50%'
              }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentimentAnalyzer;