import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Lightbulb, 
  TrendingUp, 
  FileText, 
  Compass, 
  ClipboardList, 
  User, 
  LogOut,
  Briefcase,
  Users,
  BarChart3,
  Building2,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ role = 'student' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentMenuItems = [
    { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/student/recommendations', icon: Lightbulb, label: 'Recommendations' },
    { path: '/student/career-guidance', icon: Compass, label: 'Career Guidance' },
    { path: '/student/applications', icon: ClipboardList, label: 'Application Tracker' },
    { path: '/student/profile', icon: User, label: 'Profile Settings' },
  ];

  const jobSeekerMenuItems = [
    { path: '/job-seeker/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/job-seeker/recommendations', icon: Lightbulb, label: 'Recommendations' },
    { path: '/job-seeker/career-guidance', icon: Compass, label: 'Career Guidance' },
    { path: '/job-seeker/applications', icon: ClipboardList, label: 'Application Tracker' },
    { path: '/job-seeker/profile', icon: User, label: 'Profile Settings' },
  ];

  const employerMenuItems = [
    { path: '/employer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/employer/post-internship', icon: Briefcase, label: 'Post Internship' },
    { path: '/employer/internships', icon: ClipboardList, label: 'Manage Internships' },
    { path: '/employer/candidates', icon: Users, label: 'Matched Candidates' },
    { path: '/employer/shortlisted', icon: CheckCircle, label: 'Shortlisted' },
    { path: '/employer/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/employer/profile', icon: User, label: 'Profile' },
  ];

  const adminMenuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/companies', icon: Building2, label: 'Companies' },
    { path: '/admin/internships', icon: Briefcase, label: 'Internships' },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const menuItems =
    role === 'student' ? studentMenuItems :
    role === 'job-seeker' ? jobSeekerMenuItems :
    role === 'employer' ? employerMenuItems :
    adminMenuItems;

  return (
    <div className="w-64 bg-white h-screen shadow-lg fixed left-0 top-0 overflow-y-auto">
      <div className="p-6 gradient-bg">
        <div className="flex items-center space-x-2">
          <Briefcase className="text-white" size={28} />
          <span className="text-white text-xl font-bold">AI Internship</span>
        </div>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-6 py-3 transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-primary-50 to-secondary-50 border-r-4 border-primary-500 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 px-6 py-3 text-red-600 hover:bg-red-50 w-full transition-all mt-4"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default Sidebar;
