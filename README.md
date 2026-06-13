# Citizen Grievance System

A web application for citizens to submit and track complaints, with an administrative dashboard for complaint management and analytics.

## Features

- User authentication and authorization
- Complaint submission with AI-powered classification
- Sentiment analysis of complaints
- Complaint tracking and status updates
- Administrative dashboard with analytics
- Comment system for complaint updates
- Location-based complaint filtering

## Tech Stack

### Backend
- Node.js/Express
- MongoDB with Mongoose
- JWT Authentication
- OpenAI API for complaint classification
- HuggingFace API for sentiment analysis

### Frontend
- React
- Redux for state management
- Tailwind CSS for styling
- React Router for navigation

## Setup Instructions

1. Clone the repository:
```bash
git clone <repository-url>
cd citizen-grievance-system
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Create a `.env` file in the backend directory with the following variables:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grievance-system
JWT_SECRET=your_jwt_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here
HUGGINGFACE_API_KEY=your_huggingface_api_key_here
```

5. Start the backend server:
```bash
cd backend
npm run dev
```

6. Start the frontend development server:
```bash
cd frontend
npm start
```

## API Endpoints

### Authentication
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user
- GET /api/auth/me - Get current user

### Complaints
- POST /api/complaints - Create a new complaint
- GET /api/complaints - Get all complaints (with filters)
- GET /api/complaints/:id - Get complaint by ID
- PUT /api/complaints/:id/status - Update complaint status
- POST /api/complaints/:id/comments - Add comment to complaint

### Admin
- GET /api/admin/stats - Get complaint statistics

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 