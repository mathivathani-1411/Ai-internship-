# Flask Backend - AI Based Internship Recommendation Search Engine

Complete Flask backend with in-memory storage (no database required).

## Setup Instructions

1. **Create virtual environment:**
```bash
python -m venv venv
```

2. **Activate virtual environment:**
```bash
# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Run the server:**
```bash
python backend.py
```

Server runs on **http://localhost:5000**

## Default Admin Credentials
- **Email:** admin@example.com
- **Password:** admin123

## API Endpoints

### Authentication
- POST `/api/auth/student/register` - Register student
- POST `/api/auth/student/login` - Student login
- POST `/api/auth/employer/register` - Register employer
- POST `/api/auth/employer/login` - Employer login
- POST `/api/auth/admin/login` - Admin login

### Student Routes
- GET `/api/student/profile` - Get student profile
- PUT `/api/student/profile` - Update student profile
- GET `/api/student/recommendations` - Get internship recommendations
- GET `/api/student/skill-gap` - Get skill gap analysis
- POST `/api/student/ats-check` - Check ATS score
- GET `/api/student/career-guidance` - Get career guidance
- GET `/api/student/applications` - Get applications
- POST `/api/student/apply/:id` - Apply to internship

### Employer Routes
- GET `/api/employer/profile` - Get employer profile
- POST `/api/employer/internship` - Post internship
- GET `/api/employer/internships` - Get all internships
- GET `/api/employer/matched/:id` - Get matched candidates
- POST `/api/employer/shortlist` - Shortlist candidate
- GET `/api/employer/analytics` - Get analytics

### Admin Routes
- GET `/api/admin/companies` - Get all companies
- PUT `/api/admin/company/approve/:id` - Approve company
- PUT `/api/admin/company/reject/:id` - Reject company
- GET `/api/admin/internships` - Get all internships
- PUT `/api/admin/internship/verify/:id` - Verify internship
- DELETE `/api/admin/internship/:id` - Delete internship
- GET `/api/admin/analytics` - Get analytics

## Features
- JWT authentication
- In-memory data storage
- CORS enabled
- AI-based skill matching
- Recommendation engine
- ATS checker
- Career guidance

## Notes
- All data is stored in memory and will be lost when server restarts
- No database setup required
- Perfect for development and testing
