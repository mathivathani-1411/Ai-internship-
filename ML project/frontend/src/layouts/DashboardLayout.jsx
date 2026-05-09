import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ children, role: roleProp = 'student' }) => {
  const { user } = useAuth();
  // Use the logged-in user's actual role so the correct sidebar is always shown
  const role = user?.role || roleProp;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={role} />
      <div className="flex-1 ml-64">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
