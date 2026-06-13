// classificationService.js
const { chatCompletion, isGroqConfigured, isRateLimitError } = require('./groqClient');

// Valid departments from the database (matching the actual department names)
const VALID_DEPARTMENTS = [
  'Electricity Department',
  'Traffic Police Department',
  'Municipal Corporation',
  'Water Supply Department',
  'Health & Sanitation Department',
  'Public Works Department (PWD)',
  'Fire Brigade Department',
];

// Department mapping configuration - updated to match actual department names
const DEPARTMENT_MAPPING = {
  'power': 'Electricity Department',
  'electrical': 'Electricity Department',
  'electricity': 'Electricity Department',
  'power supply': 'Electricity Department',
  'power department': 'Electricity Department',
  'traffic': 'Traffic Police Department',
  'traffic control': 'Traffic Police Department',
  'traffic management': 'Traffic Police Department',
  'traffic police': 'Traffic Police Department',
  'road safety': 'Traffic Police Department',
  'municipal': 'Municipal Corporation',
  'municipality': 'Municipal Corporation',
  'city corporation': 'Municipal Corporation',
  'local government': 'Municipal Corporation',
  'civic': 'Municipal Corporation',
  'security': 'Municipal Corporation',
  'water': 'Water Supply Department',
  'water supply': 'Water Supply Department',
  'water department': 'Water Supply Department',
  'waterworks': 'Water Supply Department',
  'water management': 'Water Supply Department',
  'health': 'Health & Sanitation Department',
  'sanitation': 'Health & Sanitation Department',
  'public health': 'Health & Sanitation Department',
  'hygiene': 'Health & Sanitation Department',
  'medical': 'Health & Sanitation Department',
  'public works': 'Public Works Department (PWD)',
  'infrastructure': 'Public Works Department (PWD)',
  'construction': 'Public Works Department (PWD)',
  'roads': 'Public Works Department (PWD)',
  'maintenance': 'Public Works Department (PWD)',
  'pwd': 'Public Works Department (PWD)',
  'fire': 'Fire Brigade Department',
};

const mapToValidDepartment = (suggestedDepartment) => {
  if (!suggestedDepartment) return 'Municipal Corporation';

  const lowerSuggested = suggestedDepartment.toLowerCase();

  const exactMatch = VALID_DEPARTMENTS.find(
    (dept) => dept.toLowerCase() === lowerSuggested
  );
  if (exactMatch) return exactMatch;

  const partialMatch = VALID_DEPARTMENTS.find(
    (dept) =>
      lowerSuggested.includes(dept.toLowerCase()) ||
      dept.toLowerCase().includes(lowerSuggested)
  );
  if (partialMatch) return partialMatch;

  for (const [key, value] of Object.entries(DEPARTMENT_MAPPING)) {
    if (lowerSuggested.includes(key)) return value;
  }

  const keywords = {
    electricity: 'Electricity Department',
    traffic: 'Traffic Police Department',
    municipal: 'Municipal Corporation',
    water: 'Water Supply Department',
    health: 'Health & Sanitation Department',
    sanitation: 'Health & Sanitation Department',
    works: 'Public Works Department (PWD)',
    infrastructure: 'Public Works Department (PWD)',
    roads: 'Public Works Department (PWD)',
    fire: 'Fire Brigade Department',
  };

  for (const [keyword, department] of Object.entries(keywords)) {
    if (lowerSuggested.includes(keyword)) return department;
  }

  return 'Municipal Corporation';
};

const cleanAndParseJSON = (text) => {
  try {
    const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Error parsing JSON:', error.message);
    return {
      department: 'Municipal Corporation',
      confidence: 0,
    };
  }
};

const classifyByKeywords = (title, description) => {
  const text = `${title || ''} ${description || ''}`.toLowerCase();
  const department = mapToValidDepartment(text);
  return { department, confidence: 0.5 };
};

const DEPARTMENT_LIST = VALID_DEPARTMENTS.join(', ');

/**
 * Classify complaint to determine appropriate department
 */
exports.classifyComplaint = async (title, description) => {
  if (!isGroqConfigured()) {
    return classifyByKeywords(title, description);
  }

  try {
    const text = await chatCompletion({
      messages: [
        {
          role: 'system',
          content: `You are a complaint routing system for a smart city. Analyze complaints and respond with JSON only: {"department":"<name>","confidence":<0-1>}. Choose department ONLY from: ${DEPARTMENT_LIST}. No markdown.`,
        },
        {
          role: 'user',
          content: `Title: ${title}\nDescription: ${description}`,
        },
      ],
      maxTokens: 256,
      temperature: 0.2,
    });

    const parsedResult = cleanAndParseJSON(text);
    const mappedDepartment = mapToValidDepartment(parsedResult.department);

    return {
      department: mappedDepartment,
      confidence: parsedResult.confidence ?? 0.8,
    };
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn('Groq rate limit hit; using keyword-based classification fallback.');
    } else {
      console.error('Classification error:', error.message || error);
    }
    return classifyByKeywords(title, description);
  }
};
