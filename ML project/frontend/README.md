# AI Internship Recommendation System - Frontend

A modern, responsive React application for AI-powered internship recommendations with role-based dashboards for students, employers, and admins.

## 🚀 Features

### Student Features
- AI-powered internship recommendations
- Skill gap analysis with visual charts
- ATS resume compatibility checker
- Career guidance and roadmap
- Application tracking system
- Profile management

### Employer Features
- Post and manage internships
- View AI-matched candidates
- Shortlist and manage applicants
- Analytics dashboard
- Profile management

### Admin Features
- Company verification and approval
- Internship moderation
- Platform analytics
- User management

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Recharts** - Data visualization
- **Axios** - API calls
- **Lucide React** - Icons

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Preview production build:
```bash
npm run preview
```

## 🌐 Application Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar.jsx
│   └── Sidebar.jsx
├── pages/              # Page components
│   ├── student/        # Student pages
│   ├── employer/       # Employer pages
│   └── admin/          # Admin pages
├── layouts/            # Layout components
│   └── DashboardLayout.jsx
├── context/            # React context
│   └── AuthContext.jsx
├── services/           # API services
│   └── api.js
├── routes/             # Routing configuration
│   └── AppRoutes.jsx
├── data/               # Dummy data for testing
│   └── dummyData.js
└── utils/              # Utility functions
```

## 🎨 Design Features

- Modern gradient color scheme (Blue + Purple)
- Fully responsive design
- Card-based layouts
- Smooth animations and transitions
- Professional SaaS-style UI
- Mobile-first approach

## 🔐 Authentication

The app uses JWT token-based authentication with role-based access control:
- Student role
- Employer role
- Admin role

Tokens are stored in localStorage.

## 📊 Dashboard Features

### Student Dashboard
- Profile completion tracker
- Recommended internships preview
- Skill match visualization
- Application status charts
- AI-powered suggestions

### Employer Dashboard
- Active internships overview
- Application trends
- Candidate management
- Analytics and insights

### Admin Dashboard
- Platform statistics
- User growth metrics
- Pending approvals
- System analytics

## 🎯 Key Pages

1. **Landing Page** - Hero section with features
2. **Authentication** - Login/Register with role selection
3. **Recommendations** - AI-matched internships
4. **Skill Gap Analysis** - Visual skill comparison
5. **ATS Checker** - Resume optimization tool
6. **Career Guidance** - AI career path suggestions
7. **Application Tracker** - Track all applications
8. **Post Internship** - Employer posting form
9. **Matched Candidates** - AI-matched student profiles
10. **Admin Panel** - Platform management

## 🔧 Configuration

Update API base URL in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## 🎨 Customization

### Colors
Edit `tailwind.config.js` to customize the color scheme:
```javascript
colors: {
  primary: { ... },
  secondary: { ... }
}
```

### Styling
Global styles are in `src/index.css` with custom Tailwind classes.

## 📱 Responsive Design

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🚦 Running the App

1. Start the development server (runs on port 3000)
2. Login with any credentials (dummy authentication)
3. Select role: Student, Employer, or Admin
4. Explore the dashboard and features

## 📝 Notes

- This is a frontend-only implementation
- Uses dummy data for demonstration
- Backend API integration ready
- All routes are protected with authentication
- Role-based access control implemented

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)
- [React Router](https://reactrouter.com)

---

Built with ❤️ for AI-powered internship matching
