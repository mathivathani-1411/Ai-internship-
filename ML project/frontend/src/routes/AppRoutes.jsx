import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Public Pages
import LandingPage from '../pages/LandingPage';
import Login from '../pages/Login';

// Student Pages
import StudentDashboard from '../pages/student/StudentDashboard';
import Recommendations from '../pages/student/Recommendations';
import SkillGapAnalysis from '../pages/student/SkillGapAnalysis';
import ATSChecker from '../pages/student/ATSChecker';
import CareerGuidance from '../pages/student/CareerGuidance';
import ApplicationTracker from '../pages/student/ApplicationTracker';
import StudentProfile from '../pages/student/StudentProfile';

// Job Seeker Pages
import JobSeekerDashboard from '../pages/job-seeker/JobSeekerDashboard';
import JobSeekerRecommendations from '../pages/student/Recommendations';
import JobSeekerSkillGap from '../pages/student/SkillGapAnalysis';
import JobSeekerCareerGuidance from '../pages/student/CareerGuidance';
import JobSeekerApplicationTracker from '../pages/student/ApplicationTracker';
import JobSeekerProfile from '../pages/student/StudentProfile';

// Employer Pages
import EmployerDashboard from '../pages/employer/EmployerDashboard';
import PostInternship from '../pages/employer/PostInternship';
import EditInternship from '../pages/employer/EditInternship';
import MatchedCandidates from '../pages/employer/MatchedCandidates';
import ShortlistedCandidates from '../pages/employer/ShortlistedCandidates';
import ManageInternships from '../pages/employer/ManageInternships';
import EmployerAnalytics from '../pages/employer/EmployerAnalytics';
import EmployerProfile from '../pages/employer/EmployerProfile';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCompanies from '../pages/admin/AdminCompanies';
import AdminInternships from '../pages/admin/AdminInternships';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminRegister from '../pages/admin/AdminRegister';

const PrivateRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={`/${user.role}/dashboard`} />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<PrivateRoute allowedRole="student"><StudentDashboard /></PrivateRoute>} />
        <Route path="/student/recommendations" element={<PrivateRoute allowedRole="student"><Recommendations /></PrivateRoute>} />
        <Route path="/student/ats-checker" element={<PrivateRoute allowedRole="student"><ATSChecker /></PrivateRoute>} />
        <Route path="/student/career-guidance" element={<PrivateRoute allowedRole="student"><CareerGuidance /></PrivateRoute>} />
        <Route path="/student/applications" element={<PrivateRoute allowedRole="student"><ApplicationTracker /></PrivateRoute>} />
        <Route path="/student/profile" element={<PrivateRoute allowedRole="student"><StudentProfile /></PrivateRoute>} />

        {/* Job Seeker Routes */}
        <Route path="/job-seeker/dashboard" element={<PrivateRoute allowedRole="job-seeker"><JobSeekerDashboard /></PrivateRoute>} />
        <Route path="/job-seeker/recommendations" element={<PrivateRoute allowedRole="job-seeker"><JobSeekerRecommendations /></PrivateRoute>} />
        <Route path="/job-seeker/career-guidance" element={<PrivateRoute allowedRole="job-seeker"><JobSeekerCareerGuidance /></PrivateRoute>} />
        <Route path="/job-seeker/applications" element={<PrivateRoute allowedRole="job-seeker"><JobSeekerApplicationTracker /></PrivateRoute>} />
        <Route path="/job-seeker/profile" element={<PrivateRoute allowedRole="job-seeker"><JobSeekerProfile /></PrivateRoute>} />

        {/* Employer Routes */}
        <Route path="/employer/dashboard" element={<PrivateRoute allowedRole="employer"><EmployerDashboard /></PrivateRoute>} />
        <Route path="/employer/post-internship" element={<PrivateRoute allowedRole="employer"><PostInternship /></PrivateRoute>} />
        <Route path="/employer/edit-internship/:id" element={<PrivateRoute allowedRole="employer"><EditInternship /></PrivateRoute>} />
        <Route path="/employer/candidates" element={<PrivateRoute allowedRole="employer"><MatchedCandidates /></PrivateRoute>} />
        <Route path="/employer/internships" element={<PrivateRoute allowedRole="employer"><ManageInternships /></PrivateRoute>} />
        <Route path="/employer/shortlisted" element={<PrivateRoute allowedRole="employer"><ShortlistedCandidates /></PrivateRoute>} />
        <Route path="/employer/analytics" element={<PrivateRoute allowedRole="employer"><EmployerAnalytics /></PrivateRoute>} />
        <Route path="/employer/profile" element={<PrivateRoute allowedRole="employer"><EmployerProfile /></PrivateRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/dashboard" element={<PrivateRoute allowedRole="admin"><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/companies" element={<PrivateRoute allowedRole="admin"><AdminCompanies /></PrivateRoute>} />
        <Route path="/admin/internships" element={<PrivateRoute allowedRole="admin"><AdminInternships /></PrivateRoute>} />
        <Route path="/admin/analytics" element={<PrivateRoute allowedRole="admin"><AdminAnalytics /></PrivateRoute>} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
