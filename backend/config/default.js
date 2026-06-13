// config/default.js - Configuration Variables
require('dotenv').config();

module.exports = {
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  jwtExpire: process.env.JWT_EXPIRE || '24h',

  // Database Configuration
  mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/citizen-grievance-system',
  
  // Server Configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Email Configuration (for notifications)
  email: {
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: process.env.EMAIL_SECURE === 'true' || false,
    auth: {
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASS || ''
    },
    from: process.env.EMAIL_FROM || 'noreply@grievance-system.com'
  },

  // SMS Configuration (for notifications)
  sms: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    phoneNumber: process.env.TWILIO_PHONE_NUMBER || ''
  },

  // File Upload Configuration
  upload: {
    maxFileSize: process.env.MAX_FILE_SIZE || 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    uploadPath: process.env.UPLOAD_PATH || './uploads/'
  },

  // AI Services Configuration
  ai: {
    // OpenAI Configuration
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 150
    },
    
    // Google Cloud AI Configuration
    googleCloud: {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
      keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE || '',
      languageCode: process.env.GOOGLE_CLOUD_LANGUAGE_CODE || 'en-US'
    },

    // Sentiment Analysis Configuration
    sentiment: {
      threshold: {
        positive: parseFloat(process.env.SENTIMENT_POSITIVE_THRESHOLD) || 0.6,
        negative: parseFloat(process.env.SENTIMENT_NEGATIVE_THRESHOLD) || -0.6
      }
    }
  },

  // Application Settings
  app: {
    name: process.env.APP_NAME || 'Citizen Grievance System',
    version: process.env.APP_VERSION || '1.0.0',
    description: process.env.APP_DESCRIPTION || 'A comprehensive platform for citizens to report grievances and track their resolution',
    url: process.env.APP_URL || 'http://localhost:3000',
    apiUrl: process.env.API_URL || 'http://localhost:5000/api'
  },

  // Security Configuration
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    sessionSecret: process.env.SESSION_SECRET || 'your-session-secret-change-in-production'
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || './logs/app.log',
    maxSize: process.env.LOG_MAX_SIZE || '10m',
    maxFiles: process.env.LOG_MAX_FILES || '5d'
  },

  // Pagination Configuration
  pagination: {
    defaultLimit: parseInt(process.env.DEFAULT_PAGE_LIMIT) || 10,
    maxLimit: parseInt(process.env.MAX_PAGE_LIMIT) || 100
  },

  // Cache Configuration
  cache: {
    ttl: parseInt(process.env.CACHE_TTL) || 300, // 5 minutes
    checkPeriod: parseInt(process.env.CACHE_CHECK_PERIOD) || 600 // 10 minutes
  },

  // Notification Configuration
  notifications: {
    enableEmail: process.env.ENABLE_EMAIL_NOTIFICATIONS !== 'false',
    enableSMS: process.env.ENABLE_SMS_NOTIFICATIONS === 'true',
    enablePush: process.env.ENABLE_PUSH_NOTIFICATIONS !== 'false',
    templates: {
      complaintSubmitted: 'complaint-submitted',
      complaintStatusUpdate: 'complaint-status-update',
      complaintResolved: 'complaint-resolved',
      welcomeUser: 'welcome-user'
    }
  },

  // Department Configuration
  departments: {
    defaultAssignmentRules: {
      autoAssign: process.env.AUTO_ASSIGN_COMPLAINTS !== 'false',
      assignmentMethod: process.env.ASSIGNMENT_METHOD || 'round-robin', // 'round-robin', 'workload-based', 'manual'
      maxComplaintsPerOfficial: parseInt(process.env.MAX_COMPLAINTS_PER_OFFICIAL) || 50
    }
  },

  // Analytics Configuration
  analytics: {
    enableRealTimeStats: process.env.ENABLE_REALTIME_STATS !== 'false',
    reportGenerationInterval: process.env.REPORT_GENERATION_INTERVAL || '24h',
    dataRetentionPeriod: process.env.DATA_RETENTION_PERIOD || '2y'
  },

  // Development Configuration
  development: {
    enableDebugLogs: process.env.NODE_ENV === 'development',
    enableTestData: process.env.ENABLE_TEST_DATA === 'true',
    mockAiServices: process.env.MOCK_AI_SERVICES === 'true'
  }
};