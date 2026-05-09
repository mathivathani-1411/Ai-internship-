import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-start items-center h-16">
          
          <Link to="/" className="flex items-center space-x-2">
            <div className="gradient-bg p-2 rounded-lg">
              <Briefcase className="text-white" size={24} />
            </div>

            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
              AI Internship Hub
            </span>
          </Link>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
