# 🚀 Setup Guide - AI Internship Recommendation System

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- A code editor (VS Code recommended)

## 📥 Installation Steps

### Step 1: Navigate to Frontend Directory
```bash
cd "c:\Ai Based Internship Recommendation search engine\frontend"
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages:
- React & React DOM
- React Router DOM
- Axios
- Recharts
- Lucide React (icons)
- Tailwind CSS
- Vite

### Step 3: Start Development Server
```bash
npm run dev
```

The application will start on **http://localhost:3000**

## 🎯 Quick Start Guide

### 1. Access the Application
Open your browser and go to: `http://localhost:3000`

### 2. Login
- Click "Login" or "Get Started"
- Select a role: **Student**, **Employer**, or **Admin**
- Enter any email and password (dummy authentication)
- Click "Sign In"

### 3. Explore Features

#### As a Student:
- View personalized dashboard
- Browse AI recommendations
- Check skill gap analysis
- Test ATS resume checker
- View career guidance
- Track applications
- Update profile

#### As an Employer:
- View employer dashboard
- Post new internships
- View matched candidates
- Manage internships
- View shortlisted candidates

#### As an Admin:
- View platform statistics
- Manage companies
- Verify internships
- View analytics

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.jsx
│   │   └── Sidebar.jsx
│   ├── pages/              # Page components
│   │   ├── student/        # Student pages
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── SkillGapAnalysis.jsx
│   │   │   ├── ATSChecker.jsx
│   │   │   ├── CareerGuidance.jsx
│   │   │   ├── ApplicationTracker.jsx
│   │   │   └── StudentProfile.jsx
│   │   ├── employer/       # Employer pages
│   │   │   ├── EmployerDashboard.jsx
│   │   │   ├── PostInternship.jsx
│   │   │   ├── MatchedCandidates.jsx
│   │   │   ├── ManageInternships.jsx
│   │   │   └── ShortlistedCandidates.jsx
│   │   ├── admin/          # Admin pages
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminCompanies.jsx
│   │   │   └── AdminInternships.jsx
│   │   ├── LandingPage.jsx
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── layouts/            # Layout components
│   │   └── DashboardLayout.jsx
│   ├── context/            # React Context
│   │   └── AuthContext.jsx
│   ├── services/           # API services
│   │   └── api.js
│   ├── routes/             # Routing
│   │   └── AppRoutes.jsx
│   ├── data/               # Dummy data
│   │   └── dummyData.js
│   ├── App.jsx             # Main app component
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
└── postcss.config.js       # PostCSS configuration
```

## 🎨 Customization

### Change Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: {
    500: '#0ea5e9',  // Change this
    600: '#0284c7',
    // ...
  }
}
```

### Update API Endpoint
Edit `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://your-backend-url/api';
```

### Modify Dummy Data
Edit `src/data/dummyData.js` to change sample data

## 🔧 Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code (if configured)
npm run lint
```

## 🌐 Routes

### Public Routes
- `/` - Landing page
- `/login` - Login page
- `/register` - Registration page

### Student Routes (Protected)
- `/student/dashboard` - Student dashboard
- `/student/recommendations` - AI recommendations
- `/student/skill-gap` - Skill gap analysis
- `/student/ats-checker` - ATS resume checker
- `/student/career-guidance` - Career guidance
- `/student/applications` - Application tracker
- `/student/profile` - Profile settings

### Employer Routes (Protected)
- `/employer/dashboard` - Employer dashboard
- `/employer/post-internship` - Post new internship
- `/employer/internships` - Manage internships
- `/employer/candidates` - Matched candidates
- `/employer/shortlisted` - Shortlisted candidates
- `/employer/analytics` - Analytics
- `/employer/profile` - Profile settings

### Admin Routes (Protected)
- `/admin/dashboard` - Admin dashboard
- `/admin/companies` - Company management
- `/admin/internships` - Internship moderation
- `/admin/analytics` - Platform analytics

## 🔐 Authentication Flow

1. User visits login page
2. Selects role (Student/Employer/Admin)
3. Enters credentials (any email/password for demo)
4. JWT token stored in localStorage
5. User redirected to role-specific dashboard
6. Protected routes check authentication
7. Logout clears token and redirects to login

## 📊 Features Overview

### Student Features
✅ AI-powered internship matching
✅ Skill gap visualization with charts
✅ ATS resume compatibility scoring
✅ Career path recommendations
✅ Application tracking system
✅ Profile management

### Employer Features
✅ Post and manage internships
✅ AI-matched candidate suggestions
✅ Candidate shortlisting
✅ Application analytics
✅ Profile management

### Admin Features
✅ Company verification
✅ Internship moderation
✅ Platform analytics
✅ User management
✅ Fraud detection

## 🎯 Testing the Application

### Test Accounts (Dummy)
- **Student**: Any email with role "student"
- **Employer**: Any email with role "employer"
- **Admin**: Any email with role "admin"

### Test Scenarios

1. **Student Journey**
   - Login as student
   - View recommendations
   - Check skill gaps
   - Upload resume for ATS check
   - View career guidance
   - Track applications

2. **Employer Journey**
   - Login as employer
   - Post new internship
   - View matched candidates
   - Shortlist candidates
   - View analytics

3. **Admin Journey**
   - Login as admin
   - Approve/reject companies
   - Verify internships
   - View platform stats

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000
# Or change port in vite.config.js
```

### Dependencies Not Installing
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Tailwind Styles Not Working
```bash
# Ensure PostCSS and Tailwind are installed
npm install -D tailwindcss postcss autoprefixer
```

### Build Errors
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## 📱 Responsive Design

The application is fully responsive:
- **Mobile**: < 768px (Hamburger menu, stacked layout)
- **Tablet**: 768px - 1024px (Adjusted grid)
- **Desktop**: > 1024px (Full layout with sidebar)

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

Output will be in `dist/` folder

### Deploy to Vercel
```bash
npm i -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Drag and drop dist/ folder to Netlify
```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [Recharts Examples](https://recharts.org)

## 💡 Tips

1. Use React DevTools for debugging
2. Check browser console for errors
3. Use Tailwind IntelliSense extension in VS Code
4. Keep components small and reusable
5. Use dummy data for testing before backend integration

## 🤝 Need Help?

- Check the README.md for more information
- Review the code comments
- Test with different roles
- Explore all features systematically

---

Happy Coding! 🎉
