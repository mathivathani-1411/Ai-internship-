import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Building2, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [role, setRole] = useState('student');
  const [subRole, setSubRole] = useState('student'); // 'student' or 'job-seeker'
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const effectiveRole = role === 'student' ? subRole : role;
    const apiRole = effectiveRole === 'job-seeker' ? 'student' : effectiveRole;
    const endpoint = `http://127.0.0.1:5000/api/auth/${apiRole}/register`;

    try {
      const body = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };
      if (role === 'employer') body.companyName = formData.companyName;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      // Auto-login after registration
      const userData = { ...data.user, role: effectiveRole };
      const token = 'jwt-token-' + Date.now();
      login(userData, token);
      navigate(`/${effectiveRole}/dashboard`);
    } catch (err) {
      setError('Cannot connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const studentLabel = subRole === 'job-seeker' ? 'Job Seeker' : 'Student';

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Create Account
          </h1>
          <p className="text-gray-600 mt-2">Join us today</p>
        </div>

        {/* Role Selection */}
        <div className="flex gap-2 mb-6">
          {/* Student / Job Seeker dropdown */}
          <div className="relative flex-1" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setShowDropdown((prev) => !prev);
              }}
              className={`w-full py-2 rounded-lg font-semibold transition flex items-center justify-center gap-1 ${
                role === 'student' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {role === 'student' ? studentLabel : 'Student'}
              <ChevronDown size={16} className={`transition-transform ${showDropdown && role === 'student' ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && role === 'student' && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => { setSubRole('student'); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-primary-50 transition ${subRole === 'student' ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-700'}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => { setSubRole('job-seeker'); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-primary-50 transition ${subRole === 'job-seeker' ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-700'}`}
                >
                  Job Seeker
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => { setRole('employer'); setShowDropdown(false); }}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              role === 'employer' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            HR
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {role === 'employer' ? 'Company Name' : 'Full Name'}
            </label>
            <div className="relative">
              {role === 'employer' ? (
                <Building2 className="absolute left-3 top-3.5 text-gray-400" size={20} />
              ) : (
                <User className="absolute left-3 top-3.5 text-gray-400" size={20} />
              )}
              <input
                type="text"
                required
                className="input-field pl-10"
                placeholder={role === 'employer' ? 'Company Name' : 'Full Name'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </div>

          {role === 'employer' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-gray-400" size={20} />
                <input
                  type="text"
                  required
                  className="input-field pl-10"
                  placeholder="Your full name"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="email"
                required
                className="input-field pl-10"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="password"
                required
                className="input-field pl-10"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="password"
                required
                className="input-field pl-10"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
